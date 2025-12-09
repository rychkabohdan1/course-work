import logging
import time
import pandas as pd
from dateutil.relativedelta import relativedelta
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi.concurrency import run_in_threadpool
from app.models.transaction import Transaction, TransactionType
from ml.predictor import ml_model
from datetime import timedelta

logger = logging.getLogger("finsense.ml_service")
MIN_PROPHET_POINTS = 10
MIN_NAIVE_POINTS = 2


def _generate_naive_forecast(df: pd.DataFrame, months: int):
    try:
        expenses = df[df["amount"] < 0].copy()

        if expenses.empty:
            return []

        start_date = expenses["date"].min()
        end_date = expenses["date"].max()
        days_history = (end_date - start_date).days
        total_spent = expenses["amount"].abs().sum()

        if days_history < 30:
            avg_monthly_spend = (total_spent / max(1, days_history)) * 30
        else:
            months_history = days_history / 30
            avg_monthly_spend = total_spent / months_history

        last_date = df["date"].max()
        forecast_result = []

        for i in range(1, months + 1):
            future_date = last_date + relativedelta(months=i)
            future_date = future_date.replace(day=1) + relativedelta(months=1) - timedelta(days=1)

            forecast_result.append({
                "date": future_date,
                "predicted_amount": round(float(avg_monthly_spend), 2),
                "lower_bound": round(float(avg_monthly_spend * 0.9), 2),
                "upper_bound": round(float(avg_monthly_spend * 1.1), 2)
            })

        logger.info(f"Generated Naive Forecast for {months} months. Avg Spend: {avg_monthly_spend}")
        return forecast_result
    except Exception as e:
        logger.error(f"Error generating naive forecast: {e}")
        return []


def _process_forecast_data(df: pd.DataFrame, months: int):
    if df.empty or len(df) < MIN_NAIVE_POINTS:
        logger.warning(f"Not enough data points ({len(df)}) for forecast. Skipping.")
        return []

    use_ml_model = False

    if len(df) >= MIN_PROPHET_POINTS:
        if not ml_model.is_loaded:
            logger.info("ML model not loaded. Attempting to load...")
            ml_model.load()

        if ml_model.is_loaded:
            use_ml_model = True
        else:
            logger.warning("ML model failed to load. Falling back to Naive approach.")

    if use_ml_model:
        try:
            start_time = time.time()
            forecast_df = ml_model.predict_next_months(periods=months)
            elapsed = (time.time() - start_time) * 1000

            logger.info(f"Prophet Forecast generated in {elapsed:.2f}ms")

            if forecast_df is None or forecast_df.empty:
                logger.warning("Prophet returned empty forecast. Falling back.")
                return _generate_naive_forecast(df, months)

            result = []

            for _, row in forecast_df.iterrows():
                result.append({
                    "date": row['ds'],
                    "predicted_amount": round(float(row['yhat']), 2),
                    "lower_bound": round(float(row['yhat_lower']), 2),
                    "upper_bound": round(float(row['yhat_upper']), 2)
                })
            return result
        except Exception as e:
            logger.exception(f"Prophet error: {e}. Falling back to Naive.")
            return _generate_naive_forecast(df, months)
    else:
        logger.info(f"Data points ({len(df)}) < {MIN_PROPHET_POINTS}. Using Naive Forecast.")
        return _generate_naive_forecast(df, months)


def _calculate_balance_sync(df: pd.DataFrame):
    if df.empty:
        return []

    expense = df[df["is_income"] == False]
    income = df[df["is_income"] == True]
    m_exp = expense.groupby(pd.Grouper(key="date", freq="ME")).amount.sum()
    m_inc = income.groupby(pd.Grouper(key="date", freq="ME")).amount.sum()
    balance = (m_inc - m_exp).reset_index()
    balance.columns = ["date", "balance"]
    balance = balance.fillna(0)
    return balance.to_dict(orient="records")


async def load_user_transactions_async(db: AsyncSession, user_id: int) -> pd.DataFrame:
    query = select(Transaction).where(Transaction.user_id == user_id).order_by(Transaction.timestamp)
    result = await db.execute(query)
    transactions = result.scalars().all()
    data = []

    for t in transactions:
        if t.type == TransactionType.TRANSFER:
            continue

        is_income = t.type == TransactionType.INCOME
        signed_val = float(t.amount) if is_income else -float(t.amount)

        data.append({
            "date": t.timestamp,
            "amount": signed_val,
            "is_income": is_income
        })

    df = pd.DataFrame(data)

    if not df.empty:
        df["date"] = pd.to_datetime(df["date"])

    return df


async def get_forecast(db: AsyncSession, user_id: int, months: int):
    logger.debug(f"Requesting forecast for user_id={user_id}, months={months}")

    df = await load_user_transactions_async(db, user_id)
    return await run_in_threadpool(_process_forecast_data, df, months)


async def get_balance(db: AsyncSession, user_id: int):
    df = await load_user_transactions_async(db, user_id)
    return await run_in_threadpool(_calculate_balance_sync, df)
