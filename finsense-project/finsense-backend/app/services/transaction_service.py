import logging
from decimal import Decimal
from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import joinedload
from app.models.transaction import Transaction, TransactionType
from app.models.account import Account
from app.schemas.transaction import TransactionCreate, TransactionUpdate

logger = logging.getLogger("finsense.transactions")


async def _get_user_transaction(db: AsyncSession, user_id: int, txn_id: int) -> Transaction:
    query = (
        select(Transaction).options(
            joinedload(Transaction.category),
            joinedload(Transaction.account),
            joinedload(Transaction.target_account)
        )
        .where(Transaction.id == txn_id, Transaction.user_id == user_id)
    )

    result = await db.execute(query)
    txn = result.scalars().first()

    if not txn:
        logger.warning(f"Transaction {txn_id} not found for user {user_id}")
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Transaction not found")

    return txn


async def _get_account_for_update(db: AsyncSession, account_id: int) -> Account:
    query = select(Account).where(Account.id == account_id).with_for_update()
    result = await db.execute(query)
    account = result.scalars().first()

    if not account:
        logger.error(f"Account {account_id} not found during balance update")
        raise HTTPException(status_code=404, detail=f"Account {account_id} not found")

    return account


async def _apply_balance_change(db: AsyncSession, account_id: int, amount: Decimal, txn_type: TransactionType,
                                target_account_id: int | None = None, reverse: bool = False):
    factor = Decimal("-1") if reverse else Decimal("1")
    operation_name = "ROLLBACK" if reverse else "APPLY"
    account = await _get_account_for_update(db, account_id)
    old_balance = account.balance

    if txn_type == TransactionType.INCOME:
        account.balance += amount * factor
    elif txn_type == TransactionType.EXPENSE:
        if not reverse and (account.balance - amount) < 0:
            logger.warning(f"Overdraft attempt on account {account_id}. Balance: {account.balance}, Amount: {amount}")
            raise HTTPException(status_code=400, detail=f"Insufficient funds on '{account.name}'")

        account.balance -= amount * factor
    elif txn_type == TransactionType.TRANSFER:
        if not target_account_id:
            raise HTTPException(status_code=400, detail="Target account required for transfer")

        target_account = await _get_account_for_update(db, target_account_id)

        if account.currency != target_account.currency:
            raise HTTPException(status_code=400, detail="Multi-currency transfers not supported yet")

        if not reverse and (account.balance - amount) < 0:
            logger.warning(f"Overdraft attempt during transfer from account {account_id}")
            raise HTTPException(status_code=400, detail=f"Insufficient funds on '{account.name}'")

        account.balance -= amount * factor
        target_account.balance += amount * factor

        db.add(target_account)

    db.add(account)

    logger.info(f"Balance {operation_name}: Account {account_id} ({old_balance} -> {account.balance}) | "
                f"Type: {txn_type}")


async def create(db: AsyncSession, txn_in: TransactionCreate, user_id: int) -> Transaction:
    logger.info(f"Creating transaction for user {user_id}: {txn_in.type} {txn_in.amount}")

    txn = Transaction(**txn_in.model_dump(), user_id=user_id)

    db.add(txn)
    await _apply_balance_change(db, txn.account_id, txn.amount, txn.type, target_account_id=txn.target_account_id)
    await db.commit()
    await db.refresh(txn)

    logger.info(f"Transaction created successfully: ID {txn.id}")
    return await _get_user_transaction(db, user_id, txn.id)


async def read_all(db: AsyncSession, user_id: int):
    query = (
        select(Transaction)
        .options(
            joinedload(Transaction.category),
            joinedload(Transaction.account),
            joinedload(Transaction.target_account)
        )
        .where(Transaction.user_id == user_id)
        .order_by(Transaction.timestamp.desc())
    )

    result = await db.execute(query)
    return result.scalars().all()


async def read(db: AsyncSession, user_id: int, txn_id: int) -> Transaction:
    return await _get_user_transaction(db, user_id, txn_id)


async def update(db: AsyncSession, user_id: int, txn_id: int, txn_in: TransactionUpdate) -> Transaction:
    logger.info(f"Updating transaction {txn_id} for user {user_id}")

    txn = await _get_user_transaction(db, user_id, txn_id)

    is_balance_affected = (
            (txn_in.amount is not None and txn_in.amount != txn.amount) or
            (txn_in.type is not None and txn_in.type != txn.type) or
            (txn_in.account_id is not None and txn_in.account_id != txn.account_id) or
            (txn_in.target_account_id is not None and txn_in.target_account_id != txn.target_account_id)
    )

    if is_balance_affected:
        await _apply_balance_change(db, account_id=txn.account_id, amount=txn.amount, txn_type=txn.type,
                                    target_account_id=txn.target_account_id, reverse=True)

    update_data = txn_in.model_dump(exclude_none=True)

    for field, value in update_data.items():
        setattr(txn, field, value)

    if txn.type == TransactionType.TRANSFER:
        if not txn.target_account_id:
            raise HTTPException(status_code=400, detail="Transfer must have a target account")

        if txn.account_id == txn.target_account_id:
            raise HTTPException(status_code=400, detail="Source and target accounts must be different")
    elif txn.type != TransactionType.TRANSFER:
        txn.target_account_id = None

    if is_balance_affected:
        await _apply_balance_change(db, account_id=txn.account_id, amount=txn.amount, txn_type=txn.type,
                                    target_account_id=txn.target_account_id, reverse=False)

    await db.commit()
    await db.refresh(txn)

    logger.info(f"Transaction {txn_id} updated successfully")
    return await _get_user_transaction(db, user_id, txn.id)


async def delete(db: AsyncSession, user_id: int, txn_id: int):
    logger.info(f"Deleting transaction {txn_id} for user {user_id}")

    txn = await _get_user_transaction(db, user_id, txn_id)

    await _apply_balance_change(db, txn.account_id, txn.amount, txn.type, target_account_id=txn.target_account_id,
                                reverse=True)

    await db.delete(txn)
    await db.commit()

    logger.info(f"Transaction {txn_id} deleted")
