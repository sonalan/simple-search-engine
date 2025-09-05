import { useState, useEffect } from 'react';
import { SearchBar } from '@/components/SearchBar';
import { SearchResults, SearchResult } from '@/components/SearchResults';
import { Pagination } from '@/components/Pagination';
import { ResultDetailPanel } from '@/components/ResultDetailPanel';
import { Button } from '@/components/ui/button';
import { ApiService, PaginatedResponse } from '@/services/api';
import './index.css';

function App() {
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [status, setStatus] = useState<string>('Initializing...');
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [totalItems, setTotalItems] = useState(0);
  const [lastQuery, setLastQuery] = useState<string>('');
  const [lastSearchType, setLastSearchType] = useState<'vector' | 'text'>('vector');
  const [isSearchMode, setIsSearchMode] = useState(false);
  const [selectedResult, setSelectedResult] = useState<SearchResult | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  const updatePaginatedResults = (response: PaginatedResponse<SearchResult>, preservePageSize?: boolean) => {
    setResults(response.items);
    setTotalItems(response.total);
    setCurrentPage(response.page);
    
    // Only update pageSize if we're not preserving it (i.e., not during a page size change)
    if (!preservePageSize) {
      setPageSize(response.page_size);
    }
  };

  const checkStatus = async () => {
    try {
      const statusResult = await ApiService.getStatus();
      setStatus(statusResult.message);
      setIsReady(statusResult.database === 'ready' && statusResult.search_index === 'ready');
      
      if (statusResult.database === 'ready' && statusResult.search_index === 'ready') {
        // Load initial results
        const response = await ApiService.getAllItems(1, pageSize);
        updatePaginatedResults(response);
        setIsSearchMode(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to check status');
      setStatus('Error checking status');
    }
  };

  useEffect(() => {
    checkStatus();
    // Check status every 3 seconds if not ready
    const interval = setInterval(() => {
      if (!isReady) {
        checkStatus();
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [isReady]);


  const handleSearch = async (query: string, searchType: 'vector' | 'text' = 'vector', page: number = 1, customPageSize?: number) => {
    setIsLoading(true);
    setError(null);
    setLastQuery(query);
    setLastSearchType(searchType);
    setIsSearchMode(true);
    const currentPageSize = customPageSize || pageSize;
    const isPageSizeChange = customPageSize !== undefined;
    
    try {
      const response = await ApiService.search({ 
        query, 
        search_type: searchType,
        page, 
        page_size: currentPageSize 
      });
      updatePaginatedResults(response, isPageSizeChange);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
      setResults([]);
      setTotalItems(0);
    } finally {
      setIsLoading(false);
    }
  };

  const handleShowAll = async (page: number = 1, customPageSize?: number) => {
    setIsLoading(true);
    setError(null);
    setLastQuery('');
    setIsSearchMode(false);
    const currentPageSize = customPageSize || pageSize;
    const isPageSizeChange = customPageSize !== undefined;
    
    try {
      const response = await ApiService.getAllItems(page, currentPageSize);
      updatePaginatedResults(response, isPageSizeChange);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load items');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePageChange = (page: number) => {
    if (isSearchMode && lastQuery) {
      handleSearch(lastQuery, lastSearchType, page);
    } else {
      handleShowAll(page);
    }
  };

  const handlePageSizeChange = (newPageSize: number) => {
    setPageSize(newPageSize);
    setCurrentPage(1);
    
    // Use the new page size immediately rather than waiting for state update
    if (isSearchMode && lastQuery) {
      handleSearch(lastQuery, lastSearchType, 1, newPageSize);
    } else {
      handleShowAll(1, newPageSize);
    }
  };

  const handleResultClick = (result: SearchResult) => {
    setSelectedResult(result);
    setIsPanelOpen(true);
  };

  const handlePanelClose = () => {
    setIsPanelOpen(false);
    setTimeout(() => setSelectedResult(null), 300); // Wait for animation to complete
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col items-center space-y-8">
          <div className="text-center">
            <h1 className="text-5xl font-bold tracking-tight text-gray-900">
              Search Engine
            </h1>
            <p className="text-gray-600 mt-4 text-lg leading-relaxed max-w-2xl mx-auto">
              Search through state library data using TF-IDF vector search. 
              Explore {totalItems.toLocaleString()} records with intelligent similarity matching.
            </p>
          </div>

          {!isReady && (
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">
                {status}
              </p>
            </div>
          )}

          {isReady && (
            <div className="w-full max-w-6xl space-y-8">
              <div className="flex flex-col items-center space-y-6">
                <SearchBar onSearch={(query, searchType) => handleSearch(query, searchType)} isLoading={isLoading} />
                <div className="flex gap-4">
                  <Button
                    variant="outline"
                    onClick={() => handleShowAll()}
                    disabled={isLoading}
                    className="font-medium"
                  >
                    Browse All Items
                  </Button>
                  {isSearchMode && (
                    <span className="text-sm text-gray-600 self-center font-medium">
                      Searching for: "{lastQuery}"
                    </span>
                  )}
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-800 px-6 py-4 rounded-lg">
                  <p className="font-semibold">Error:</p>
                  <p className="text-sm mt-1">{error}</p>
                </div>
              )}

              <SearchResults 
                results={results} 
                isLoading={isLoading} 
                searchQuery={isSearchMode ? lastQuery : undefined}
                onResultClick={handleResultClick}
              />
              
              {totalItems > 0 && (
                <Pagination
                  currentPage={currentPage}
                  totalItems={totalItems}
                  pageSize={pageSize}
                  onPageChange={handlePageChange}
                  onPageSizeChange={handlePageSizeChange}
                  pageSizeOptions={[10, 20, 50, 100]}
                />
              )}
            </div>
          )}
        </div>
      </div>

      {/* Detail Panel */}
      <ResultDetailPanel
        result={selectedResult}
        isOpen={isPanelOpen}
        onClose={handlePanelClose}
        searchQuery={isSearchMode ? lastQuery : undefined}
      />
    </div>
  );
}

export default App;