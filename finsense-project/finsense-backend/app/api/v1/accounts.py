from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.deps import get_db_dep, get_current_user
from app.schemas.account import AccountCreate, AccountRead, AccountUpdate
from app.services import account_service

router = APIRouter()


@router.post("/", response_model=AccountRead, status_code=status.HTTP_201_CREATED)
async def create(account_in: AccountCreate, db: AsyncSession = Depends(get_db_dep),
                 current_user=Depends(get_current_user)):
    return await account_service.create(db, account_in, current_user.id)


@router.get("/", response_model=list[AccountRead])
async def read_all(db: AsyncSession = Depends(get_db_dep), current_user=Depends(get_current_user)):
    return await account_service.read_all(db, current_user.id)


@router.get("/{account_id}", response_model=AccountRead)
async def read(account_id: int, db: AsyncSession = Depends(get_db_dep), current_user=Depends(get_current_user)):
    return await account_service.read(db, current_user.id, account_id)


@router.put("/{account_id}", response_model=AccountRead)
async def update(account_id: int, account_in: AccountUpdate, db: AsyncSession = Depends(get_db_dep),
                 current_user=Depends(get_current_user)):
    return await account_service.update(db, current_user.id, account_id, account_in)


@router.delete("/{account_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete(account_id: int, db: AsyncSession = Depends(get_db_dep), current_user=Depends(get_current_user)):
    await account_service.delete(db, current_user.id, account_id)
