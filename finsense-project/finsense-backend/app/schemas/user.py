from pydantic import BaseModel, EmailStr


class UserBase(BaseModel):
    email: EmailStr
    full_name: str | None = None


class UserCreate(UserBase):
    password: str


class UserUpdate(BaseModel):
    full_name: str | None = None


class UserRead(UserBase):
    id: int
    is_active: bool
    is_superuser: bool
    model_config = {"from_attributes": True}


class UserDeleteRequest(BaseModel):
    password: str


class UserChangePassword(BaseModel):
    old_password: str
    new_password: str
