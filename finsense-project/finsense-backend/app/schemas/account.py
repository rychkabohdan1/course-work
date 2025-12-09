from pydantic import BaseModel, Field


class AccountBase(BaseModel):
    name: str


class AccountCreate(AccountBase):
    pass


class AccountUpdate(AccountBase):
    pass


class AccountRead(AccountBase):
    id: int
    user_id: int
    balance: float = Field(0.0)
    model_config = {"from_attributes": True}
