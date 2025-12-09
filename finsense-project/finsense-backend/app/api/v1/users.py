from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.deps import get_current_user, get_db_dep
from app.schemas.user import UserRead, UserDeleteRequest, UserChangePassword, UserUpdate
from app.services import user_service

router = APIRouter()


@router.get("/me", response_model=UserRead, tags=["users"])
async def read_me(current_user=Depends(get_current_user)):
    return current_user


@router.put("/me", response_model=UserRead, tags=["users"])
async def update(data: UserUpdate, db: AsyncSession = Depends(get_db_dep), current_user=Depends(get_current_user)):
    return await user_service.update_user_profile(db, current_user, data)


@router.delete("/me", tags=["users"])
async def delete(data: UserDeleteRequest, db: AsyncSession = Depends(get_db_dep),
                 current_user=Depends(get_current_user)):
    await user_service.delete(db, current_user, data.password)
    return {"status": "user deleted"}


@router.put("/me/password", tags=["users"])
async def update_password(data: UserChangePassword, db: AsyncSession = Depends(get_db_dep),
                          current_user=Depends(get_current_user)):
    await user_service.change_password(db, current_user, data.old_password, data.new_password)
    return {"status": "password updated"}
