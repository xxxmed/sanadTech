#  SanadTech Frontend - High-Performance User Directory

A modern React application with virtual scrolling for efficiently displaying millions of users using cursor-based pagination and alphabet navigation.

##  Architecture Overview

**Tech Stack:**
- **Framework:** React 18 with TypeScript
- **Build Tool:** Vite 5 (lightning-fast HMR)
- **Virtual Scrolling:** react-virtuoso v4.7.0
- **Styling:** CSS-in-JS (React inline styles)
- **State Management:** React hooks (useState, useEffect, useRef)

##  Project Structure

```
frontend/
├──  Configuration
│   ├── package.json          # Dependencies & scripts
│   ├── tsconfig.json         # TypeScript config (strict mode)
│   ├── tsconfig.node.json    # Node-specific TypeScript config
│   ├── vite.config.ts        # Vite dev server + proxy
│   ├── index.html            # HTML entry point
│   └── .gitignore            # Git ignore rules
│
└──  src/
    ├──  Root Files
    │   ├── main.tsx          # React app entry point
    │   ├── App.tsx           # Root component (renders UserList)
    │   ├── index.css         # Global styles & animations
    │   └── types.ts          # TypeScript interfaces
    │
    ├──  components/
    │   ├── UserList.tsx      # Main orchestrator (state + API calls)
    │   ├── VirtualList.tsx   # Virtual scrolling renderer
    │   └── AlphabetNav.tsx   # A-Z navigation with stats
    │
    └──  services/
        └── api.ts            # HTTP client for backend API
```

##  Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Backend API running at `http://localhost:3001`

### Installation

1. **Install dependencies:**
```bash
npm install
```

2. **Start development server:**
```bash
npm run dev
```

Frontend will start at `http://localhost:3000`

3. **Build for production:**
```bash
npm run build
npm run preview  # Preview production build
```

##  Configuration

### Vite Configuration

**File:** `vite.config.ts`

```typescript
{
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',  // Backend API
        changeOrigin: true
      }
    }
  }
}
```

**Key Features:**
- **Port 3000** - Development server
- **API Proxy** - Routes `/api/*` requests to backend
- **Hot Module Replacement (HMR)** - Instant updates without refresh
- **Fast Refresh** - Preserves component state during edits

##  Available Scripts

### Development
```bash
npm run dev       # Start Vite dev server (http://localhost:3000)
npm run lint      # Run ESLint for code quality checks
```

### Production
```bash
npm run build     # TypeScript compile + Vite build to dist/
npm run preview   # Serve production build locally
```

##  Component Architecture

### Component Hierarchy

```
App.tsx
  └── UserList.tsx (State Manager)
      ├── AlphabetNav.tsx (Filter UI)
      └── VirtualList.tsx (Virtual Renderer)
          └── Virtuoso (react-virtuoso)
              └── User Item (Dynamic)
```

### 1. UserList.tsx - Main Orchestrator

**Responsibilities:**
- State management (users, cursor, loading, filters)
- API communication via service layer
- Infinite scroll logic
- Error handling

**Key State:**
```typescript
const [users, setUsers] = useState<User[]>([]);
const [cursor, setCursor] = useState(0);
const [hasMore, setHasMore] = useState(true);
const [isLoading, setIsLoading] = useState(false);
const [activeLetter, setActiveLetter] = useState<string | null>(null);
const [error, setError] = useState<string | null>(null);
```

**Key Functions:**
- `fetchUsers()` - Fetch page from API with cursor
- `loadMore()` - Called by infinite scroll
- `handleLetterClick()` - Reset state and filter by letter

**Data Flow:**
```
User scrolls → endReached callback → loadMore()
  → fetchUsers(cursor) → api.fetchUsers()
    → Response → setUsers([...prev, ...new])
      → VirtualList re-renders with new data
```

### 2. VirtualList.tsx - Virtual Renderer

**Powered by:** react-virtuoso

**Features:**
- Renders only visible items (~30 DOM nodes )
- Automatic scroll handling
- Smart overscan (200px) for smooth scrolling
- Custom footer for loading states

**Virtuoso Props:**
```typescript
<Virtuoso
  data={users}                     // User array
  endReached={onLoadMore}          // Infinite scroll trigger
  overscan={200}                   // Render 200px ahead
  itemContent={(index, user) => (  // Render each user
    <div>{user.username}</div>
  )}
  components={{ Footer }}          // Loading indicator
/>
```


### 3. AlphabetNav.tsx - Letter Filter

**Features:**
- A-Z navigation buttons with user counts
- Disables letters with 0 users
- Active letter highlighting
- "Show All Users" clear button

**Data Source:**
- Fetches `/api/alphabet-stats` on mount
- Displays count per letter
- Updates button styles dynamically

**Button States:**
```typescript
// Enabled: Blue border, clickable
{ borderColor: '#0066cc', cursor: 'pointer' }

// Active: Blue background, white text
{ backgroundColor: '#0066cc', color: '#fff' }

// Disabled: Gray border, not clickable
{ borderColor: '#e0e0e0', color: '#ccc', cursor: 'not-allowed' }
```

##  API Integration

### API Service Layer

**File:** `src/services/api.ts`

**Endpoints:**

#### 1. Fetch Users
```typescript
api.fetchUsers({
  cursor: 0,         // Starting position
  limit: 50,         // Results per page
  startsWith: 'A',   // Filter by letter (optional)
  signal: abortSignal // Request cancellation
})
```

**Returns:**
```typescript
{
  data: User[],
  nextCursor: number | null,
  hasMore: boolean,
  totalCount?: number
}
```

#### 2. Fetch Alphabet Stats
```typescript
api.fetchAlphabetStats()
```

**Returns:**
```typescript
[
  { letter: 'A', count: 15230 },
  { letter: 'B', count: 12481 },
  ...
]
```

#### 3. Health Check
```typescript
api.checkHealth()
```

**Returns:**
```typescript
{
  status: 'ok',
  totalUsers: 10000000
}
```

##  Key Features

### 1. Virtual Scrolling

**Why?**
Traditional rendering of 10M users would:
- Create 10M DOM nodes (~2GB memory)
- Cause browser crash/freeze
- Take minutes to render

**Solution: react-virtuoso**
- Renders only visible items
- Reuses DOM nodes
- Maintains smooth 60 FPS scrolling

**Comparison:**
```
Traditional Rendering:
- DOM nodes: 10,000,000
- Memory: ~2GB
- Performance: Browser crash

Virtual Scrolling (Virtuoso):
- DOM nodes: ~30
- Memory: ~10MB
- Performance: 60 FPS
```

### 2. Infinite Scroll

**Implementation:**
```typescript
<Virtuoso
  endReached={() => {
    if (hasMore && !isLoading) {
      onLoadMore();  // Fetch next page
    }
  }}
/>
```

**How it works:**
1. User scrolls near bottom
2. `endReached` callback fires
3. Fetch next page with `nextCursor`
4. Append to existing users array
5. Virtuoso automatically renders new items

**Accumulation Strategy:**
```typescript
setUsers(prev => [...prev, ...response.data])
```


### 3. Alphabet Navigation

**Purpose:** Natural data partitioning

**Benefits:**
- Splits 10M users into ~26 chunks
- Average ~385K users per letter
- Reduces memory footprint
- Faster queries (filtered index)

**User Experience:**
```
All Users (10M) → Memory issue
Filter by 'A' (385K) → Manageable
Filter by 'Q' (120K) → Very fast
```

### 4. Request Cancellation

**Problem:** User changes filter while request is in-flight

**Solution: AbortController**
```typescript
const abortControllerRef = useRef<AbortController | null>(null);

const fetchUsers = async () => {
  // Cancel previous request
  abortControllerRef.current?.abort();
  
  // Create new controller
  abortControllerRef.current = new AbortController();
  
  // Fetch with signal
  await api.fetchUsers({
    signal: abortControllerRef.current.signal
  });
};
```

**Result:** No duplicate requests, clean state transitions

### 5. Error Handling

**Network Errors:**
```typescript
try {
  await api.fetchUsers();
} catch (err) {
  if (err.name !== 'AbortError') {
    setError('Failed to load users. Please try again.');
  }
}
```

**UI Feedback:**
- Error banner with message
- Retry capability
- Graceful degradation

