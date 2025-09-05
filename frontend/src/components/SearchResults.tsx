import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { HighlightedText } from '@/lib/highlight';

export interface SearchResult {
  id: number;
  export_name: string;
  key: string;
  question: string;
  context: string;
  field_title: string;
  score?: number;
}

interface SearchResultsProps {
  results: SearchResult[];
  isLoading?: boolean;
  searchQuery?: string;
  onResultClick?: (result: SearchResult) => void;
}

export const SearchResults: React.FC<SearchResultsProps> = ({ results, isLoading, searchQuery, onResultClick }) => {
  if (isLoading) {
    return (
      <div className="space-y-6">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="pb-4">
              <div className="h-6 bg-gray-200 rounded w-3/4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-3">
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                <div className="h-3 bg-gray-200 rounded w-4/5"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground text-lg">No results found. Try a different search term.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {results.map((result) => (
        <Card 
          key={result.id} 
          className="hover:shadow-lg transition-all duration-200 border-0 shadow-sm cursor-pointer hover:border-blue-200"
          onClick={() => onResultClick?.(result)}
        >
          <CardHeader className="pb-4">
            <CardTitle className="text-xl font-semibold flex items-center justify-between leading-tight">
              <span className="text-gray-900">
                <HighlightedText 
                  text={result.field_title || result.export_name || 'Untitled'}
                  searchTerms={searchQuery || ''}
                />
              </span>
              {result.score && (
                <span className="text-sm font-medium text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                  {(result.score * 100).toFixed(1)}% match
                </span>
              )}
            </CardTitle>
            <CardDescription className="mt-2">
              {result.key && (
                <span className="font-mono text-xs bg-gray-100 text-gray-700 px-3 py-1.5 rounded-md border">
                  <HighlightedText 
                    text={result.key}
                    searchTerms={searchQuery || ''}
                  />
                </span>
              )}
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            {result.question && (
              <div className="mb-4">
                <h4 className="font-semibold text-sm text-gray-700 mb-2 uppercase tracking-wide">
                  Question
                </h4>
                <p className="text-base text-gray-900 leading-relaxed">
                  <HighlightedText 
                    text={result.question}
                    searchTerms={searchQuery || ''}
                  />
                </p>
              </div>
            )}
            {result.context && (
              <div>
                <h4 className="font-semibold text-sm text-gray-700 mb-2 uppercase tracking-wide">
                  Context
                </h4>
                <p className="text-sm text-gray-600 leading-relaxed">
                  <HighlightedText 
                    text={result.context}
                    searchTerms={searchQuery || ''}
                  />
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
};