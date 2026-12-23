import uuid
from datetime import datetime
from typing import Any, Optional

from sqlmodel import SQLModel, Field, Column, JSON, create_engine, Session, select

DATABASE_URL = "sqlite:///./marketmind.db"
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})


class Business(SQLModel, table=True):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()), primary_key=True)
    business_name: str
    category: str
    industry: str
    location: str
    products: list[dict[str, Any]] = Field(sa_column=Column(JSON))
    target_customer: str
    description: str = ""
    price_range: str = ""
    facebook_url: str = ""
    instagram_handle: str = ""
    tiktok_handle: str = ""
    website: str = ""
    created_at: datetime = Field(default_factory=datetime.utcnow)


class Campaign(SQLModel, table=True):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()), primary_key=True)
    business_id: str = Field(foreign_key="business.id", index=True)
    goal: str
    start_date: str
    end_date: str
    budget: int
    promotion_type: Optional[str] = None
    age_group: str = ""
    gender: str = ""
    target_location: str = ""
    customer_type: str = ""
    notes: Optional[str] = None
    status: str = Field(default="draft")
    report: Optional[dict] = Field(default=None, sa_column=Column(JSON))
    created_at: datetime = Field(default_factory=datetime.utcnow)


def get_session():
    with Session(engine) as session:
        yield session


def init_db():
    SQLModel.metadata.create_all(engine)
