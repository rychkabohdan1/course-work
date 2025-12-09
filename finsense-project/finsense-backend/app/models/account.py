from sqlalchemy import Column, Integer, String, ForeignKey, Numeric
from sqlalchemy.orm import relationship
from app.models.user import Base


class Account(Base):
    __tablename__ = "accounts"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    balance = Column(Numeric(12, 2), default=0)
    currency = Column(String(3), default="UAH", nullable=False)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"))
    user = relationship("User", backref="accounts")
    transactions = relationship("Transaction", back_populates="account", foreign_keys="Transaction.account_id")
