#  SanadTech - High-Performance User Directory

A full-stack application for efficiently displaying and navigating through millions of users with cursor-based pagination, virtual scrolling, and alphabet filtering.

##  Overview

**SanadTech** is a production-ready user listing system designed to handle **10M+ users** with exceptional performance. It combines a high-performance PostgreSQL backend with a modern React frontend featuring virtual scrolling.

### Key Features

-  **Virtual Scrolling** - Display millions of users with only ~30 DOM nodes
-  **Cursor-based Pagination** - Fast queries at any position (O(log n))
-  **Alphabet Navigation** - Filter users by first letter (A-Z)
-  **Infinite Scroll** - Seamless data loading as you scroll
-  **Type-Safe** - Full TypeScript coverage across frontend and backend
-  **Connection Pooling** - Efficient database resource management
-  **Modern UI** - Clean, responsive interface with loading states

##  Architecture

```
sanadTech/
├──  backend/          → Node.js/Express REST API with PostgreSQL
│   ├── src/             → TypeScript source code
│   ├── README.md        → Backend documentation
│   └── package.json
│
├──  frontend/         → React + Vite + react-virtuoso
│   ├── src/             → Components, services, hooks
│   ├── README.md        → Frontend documentation
│   └── package.json
│
└──  Data/             → User data files
    └── usernames.txt    → Source data for migration
```

##  Documentation

### Detailed Documentation by Component

- **[Backend Documentation](backend/README.md)** - Complete guide to the REST API, database schema, query optimization, and deployment
- **[Frontend Documentation](frontend/README.md)** - React architecture, virtual scrolling implementation, component breakdown, and performance metrics

