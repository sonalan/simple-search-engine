from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import database, metadata, engine, search_items
from api import search_router
import os
import asyncio

app = FastAPI(title="Search Engine API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

async def seed_database_if_empty():
    """Seed database if it's empty or doesn't exist"""
    try:
        # Check if database has data
        query = "SELECT COUNT(*) FROM search_items"
        result = await database.fetch_one(query)
        
        if result is None or result[0] == 0:
            print("Database is empty. Running data seeder...")
            from data_loader import load_csv_data
            await load_csv_data()
            print("Database seeded successfully!")
        else:
            print(f"Database already contains {result[0]} records.")
    except Exception as e:
        print(f"Database doesn't exist or error checking: {e}")
        print("Running data seeder...")
        from data_loader import load_csv_data
        await load_csv_data()
        print("Database seeded successfully!")

@app.on_event("startup")
async def startup():
    await database.connect()
    # Auto-seed database if empty
    await seed_database_if_empty()

@app.on_event("shutdown")
async def shutdown():
    await database.disconnect()

app.include_router(search_router, prefix="/api")

@app.get("/")
async def root():
    return {"message": "Search Engine API is running"}