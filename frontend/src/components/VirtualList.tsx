import React from 'react';
import { Virtuoso } from 'react-virtuoso';
import { User } from '../types';

interface VirtualListProps {
  users: User[];
  isLoading: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
}

export const VirtualList: React.FC<VirtualListProps> = ({
  users,
  isLoading,
  hasMore,
  onLoadMore,
}) => {
  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.stat}>
          <strong>{users.length.toLocaleString()}</strong> users loaded
        </div>
        {hasMore && (
          <div style={styles.stat}>
            <span style={styles.badge}>More available</span>
          </div>
        )}
      </div>

      <Virtuoso
        style={{ height: '600px' }}
        data={users}
        endReached={() => hasMore && !isLoading && onLoadMore()}
        overscan={200}
        itemContent={(index, user) => (
          <div style={styles.userItem}>
            <span style={styles.userId}>#{index + 1}</span>
            <span style={styles.username}>{user.username}</span>
          </div>
        )}
        components={{
          Footer: () => {
            if (isLoading) {
              return (
                <div style={styles.loading}>
                  <div style={styles.spinner} />
                  <span>Loading more users...</span>
                </div>
              );
            }
            if (!hasMore && users.length > 0) {
              return (
                <div style={styles.endMessage}>
                  All {users.length.toLocaleString()} users loaded
                </div>
              );
            }
            return null;
          },
        }}
      />
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: '#fff',
    borderRadius: '8px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    overflow: 'hidden',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px 20px',
    backgroundColor: '#f8f9fa',
    borderBottom: '1px solid #e0e0e0',
  },
  stat: {
    fontSize: '14px',
    color: '#555',
  },
  badge: {
    display: 'inline-block',
    padding: '4px 12px',
    backgroundColor: '#4caf50',
    color: '#fff',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: 600,
  },
  userItem: {
    display: 'flex',
    alignItems: 'center',
    padding: '12px 20px',
    borderBottom: '1px solid #f0f0f0',
    backgroundColor: '#fff',
  },
  userId: {
    fontSize: '13px',
    color: '#999',
    marginRight: '16px',
    minWidth: '60px',
    fontFamily: 'monospace',
  },
  username: {
    fontSize: '15px',
    color: '#333',
    fontWeight: 500,
  },
  loading: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    gap: '12px',
    color: '#666',
    fontSize: '14px',
  },
  spinner: {
    width: '20px',
    height: '20px',
    border: '3px solid #f0f0f0',
    borderTop: '3px solid #0066cc',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  endMessage: {
    textAlign: 'center' as const,
    padding: '20px',
    color: '#666',
    fontSize: '14px',
    fontWeight: 500,
  },
};
