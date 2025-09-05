import { SearchResult } from '@/components/SearchResults';

const API_BASE_URL = 'http://localhost:8000/api';

export interface SearchRequest {
  query: string;
  search_type?: 'vector' | 'text';
  page?: number;
  page_size?: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export class ApiService {
  static async search(request: SearchRequest): Promise<PaginatedResponse<SearchResult>> {
    const response = await fetch(`${API_BASE_URL}/search`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: request.query,
        search_type: request.search_type || 'vector',
        page: request.page || 1,
        page_size: request.page_size || 10,
      }),
    });

    if (!response.ok) {
      throw new Error(`Search failed: ${response.statusText}`);
    }

    return response.json();
  }

  static async getAllItems(page: number = 1, pageSize: number = 10): Promise<PaginatedResponse<SearchResult>> {
    const response = await fetch(`${API_BASE_URL}/items?page=${page}&page_size=${pageSize}`);

    if (!response.ok) {
      throw new Error(`Failed to fetch items: ${response.statusText}`);
    }

    return response.json();
  }

  static async getStatus(): Promise<{ database: string; search_index: string; message: string }> {
    const response = await fetch(`${API_BASE_URL}/status`);

    if (!response.ok) {
      throw new Error(`Failed to get status: ${response.statusText}`);
    }

    return response.json();
  }
}