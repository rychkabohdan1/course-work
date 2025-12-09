import sys
import os
import logging
from datetime import datetime, timedelta
from decimal import Decimal
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

sys.path.append(os.getcwd())

from app.core.config import settings
from app.core.security import get_password_hash
from app.models.user import User
from app.models.account import Account
from app.models.category import Category
from app.models.transaction import Transaction, TransactionType
from app.core.global_data import GLOBAL_CATEGORIES
from ml.synthetic_data.transaction_generator import generate_synthetic_transactions

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(name)s - %(message)s")

logger = logging.getLogger(__name__)
SYNC_DATABASE_URL = settings.DATABASE_URL.replace("+asyncpg", "+psycopg2")
engine = create_engine(SYNC_DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)


def ensure_global_categories(session, user_id=None):
    existing = session.query(Category).filter(Category.user_id == user_id).all()
    existing_names = {c.name for c in existing}
    new_cats = []

    for name in GLOBAL_CATEGORIES:
        if name not in existing_names:
            new_cats.append(Category(name=name, user_id=user_id))

    if new_cats:
        session.add_all(new_cats)
        session.commit()

        logger.info(f"Added {len(new_cats)} global categories.")
    else:
        logger.info("Global categories already exist.")


def main():
    session = SessionLocal()

    logger.info("Seeding demo database...")

    if session.query(User).filter(User.email == "demo1@example.com").first():
        logger.info("Demo data already exists. Skipping.")
        return

    user1 = User(email="demo1@example.com", full_name="Demo User One", hashed_password=get_password_hash("password123"),
                 is_active=True)

    user2 = User(email="demo2@example.com", full_name="Demo User Two", hashed_password=get_password_hash("password123"),
                 is_active=True)

    session.add_all([user1, user2])
    session.commit()

    logger.info(f"Created Users: {user1.email}, {user2.email}")

    ensure_global_categories(session, user_id=None)

    custom_categories = ["Pet Care", "Gifts"]

    for name in custom_categories:
        session.add(Category(name=name, user_id=user1.id))

    session.commit()

    categories_query = session.query(Category.name, Category.id).all()
    cat_map = {name: ident for name, ident in categories_query}
    acc1 = Account(name="Main Card", balance=Decimal("2500.00"), user_id=user1.id)
    acc2 = Account(name="Savings", balance=Decimal("6000.00"), user_id=user1.id)

    session.add_all([acc1, acc2])
    session.commit()

    logger.info(f"Created Accounts for User 1")
    logger.info("> Generating synthetic transactions...")

    end_date = datetime.now().strftime("%Y-%m-%d")
    start_date = (datetime.now() - timedelta(days=365 * 2)).strftime("%Y-%m-%d")
    synthetic = generate_synthetic_transactions(start_date, end_date)
    half = len(synthetic) // 2
    tx_sets = [(acc1.id, synthetic[:half]), (acc2.id, synthetic[half:])]
    total_inserted = 0

    for acc_id, tx_df in tx_sets:
        transactions_to_insert = []

        for _, row in tx_df.iterrows():
            cat_name = row["category"]
            cat_id = cat_map.get(cat_name)

            raw_amount = Decimal(str(row["amount"]))

            if raw_amount >= 0:
                t_type = TransactionType.INCOME
                final_amount = raw_amount
            else:
                t_type = TransactionType.EXPENSE
                final_amount = abs(raw_amount)

            t = Transaction(amount=final_amount, type=t_type, description=f"{cat_name} transaction",
                            timestamp=row["date"], category_id=cat_id, user_id=user1.id, account_id=acc_id)

            transactions_to_insert.append(t)

        session.add_all(transactions_to_insert)

        total_inserted += len(transactions_to_insert)

    session.commit()

    logger.info(f"Successfully inserted {total_inserted} transactions!")
    logger.info("Seed complete!")


if __name__ == "__main__":
    main()
