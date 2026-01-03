import React, { useState, useEffect, useRef } from 'react';
import { api } from '../services/api';
import { User } from '../types';
import { VirtualList } from './VirtualList';
import { AlphabetNav } from './AlphabetNav';

const ITEMS_PER_PAGE = 50;

export const UserList: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [cursor, setCursor] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [activeLetter, setActiveLetter] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Fetch users - used for both initial load and infinite scroll
  const fetchUsers = async (currentCursor: number, isNewFilter = false) => {
    if (isLoading || (!hasMore && !isNewFilter)) return;

    // Cancel previous request
    abortControllerRef.current?.abort();
    abortControllerRef.current = new AbortController();

    setIsLoading(true);
    setError(null);

    try {
      const response = await api.fetchUsers({
        cursor: currentCursor,
        limit: ITEMS_PER_PAGE,
        startsWith: activeLetter || undefined,
        signal: abortControllerRef.current.signal,
      });
      
      setUsers(prev => isNewFilter ? response.data : [...prev, ...response.data]);
      setCursor(response.nextCursor || 0);
      setHasMore(response.hasMore);
    } catch (err) {
      if (err instanceof Error && err.name !== 'AbortError') {
        console.error('Failed to load users:', err);
        setError('Failed to load users. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Load more users for infinite scroll
  const loadMore = () => fetchUsers(cursor);

  // Handle letter filter change
  const handleLetterClick = (letter: string) => {
    setActiveLetter(letter || null);
    setUsers([]);
    setCursor(0);
    setHasMore(true);
  };

  // Load data when letter filter changes or on mount
  useEffect(() => {
    fetchUsers(0, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLetter]);

  return (
    <div style={styles.container}>
      <header style={styles.appHeader}>
        <h1 style={styles.title}>SanadTech User Directory</h1>
        <p style={styles.subtitle}>High-performance listing for 10M+ users</p>
      </header>

      <AlphabetNav onLetterClick={handleLetterClick} activeLetter={activeLetter} />

      <main style={styles.main}>
        {error && (
          <div style={styles.error}>
            <strong>Error:</strong> {error}
          </div>
        )}

        {users.length === 0 && !isLoading && !error && (
          <div style={styles.empty}>No users found. Try a different letter.</div>
        )}

        {users.length === 0 && isLoading && (
          <div style={styles.centered}>
            <div style={styles.spinner} />
            <p>Loading users...</p>
          </div>
        )}

        {users.length > 0 && (
          <VirtualList
            users={users}
            isLoading={isLoading}
            hasMore={hasMore}
            onLoadMore={loadMore}
          />
        )}
      </main>

      <footer style={styles.footer}>
        <p style={styles.footerText}>
          React + TypeScript + Node.js • Virtual Scrolling + Cursor Pagination
        </p>
      </footer>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
    backgroundColor: '#f5f5f5',
  },
  appHeader: {
    backgroundColor: '#0066cc',
    color: '#fff',
    padding: '24px 20px',
    textAlign: 'center',
  },
  title: {
    margin: 0,
    fontSize: '32px',
    fontWeight: 700,
  },
  subtitle: {
    margin: '8px 0 0 0',
    fontSize: '16px',
    opacity: 0.9,
  },
  main: {
    flex: 1,
    padding: '20px',
    maxWidth: '1200px',
    width: '100%',
    margin: '0 auto',
  },
  error: {
    backgroundColor: '#ffebee',
    color: '#c62828',
    padding: '16px',
    borderRadius: '6px',
    marginBottom: '20px',
    border: '1px solid #ef5350',
  },
  empty: {
    textAlign: 'center',
    padding: '60px 20px',
    color: '#999',
    fontSize: '16px',
  },
  centered: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '60px 20px',
    gap: '16px',
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '4px solid #f0f0f0',
    borderTop: '4px solid #0066cc',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  footer: {
    backgroundColor: '#333',
    color: '#fff',
    padding: '20px',
    textAlign: 'center',
  },
  footerText: {
    margin: 0,
    fontSize: '14px',
    opacity: 0.8,
  },
};
