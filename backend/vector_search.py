import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import pickle
import os
from typing import List, Tuple
import pandas as pd

class VectorSearch:
    def __init__(self):
        self.vectorizer = TfidfVectorizer(max_features=5000, stop_words='english')
        self.vectors = None
        self.documents = []
        
    def create_index(self, documents: List[str]):
        """Create TF-IDF vectors from documents"""
        self.documents = documents
        
        # Create TF-IDF vectors
        self.vectors = self.vectorizer.fit_transform(documents)
        
    def search(self, query: str, k: int = 5, search_type: str = "vector") -> List[Tuple[int, float]]:
        """Search for similar documents using cosine similarity or text matching"""
        if self.vectors is None:
            return []
            
        if search_type == "text":
            return self._text_search(query, k)
        else:
            return self._vector_search(query, k)
    
    def _vector_search(self, query: str, k: int = 5) -> List[Tuple[int, float]]:
        """Vector similarity search using TF-IDF and cosine similarity"""
        # Transform query to vector
        query_vector = self.vectorizer.transform([query])
        
        # Calculate cosine similarity
        similarities = cosine_similarity(query_vector, self.vectors).flatten()
        
        # Get top k results
        top_indices = np.argsort(similarities)[::-1][:k]
        
        results = []
        for idx in top_indices:
            score = similarities[idx]
            if score > 0:  # Only return results with positive similarity
                results.append((int(idx), float(score)))
                
        return results
    
    def _text_search(self, query: str, k: int = 5) -> List[Tuple[int, float]]:
        """Simple text matching search"""
        query_terms = query.lower().split()
        results = []
        
        for idx, document in enumerate(self.documents):
            if not document:
                continue
                
            document_lower = document.lower()
            matches = 0
            total_terms = len(query_terms)
            
            for term in query_terms:
                if term in document_lower:
                    matches += 1
            
            if matches > 0:
                # Score based on percentage of query terms found
                score = matches / total_terms
                results.append((idx, score))
        
        # Sort by score (highest first) and return top k
        results.sort(key=lambda x: x[1], reverse=True)
        return results[:k]
    
    def save_index(self, filepath: str):
        """Save vectorizer and vectors"""
        if self.vectors is not None:
            with open(f"{filepath}.pkl", "wb") as f:
                pickle.dump({
                    'vectorizer': self.vectorizer,
                    'vectors': self.vectors,
                    'documents': self.documents
                }, f)
    
    def load_index(self, filepath: str):
        """Load vectorizer and vectors"""
        if os.path.exists(f"{filepath}.pkl"):
            with open(f"{filepath}.pkl", "rb") as f:
                data = pickle.load(f)
                self.vectorizer = data['vectorizer']
                self.vectors = data['vectors']
                self.documents = data['documents']
            return True
        return False

# Global vector search instance
vector_search = VectorSearch()