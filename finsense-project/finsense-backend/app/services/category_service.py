import logging

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_
from fastapi import HTTPException, status
from app.models.category import Category
from app.schemas.category import CategoryCreate, CategoryUpdate

logger = logging.getLogger("finsense.categories")


def _ensure_exists(category: Category):
    if not category:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")


def _ensure_editable(category: Category, user_id: int):
    if category.user_id is None:
        logger.warning(f"User {user_id} attempted to modify global category {category.id}")
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Global categories cannot be modified")

    if category.user_id != user_id:
        logger.warning(f"User {user_id} attempted to modify foreign category {category.id}")
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not allowed to modify this category")


async def create(db: AsyncSession, category_in: CategoryCreate, user_id: int) -> Category:
    logger.info(f"Creating category '{category_in.name}' for user {user_id}")

    category = Category(**category_in.model_dump(), user_id=user_id)

    db.add(category)
    await db.commit()
    await db.refresh(category)
    return category


async def read_all_by_user(db: AsyncSession, user_id: int):
    query = select(Category).where(or_(Category.user_id == None, Category.user_id == user_id))
    result = await db.execute(query)
    return result.scalars().all()


async def read(db: AsyncSession, category_id: int) -> Category | None:
    query = select(Category).where(Category.id == category_id)
    result = await db.execute(query)
    return result.scalars().first()


async def read_by_user(db: AsyncSession, user_id: int, category_id: int) -> Category:
    category = await read(db, category_id)

    _ensure_exists(category)

    if category.user_id not in (None, user_id):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not allowed to access this category", )

    return category


async def update_by_user(db: AsyncSession, user_id: int, category_id: int, category_in: CategoryUpdate) -> Category:
    category = await read(db, category_id)

    _ensure_exists(category)
    _ensure_editable(category, user_id)

    for field, value in category_in.model_dump(exclude_unset=True).items():
        setattr(category, field, value)

    await db.commit()
    await db.refresh(category)

    logger.info(f"Category {category_id} updated by user {user_id}")
    return category


async def delete_by_user(db: AsyncSession, user_id: int, category_id: int):
    category = await read(db, category_id)

    _ensure_exists(category)
    _ensure_editable(category, user_id)
    await db.delete(category)
    await db.commit()

    logger.info(f"Category {category_id} deleted by user {user_id}")
