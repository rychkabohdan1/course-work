import logging
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.user import User
from app.core.security import get_password_hash, verify_password, create_access_token
from app.schemas.user import UserCreate

logger = logging.getLogger("finsense.auth_service")


async def get_user_by_email(db: AsyncSession, email: str):
    query = select(User).where(User.email == email)
    result = await db.execute(query)
    return result.scalars().first()


async def create_user(db: AsyncSession, user_in: UserCreate) -> User:
    hashed = get_password_hash(user_in.password)
    db_user = User(email=str(user_in.email), full_name=user_in.full_name, hashed_password=hashed)

    db.add(db_user)
    await db.commit()
    await db.refresh(db_user)

    logger.info(f"New user registered: {db_user.email}")
    return db_user


async def authenticate_user(db: AsyncSession, email: str, password: str):
    user = await get_user_by_email(db, email)

    if not user:
        logger.warning(f"Auth failed: User not found for email {email}")
        return None

    if not verify_password(password, user.hashed_password):
        logger.warning(f"Auth failed: Invalid password for user {email}")
        return None

    return user


def create_token_for_user(user):
    token = create_access_token(subject=user.email)

    logger.info(f"JWT Access token generated for user: {user.email}")
    return token
