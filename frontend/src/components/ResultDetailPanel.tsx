import React from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SearchResult } from '@/components/SearchResults';
import { HighlightedText } from '@/lib/highlight';

interface ResultDetailPanelProps {
  result: SearchResult | null;
  isOpen: boolean;
  onClose: () => void;
  searchQuery?: string;
}

export const ResultDetailPanel: React.FC<ResultDetailPanelProps> = ({
  result,
  isOpen,
  onClose,
  searchQuery = '',
}) => {
  if (!result) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-2xl bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b bg-gray-50">
            <h2 className="text-2xl font-bold text-gray-900">Result Details</h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-10 w-10"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="space-y-6">
              {/* Score */}
              {result.score && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-blue-800">
                      Relevance Score
                    </span>
                    <span className="text-lg font-bold text-blue-900">
                      {(result.score * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              )}

              {/* Title */}
              <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
                  Title
                </h3>
                <div className="text-xl font-semibold text-gray-900 leading-relaxed">
                  <HighlightedText
                    text={result.field_title || result.export_name || 'Untitled'}
                    searchTerms={searchQuery}
                  />
                </div>
              </div>

              {/* Key */}
              {result.key && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
                    Key
                  </h3>
                  <div className="font-mono text-sm bg-gray-100 text-gray-700 px-4 py-3 rounded-lg border">
                    <HighlightedText
                      text={result.key}
                      searchTerms={searchQuery}
                    />
                  </div>
                </div>
              )}

              {/* Question */}
              {result.question && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
                    Question
                  </h3>
                  <div className="text-base text-gray-900 leading-relaxed bg-white border rounded-lg p-4">
                    <HighlightedText
                      text={result.question}
                      searchTerms={searchQuery}
                    />
                  </div>
                </div>
              )}

              {/* Context */}
              {result.context && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
                    Context
                  </h3>
                  <div className="text-sm text-gray-700 leading-relaxed bg-white border rounded-lg p-4">
                    <HighlightedText
                      text={result.context}
                      searchTerms={searchQuery}
                    />
                  </div>
                </div>
              )}

              {/* Export Name */}
              {result.export_name && result.export_name !== result.field_title && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
                    Export Name
                  </h3>
                  <div className="text-sm text-gray-600 bg-gray-50 px-4 py-3 rounded-lg">
                    <HighlightedText
                      text={result.export_name}
                      searchTerms={searchQuery}
                    />
                  </div>
                </div>
              )}

              {/* ID */}
              <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
                  ID
                </h3>
                <div className="text-sm text-gray-600 font-mono">
                  #{result.id}
                </div>
              </div>
            </div>
          </div>

          {/* Footer with Proceed Button */}
          <div className="border-t bg-gray-50 p-6">
            <div className="flex justify-end">
              <Button
                className="px-6 py-2 font-medium"
                onClick={() => {
                  // Handle proceed action here
                  console.log('Proceed clicked for result:', result.id);
                }}
              >
                Proceed
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};