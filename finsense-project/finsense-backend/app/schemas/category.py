from pydantic import BaseModel


class CategoryBase(BaseModel):
    name: str


class CategoryCreate(CategoryBase):
    pass


class CategoryUpdate(BaseModel):
    name: str | None = None


class CategoryRead(CategoryBase):
    id: int
    user_id: int | None
    model_config = {"from_attributes": True}
