from pydantic import BaseModel, Field, model_validator
from datetime import datetime
from decimal import Decimal
from app.models.transaction import TransactionType
from app.schemas.account import AccountRead
from app.schemas.category import CategoryRead


class TransactionBase(BaseModel):
    amount: Decimal = Field(..., gt=0, description="Amount must be positive")
    type: TransactionType = TransactionType.EXPENSE
    description: str | None = None
    account_id: int
    target_account_id: int | None = None
    category_id: int | None = None
    timestamp: datetime | None = None

    @model_validator(mode='after')
    def validate_transfer(self):
        if self.type == TransactionType.TRANSFER:
            if not self.target_account_id:
                raise ValueError('Target account is required for transfers')

            if self.account_id == self.target_account_id:
                raise ValueError('Source and target accounts must be different')

        return self


class TransactionCreate(TransactionBase):
    pass


class TransactionUpdate(BaseModel):
    amount: Decimal | None = Field(None, gt=0)
    type: TransactionType | None = None
    description: str | None = None
    category_id: int | None = None
    account_id: int | None = None
    target_account_id: int | None = None
    timestamp: datetime | None = None


class TransactionRead(TransactionBase):
    id: int
    user_id: int
    timestamp: datetime
    category: CategoryRead | None = None
    account: AccountRead | None = None
    target_account: AccountRead | None = None
    model_config = {"from_attributes": True}
