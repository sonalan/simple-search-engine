from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from database import database, search_items
from vector_search import vector_search
import sqlalchemy

search_router = APIRouter()

class SearchResponse(BaseModel):
    id: int
    export_name: str
    key: str
    question: str
    context: str
    field_title: str
    score: Optional[float] = None

class SearchRequest(BaseModel):
    query: str
    search_type: str = "vector"  # "vector" or "text"
    page: int = 1
    page_size: int = 10

class PaginatedResponse(BaseModel):
    items: List[SearchResponse]
    total: int
    page: int
    page_size: int
    total_pages: int

@search_router.post("/search", response_model=PaginatedResponse)
async def search_items(request: SearchRequest):
    """Search items using vector similarity with pagination"""
    try:
        # Load vector index if not already loaded
        if vector_search.vectors is None:
            if not vector_search.load_index("vector_index"):
                raise HTTPException(status_code=500, detail="Vector index not found. Please run data loader first.")
        
        # Validate search_type
        if request.search_type not in ["vector", "text"]:
            raise HTTPException(status_code=400, detail="search_type must be 'vector' or 'text'")
        
        # Perform search with larger result set for pagination
        max_results = min(1000, request.page * request.page_size * 2)  # Get more results than needed
        results = vector_search.search(request.query, k=max_results, search_type=request.search_type)
        
        if not results:
            return PaginatedResponse(
                items=[],
                total=0,
                page=request.page,
                page_size=request.page_size,
                total_pages=0
            )
        
        # Get corresponding database records
        indices = [idx for idx, _ in results]
        scores = {idx: score for idx, score in results}
        
        # Fetch records from database
        id_list = ','.join(str(idx + 1) for idx in indices)  # +1 because DB IDs start from 1
        query = f"SELECT * FROM search_items WHERE id IN ({id_list})"
        
        db_results = await database.fetch_all(query)
        
        # Combine with scores and sort by score
        all_items = []
        for record in db_results:
            db_idx = record["id"] - 1  # Convert back to 0-based index
            score = scores.get(db_idx, 0.0)
            
            all_items.append(SearchResponse(
                id=record["id"],
                export_name=record["export_name"] or "",
                key=record["key"] or "",
                question=record["question"] or "",
                context=record["context"] or "",
                field_title=record["field_title"] or "",
                score=score
            ))
        
        # Sort by score (highest first)
        all_items.sort(key=lambda x: x.score, reverse=True)
        
        # Apply pagination
        total_items = len(all_items)
        total_pages = (total_items + request.page_size - 1) // request.page_size
        start_idx = (request.page - 1) * request.page_size
        end_idx = start_idx + request.page_size
        paginated_items = all_items[start_idx:end_idx]
        
        return PaginatedResponse(
            items=paginated_items,
            total=total_items,
            page=request.page,
            page_size=request.page_size,
            total_pages=total_pages
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@search_router.get("/items", response_model=PaginatedResponse)
async def get_all_items(page: int = 1, page_size: int = 10):
    """Get all items from the database with pagination"""
    try:
        # First get total count
        count_query = "SELECT COUNT(*) FROM search_items"
        count_result = await database.fetch_one(count_query)
        total_items = count_result[0] if count_result else 0
        
        # Calculate pagination
        total_pages = (total_items + page_size - 1) // page_size
        offset = (page - 1) * page_size
        
        # Get paginated results
        query = f"SELECT * FROM search_items ORDER BY id LIMIT {page_size} OFFSET {offset}"
        results = await database.fetch_all(query)
        
        items = [SearchResponse(
            id=record["id"],
            export_name=record["export_name"] or "",
            key=record["key"] or "",
            question=record["question"] or "",
            context=record["context"] or "",
            field_title=record["field_title"] or ""
        ) for record in results]
        
        return PaginatedResponse(
            items=items,
            total=total_items,
            page=page,
            page_size=page_size,
            total_pages=total_pages
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@search_router.get("/status")
async def get_status():
    """Get database and search index status"""
    try:
        # Check database count using raw SQL
        query = "SELECT COUNT(*) FROM search_items LIMIT 1"
        db_result = await database.fetch_one(query)
        db_status = "ready" if db_result and db_result[0] > 0 else "empty"
        
        # Check vector index status  
        index_status = "ready" if vector_search.vectors is not None else "not_loaded"
        
        return {
            "database": db_status,
            "search_index": index_status,
            "message": "Search engine is ready" if db_status == "ready" and index_status == "ready" else "Initializing..."
        }
    except Exception as e:
        return {
            "database": "error",
            "search_index": "error", 
            "message": str(e)
        }