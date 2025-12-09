import json
import os
import pandas as pd
import joblib
import logging
from datetime import datetime, timezone
from sklearn.metrics import mean_absolute_error, root_mean_squared_error
from sqlalchemy import create_engine
from prophet import Prophet
from app.core.config import settings
from ml.utils.forecasting import prepare_data_for_prophet
from ml.predictor import ml_model

logger = logging.getLogger("finsense.training")
BASE_DIR = os.getcwd()
MODEL_DIR = os.path.join(BASE_DIR, "ml/artifacts/models")
STATS_DIR = os.path.join(BASE_DIR, "ml/artifacts/stats")
METADATA_FILE = os.path.join(BASE_DIR, "ml/artifacts/metadata.json")
MODEL_PATH = "ml/artifacts/models/prophet_expenses.joblib"
MIN_TRAINING_POINTS = 5


def train_model_for_user(user_id: int):
    logger.info(f"Starting model training for user {user_id}...")
    sync_db_url = settings.DATABASE_URL.replace("+asyncpg", "+psycopg2")
    engine = create_engine(sync_db_url)

    query = f"""
        SELECT 
            timestamp as date, 
            CASE
                WHEN LOWER(type::text) = 'income' THEN amount
                WHEN LOWER(type::text) = 'expense' THEN -amount
                ELSE 0
            END AS amount
        FROM transactions 
        WHERE user_id = {user_id} AND LOWER(type::text) != 'transfer'
        ORDER BY timestamp;
    """

    try:
        with engine.connect() as conn:
            tx = pd.read_sql(query, conn)

        if tx.empty:
            logger.warning("No transactions found. Skipping training.")
            return True

        tx["date"] = pd.to_datetime(tx["date"])

        if tx["date"].dt.tz is not None:
            tx["date"] = tx["date"].dt.tz_localize(None)

        df_prophet = prepare_data_for_prophet(tx)

        if len(df_prophet) < MIN_TRAINING_POINTS:
            logger.warning("Not enough data points.")
            return True

        test_size = 3 if len(df_prophet) >= 12 else 1
        split_idx = len(df_prophet) - test_size
        train_df = df_prophet.iloc[:split_idx]
        test_df = df_prophet.iloc[split_idx:]

        logger.info(f"Backtesting: Train={len(train_df)}, Test={len(test_df)}")

        model_val = Prophet(yearly_seasonality=True if len(df_prophet) >= 12 else False, weekly_seasonality=False,
                            daily_seasonality=False, changepoint_prior_scale=0.05, seasonality_prior_scale=0.1)

        model_val.fit(train_df)

        metrics = {"MAE": 0.0, "RMSE": 0.0}

        if not test_df.empty:
            future_val = test_df[['ds']].copy()
            forecast_val = model_val.predict(future_val)
            y_true = test_df['y'].values
            y_pred = forecast_val['yhat'].values
            y_pred = [max(0, y) for y in y_pred]
            mae = mean_absolute_error(y_true, y_pred)
            rmse = root_mean_squared_error(y_true, y_pred)

            metrics = {
                "MAE": float(mae),
                "RMSE": float(rmse),
                "test_months": len(test_df)
            }

            logger.info(f"Validation Metrics: {metrics}")

        logger.info(f"Training Final Model on {len(df_prophet)} months...")

        full_model = Prophet(yearly_seasonality=True if len(df_prophet) >= 12 else False, weekly_seasonality=False,
                             daily_seasonality=False, changepoint_prior_scale=0.05, seasonality_prior_scale=0.1)

        full_model.fit(df_prophet)
        os.makedirs(MODEL_DIR, exist_ok=True)
        os.makedirs(STATS_DIR, exist_ok=True)
        joblib.dump(full_model, MODEL_PATH)

        with open(os.path.join(STATS_DIR, "metrics.json"), "w") as f:
            json.dump(metrics, f, indent=2)

        metadata = {
            "trained_at": datetime.now(timezone.utc).isoformat(),
            "rows_used": int(len(df_prophet)),
            "metrics": metrics
        }

        with open(METADATA_FILE, "w") as f:
            json.dump(metadata, f, indent=2)

        ml_model.reload()

        logger.info("Model retrained and reloaded successfully.")
        return True
    except Exception as e:
        logger.exception(f"Training failed: {e}")
        return False
