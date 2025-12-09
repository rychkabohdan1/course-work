import numpy as np
import pandas as pd


def generate_synthetic_transactions(start_date: str, end_date: str, seed: int = 42) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    dates = pd.date_range(start=start_date, end=end_date, freq="D")
    rows = []
    EUR_RATE = 48.0
    days_since_toothbrush = 0
    months_since_mom = 0
    months_since_grandma = 0
    freelance_clients_count = 0
    last_month = -1

    for current_date in dates:
        month = current_date.month
        day = current_date.day
        weekday = current_date.dayofweek

        if month != last_month:
            months_since_mom += 1
            months_since_grandma += 1

            if month in [2, 9]:
                freelance_clients_count = 0

            last_month = month

        is_active_semester = month in [2, 3, 4, 5, 6, 9, 10, 11, 12]
        is_end_of_semester = month in [5, 6, 12]

        if day == 25:
            rows.append({
                "date": current_date,
                "amount": 1200.0,
                "category": "Scholarship",
                "description": "Social scholarship"
            })

        if day == 15:
            rows.append({
                "date": current_date,
                "amount": 3000.0,
                "category": "Family Assistance",
                "description": "From Dad"
            })

        if months_since_mom >= 3 and day == 10:
            uah_amount = 100 * EUR_RATE

            rows.append({
                "date": current_date,
                "amount": float(uah_amount),
                "category": "Family Assistance",
                "description": "From Mom (100 EUR)"
            })

            months_since_mom = 0

        if months_since_grandma >= 3 and day == 20:
            rows.append({
                "date": current_date,
                "amount": 1000.0,
                "category": "Family Assistance",
                "description": "From Grandma"
            })

            months_since_grandma = 0

        if is_end_of_semester and freelance_clients_count < 2:
            if rng.random() < 0.05:
                job_type = rng.choice(["Coursework", "Lab", "Individual Task"])
                if job_type == "Coursework":
                    amount = rng.normal(3000, 200)
                elif job_type == "Lab":
                    amount = rng.normal(1000, 100)
                else:
                    amount = rng.normal(1500, 150)

                rows.append({
                    "date": current_date,
                    "amount": abs(amount),
                    "category": "Freelance",
                    "description": f"Payment for {job_type}"
                })

                freelance_clients_count += 1

        if day == 1:
            rows.append({
                "date": current_date,
                "amount": -100.0,
                "category": "Subscriptions",
                "description": "YouTube Premium"
            })

        if day == 1:
            rows.append({
                "date": current_date,
                "amount": -250.0,
                "category": "Utilities",
                "description": "My Mobile Plan"
            })

        if day == 10:
            rows.append({
                "date": current_date,
                "amount": -250.0,
                "category": "Family Assistance",
                "description": "Grandma Mobile Top-up"
            })

        if day == 20:
            light_bill = rng.triangular(100, 150, 400)

            rows.append({
                "date": current_date,
                "amount": -abs(light_bill),
                "category": "Utilities",
                "description": "Electricity Bill"
            })

        if is_active_semester and weekday in [0, 1, 2, 3]:
            if rng.random() < 0.85:
                rows.append({
                    "date": current_date,
                    "amount": -150.0,
                    "category": "Transport",
                    "description": "University commute"
                })

        if is_active_semester and rng.random() < 0.08:
            rows.append({
                "date": current_date,
                "amount": -150.0,
                "category": "Eating Out",
                "description": "McDonalds"
            })

        if weekday >= 4 and 20 < day < 28:
            if rng.random() < 0.15:
                rows.append({
                    "date": current_date,
                    "amount": -250.0,
                    "category": "Entertainment",
                    "description": "Hangout with friends"
                })

        if rng.random() < 0.1:
            amount = rng.normal(70, 15)

            rows.append({
                "date": current_date,
                "amount": -abs(amount),
                "category": "Groceries",
                "description": "Small grocery shopping"
            })

        if day == 5:
            rows.append({
                "date": current_date,
                "amount": -500.0,
                "category": "Health",
                "description": "Barbershop"
            })

        days_since_toothbrush += 1

        if days_since_toothbrush >= 45:
            rows.append({
                "date": current_date,
                "amount": -300.0,
                "category": "Health",
                "description": "Toothbrush and paste"
            })

            days_since_toothbrush = 0

    df = pd.DataFrame(rows)
    df["date"] = pd.to_datetime(df["date"])
    df["amount"] = df["amount"].round(2)
    df = df.sort_values("date").reset_index(drop=True)
    return df
