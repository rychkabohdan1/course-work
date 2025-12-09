import logging
from fastapi import APIRouter, Depends, HTTPException, status, Body
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi.security import OAuth2PasswordRequestForm
from app.api.deps import get_db_dep
from app.core.security import create_access_token, create_refresh_token, decode_token
from app.services import auth_service
from app.schemas.user import UserCreate, UserRead
from app.schemas.auth import Token

logger = logging.getLogger("finsense.auth_router")
router = APIRouter()


@router.post("/register", response_model=UserRead, status_code=status.HTTP_201_CREATED)
async def register(payload: UserCreate, db: AsyncSession = Depends(get_db_dep)):
    existing = await auth_service.get_user_by_email(db, str(payload.email))

    if existing:
        logger.warning("Attempt to register existing email: %s", payload.email)
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered")

    user = await auth_service.create_user(db, payload)
    return user


@router.post("/token", response_model=Token)
async def login(form_data: OAuth2PasswordRequestForm = Depends(), db: AsyncSession = Depends(get_db_dep), ):
    user = await auth_service.authenticate_user(db, form_data.username, form_data.password)

    if not user:
        logger.warning("Authentication failed for username: %s", form_data.username)
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect email or password", )

    access_token = create_access_token(user.email)
    refresh_token = create_refresh_token(user.email)

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer"
    }


@router.post("/refresh", response_model=Token)
async def refresh_token(refresh_token: str = Body(..., embed=True), db: AsyncSession = Depends(get_db_dep)):
    try:
        payload = decode_token(refresh_token)
        token_type = payload.get("type")
        email = payload.get("sub")

        if token_type != "refresh":
            raise HTTPException(status_code=401, detail="Invalid token type")

        if not email:
            raise HTTPException(status_code=401, detail="Invalid token subject")

        user = await auth_service.get_user_by_email(db, email)

        if not user:
            raise HTTPException(status_code=401, detail="User not found")

        new_access_token = create_access_token(user.email)
        new_refresh_token = create_refresh_token(user.email)

        return {
            "access_token": new_access_token,
            "refresh_token": new_refresh_token,
            "token_type": "bearer"
        }
    except Exception as e:
        logger.warning(f"Refresh failed: {e}")
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Could not refresh token", )
