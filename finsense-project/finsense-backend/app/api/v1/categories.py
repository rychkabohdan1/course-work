from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.deps import get_db_dep, get_current_user
from app.schemas.category import CategoryCreate, CategoryRead, CategoryUpdate
from app.services import category_service

router = APIRouter()


@router.post("/", response_model=CategoryRead, status_code=201)
async def create(category_in: CategoryCreate, db: AsyncSession = Depends(get_db_dep),
                 current_user=Depends(get_current_user)):
    return await category_service.create(db, category_in, current_user.id)


@router.get("/", response_model=list[CategoryRead])
async def read_all(db: AsyncSession = Depends(get_db_dep), current_user=Depends(get_current_user)):
    return await category_service.read_all_by_user(db, current_user.id)


@router.get("/{category_id}", response_model=CategoryRead)
async def read(category_id: int, db: AsyncSession = Depends(get_db_dep), current_user=Depends(get_current_user)):
    return await category_service.read_by_user(db, current_user.id, category_id)


@router.put("/{category_id}", response_model=CategoryRead)
async def update(category_id: int, category_in: CategoryUpdate, db: AsyncSession = Depends(get_db_dep),
                 current_user=Depends(get_current_user)):
    return await category_service.update_user_category(db, current_user.id, category_id, category_in)


@router.delete("/{category_id}", status_code=204)
async def delete(category_id: int, db: AsyncSession = Depends(get_db_dep), current_user=Depends(get_current_user)):
    await category_service.delete_by_user(db, current_user.id, category_id)
