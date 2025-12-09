from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.deps import get_db_dep, get_current_user
from app.schemas.transaction import TransactionCreate, TransactionRead, TransactionUpdate
from app.services import transaction_service

router = APIRouter()


@router.post("/", response_model=TransactionRead, status_code=status.HTTP_201_CREATED)
async def create(txn_in: TransactionCreate, db: AsyncSession = Depends(get_db_dep),
                 current_user=Depends(get_current_user)):
    return await transaction_service.create(db, txn_in, current_user.id)


@router.get("/", response_model=list[TransactionRead])
async def read_all(db: AsyncSession = Depends(get_db_dep), current_user=Depends(get_current_user)):
    return await transaction_service.read_all(db, current_user.id)


@router.get("/{txn_id}", response_model=TransactionRead)
async def read(txn_id: int, db: AsyncSession = Depends(get_db_dep), current_user=Depends(get_current_user)):
    return await transaction_service.read(db, current_user.id, txn_id)


@router.put("/{txn_id}", response_model=TransactionRead)
async def update(txn_id: int, txn_in: TransactionUpdate, db: AsyncSession = Depends(get_db_dep),
                 current_user=Depends(get_current_user)):
    return await transaction_service.update(db, current_user.id, txn_id, txn_in)


@router.delete("/{txn_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete(txn_id: int, db: AsyncSession = Depends(get_db_dep), current_user=Depends(get_current_user)):
    await transaction_service.delete(db, current_user.id, txn_id)
