import logging

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException, status
from app.models.account import Account
from app.schemas.account import AccountCreate, AccountUpdate

logger = logging.getLogger("finsense.accounts")


async def create(db: AsyncSession, account_in: AccountCreate, user_id: int) -> Account:
    logger.info(f"Creating account '{account_in.name}' for user {user_id}")

    account = Account(**account_in.model_dump(), user_id=user_id)

    db.add(account)
    await db.commit()
    await db.refresh(account)
    return account


async def read_all(db: AsyncSession, user_id: int):
    query = select(Account).where(Account.user_id == user_id)
    result = await db.execute(query)
    return result.scalars().all()


async def read(db: AsyncSession, user_id: int, account_id: int) -> Account:
    query = select(Account).where(Account.id == account_id, Account.user_id == user_id)
    result = await db.execute(query)
    account = result.scalars().first()

    if not account:
        logger.warning(f"Account {account_id} not found for user {user_id}")
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Account not found")

    return account


async def update(db: AsyncSession, user_id: int, account_id: int, account_in: AccountUpdate) -> Account:
    account = await read(db, user_id, account_id)

    for field, value in account_in.model_dump().items():
        setattr(account, field, value)

    await db.commit()
    await db.refresh(account)

    logger.info(f"Account {account_id} updated")
    return account


async def delete(db: AsyncSession, user_id: int, account_id: int):
    logger.info(f"Deleting account {account_id} for user {user_id}")

    account = await read(db, user_id, account_id)
    await db.delete(account)
    await db.commit()

    logger.info(f"Account {account_id} deleted")
