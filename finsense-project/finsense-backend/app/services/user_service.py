import logging

from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.security import verify_password, get_password_hash
from app.models.user import User
from app.schemas.user import UserUpdate

logger = logging.getLogger("finsense.users")


async def delete(db: AsyncSession, user: User, password: str):
    if not verify_password(password, user.hashed_password):
        logger.warning(f"Failed user deletion attempt for {user.email}: Incorrect password")
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Incorrect password")

    await db.delete(user)
    await db.commit()

    logger.info(f"User {user.email} (id={user.id}) deleted their account")
    return True


async def change_password(db: AsyncSession, user: User, old_password: str, new_password: str):
    if not verify_password(old_password, user.hashed_password):
        logger.warning(f"Failed password change attempt for {user.email}: Incorrect old password")
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Old password is incorrect")

    user.hashed_password = get_password_hash(new_password)

    db.add(user)
    await db.commit()
    await db.refresh(user)

    logger.info(f"Password changed successfully for user {user.email}")
    return user


async def update_user_profile(db: AsyncSession, user: User, data: UserUpdate) -> User:
    if data.full_name is not None:
        user.full_name = data.full_name

    db.add(user)
    await db.commit()
    await db.refresh(user)

    logger.info(f"User {user.id} updated profile information")
    return user
