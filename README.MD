# Search Engine

An intelligent search engine built with FastAPI backend and React frontend, featuring dual search modes (Vector & Text), advanced UI components, and comprehensive data visualization.

## Features

### 🔍 **Dual Search Modes**
- **Vector Search**: TF-IDF semantic similarity for contextual matching
- **Text Search**: Direct term matching with percentage scoring
- **Smart Toggle**: Easy switching between search modes with helpful descriptions

### 🎯 **Advanced Search Results**
- **Keyword Highlighting**: Search terms highlighted in yellow across all result fields
- **Relevance Scoring**: Percentage match scores for result ranking
- **Detailed View Panel**: Slide-out panel with comprehensive result details
- **Pagination**: Flexible page sizes (10, 20, 50, 100) with smooth navigation

### 💫 **Modern User Interface**
- **Responsive Design**: Clean interface built with shadcn/ui and Tailwind CSS
- **Interactive Cards**: Clickable result cards with hover effects
- **Slide Panel**: Right-side detail panel with smooth animations
- **Typography**: Enhanced readability with Inter font family
- **Loading States**: Skeleton loaders and progress indicators

### 🚀 **Automatic Data Management**
- **Auto-Seeding**: Database automatically loads CSV data on startup
- **Real-time Status**: Live status updates during initialization
- **Error Handling**: Comprehensive error messages and recovery

## Tech Stack

### Backend
- **FastAPI**: Modern Python web framework with automatic API documentation
- **TF-IDF + Scikit-learn**: Robust text similarity search (replaced FAISS for stability)
- **SQLAlchemy**: Database ORM with raw SQL optimization
- **SQLite**: Lightweight, embedded database
- **Pydantic**: Data validation and serialization

### Frontend
- **React 18**: Modern frontend framework with hooks
- **TypeScript**: Type-safe development with full IntelliSense
- **shadcn/ui**: Beautiful, accessible UI component library
- **Tailwind CSS**: Utility-first styling with custom design system
- **Vite**: Lightning-fast build tool and dev server
- **Lucide Icons**: Consistent iconography

## Project Structure

```
search-engine/
├── backend/
│   ├── main.py              # FastAPI application with auto-seeding
│   ├── database.py          # Database models and connection
│   ├── vector_search.py     # Dual-mode search implementation
│   ├── api.py              # REST API endpoints with pagination
│   ├── data_loader.py      # CSV data processing
│   ├── requirements.txt    # Python dependencies
│   └── static-data/
│       └── state_library.csv  # Source data (3,503 records)
├── frontend/
│   ├── src/
│   │   ├── components/     # React components
│   │   │   ├── SearchBar.tsx           # Search input with mode toggle
│   │   │   ├── SearchResults.tsx       # Interactive result cards
│   │   │   ├── Pagination.tsx          # Advanced pagination
│   │   │   └── ResultDetailPanel.tsx   # Slide-out detail view
│   │   ├── services/       # API service layer
│   │   ├── lib/           # Utilities (highlighting, etc.)
│   │   └── App.tsx        # Main application state
│   ├── package.json       # Node.js dependencies
│   ├── tailwind.config.js # Design system configuration
│   └── nginx.conf         # Production server configuration
├── docker-compose.yml      # Container orchestration
└── README.md              # This file
```

## Getting Started

### Prerequisites

#### For Local Development
- Python 3.11+
- Node.js 18+
- npm or yarn

#### For Docker Deployment (Recommended)
- Docker 20.10+
- Docker Compose 2.0+

### Quick Start with Docker

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd search-engine
   ```

2. **Start the application**
   ```bash
   docker-compose up --build
   ```

3. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Documentation: http://localhost:8000/docs

The database will automatically seed with CSV data on first startup.

### Local Development Setup

1. **Backend Setup**
   ```bash
   cd backend
   pip install -r requirements.txt
   uvicorn main:app --reload
   ```

2. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## Using the Application

### Search Functionality

1. **Select Search Mode**
   - **Vector**: Semantic similarity (e.g., "government" finds "state", "federal")
   - **Text**: Exact word matching (e.g., "library" finds documents containing "library")

2. **Enter Search Query**
   - Type your search terms in the search bar
   - Results show relevance scores and highlight matching keywords

3. **Browse Results**
   - Click any result card to view detailed information in the slide panel
   - Use pagination controls to navigate through results
   - Adjust page size (10, 20, 50, 100) as needed

4. **Detailed View**
   - Slide-out panel shows all result fields
   - Search terms remain highlighted in detail view
   - "Proceed" button available for additional actions

### Browse Mode
- Click "Browse All Items" to explore the entire dataset
- Supports same pagination and detail features as search results

## API Reference

### Search Endpoint
```http
POST /api/search
Content-Type: application/json

{
  "query": "your search terms",
  "search_type": "vector",  // "vector" or "text"
  "page": 1,
  "page_size": 20
}
```

### Response Format
```json
{
  "items": [
    {
      "id": 1,
      "export_name": "Example Export",
      "key": "example_key",
      "question": "Example question text",
      "context": "Additional context information",
      "field_title": "Display Title",
      "score": 0.85
    }
  ],
  "total": 150,
  "page": 1,
  "page_size": 20,
  "total_pages": 8
}
```

### Other Endpoints
- `GET /api/items` - Browse all items with pagination
- `GET /api/status` - Check database and search index status
- `GET /docs` - Interactive API documentation

## Data Format

The application processes CSV data with the following columns:
- `export_name`: Item identifier/name
- `key`: Unique key or code
- `question`: Primary text content for searching
- `context`: Additional descriptive information
- `field_title`: Display title for UI

## Docker Architecture

### Services
| Service | Port | Description |
|---------|------|-------------|
| Backend | 8000 | FastAPI server with search engine |
| Frontend | 3000 | Nginx serving optimized React SPA |

### Features
- **Multi-stage builds** for optimized production images
- **Health checks** ensure services start in correct order
- **Volume persistence** for database and search indices
- **Production-ready** Nginx configuration with security headers
- **Automatic database seeding** on container startup

### Docker Commands

```bash
# Start services
docker-compose up -d --build

# View logs
docker-compose logs -f

# Rebuild from scratch
docker-compose down --volumes
docker-compose up --build

# Stop services
docker-compose down
```

## Search Algorithms

### Vector Search (TF-IDF)
- Uses Term Frequency-Inverse Document Frequency for semantic understanding
- Calculates cosine similarity between query and document vectors
- Returns results ranked by semantic relevance
- Best for: conceptual searches, synonyms, related terms

### Text Search
- Direct string matching with term frequency scoring
- Scores based on percentage of query terms found in document
- Case-insensitive matching
- Best for: exact terms, codes, specific phrases

## Development

### Backend Development
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend Development
```bash
cd frontend
npm install
npm run dev        # Development server
npm run build      # Production build
npm run preview    # Preview production build
```

### Code Quality
- **TypeScript**: Full type safety in frontend
- **Pydantic**: Runtime validation in backend
- **ESLint/Prettier**: Code formatting and linting
- **Tailwind**: Consistent design system

## Performance

- **Search Speed**: Sub-second response times for 3,500+ records
- **Vector Index**: Optimized TF-IDF vectorization with caching
- **Frontend**: Lazy loading, code splitting, and optimized bundles
- **Pagination**: Efficient database queries with LIMIT/OFFSET
- **Caching**: Nginx static asset caching and gzip compression

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes with appropriate tests
4. Commit your changes (`git commit -m 'Add amazing feature'`)
5. Push to the branch (`git push origin feature/amazing-feature`)
6. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.