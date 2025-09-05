import pandas as pd
import asyncio
from database import database, search_items, create_tables
from vector_search import vector_search

async def load_csv_data():
    """Load data from CSV and create vector index"""
    # Read CSV file
    df = pd.read_csv("static-data/state_library.csv")
    
    # Create tables
    create_tables()
    
    # Clear existing data
    await database.execute(search_items.delete())
    
    # Prepare data for insertion
    records = []
    search_texts = []
    
    for _, row in df.iterrows():
        record = {
            "export_name": row.get("export_name", ""),
            "key": row.get("key", ""),
            "question": row.get("question", ""),
            "context": row.get("context", ""),
            "field_title": row.get("fieldTitle", "")
        }
        records.append(record)
        
        # Create searchable text by combining relevant fields
        search_text = f"{record['question']} {record['context']} {record['field_title']} {record['export_name']}"
        search_texts.append(search_text.strip())
    
    # Insert into database
    if records:
        await database.execute_many(search_items.insert(), records)
    
    # Create vector index
    vector_search.create_index(search_texts)
    vector_search.save_index("vector_index")
    
    print(f"Loaded {len(records)} records and created vector index")

if __name__ == "__main__":
    import asyncio
    asyncio.run(load_csv_data())