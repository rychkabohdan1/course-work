import pandas as pd


def prepare_data_for_prophet(df: pd.DataFrame) -> pd.DataFrame:
    expenses = df[df["amount"] < 0].copy()

    if expenses.empty:
        return pd.DataFrame(columns=['ds', 'y'])

    monthly = expenses.groupby(pd.Grouper(key="date", freq="MS")).agg(amount=("amount", "sum")).reset_index()
    df_prophet = monthly.rename(columns={"date": "ds", "amount": "y"})
    df_prophet["y"] = df_prophet["y"].abs()
    return df_prophet
