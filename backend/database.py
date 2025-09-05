import databases
import sqlalchemy
from sqlalchemy import Table, Column, Integer, String, Text
import os

DATABASE_URL = "sqlite:///./search_engine.db"

database = databases.Database(DATABASE_URL)
metadata = sqlalchemy.MetaData()

search_items = Table(
    "search_items",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("export_name", String(255)),
    Column("key", String(255)),
    Column("question", Text),
    Column("context", Text),
    Column("field_title", String(255)),
)

engine = sqlalchemy.create_engine(DATABASE_URL, connect_args={"check_same_thread": False})

def create_tables():
    metadata.create_all(engine)