import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { AlphabetStat } from '../types';

interface AlphabetNavProps {
  onLetterClick: (letter: string) => void;
  activeLetter: string | null;
}

export const AlphabetNav: React.FC<AlphabetNavProps> = ({
  onLetterClick,
  activeLetter,
}) => {
  const [stats, setStats] = useState<AlphabetStat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.fetchAlphabetStats()
      .then(setStats)
      .catch(err => console.error('Failed to load alphabet stats:', err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <nav style={styles.nav}>
        <div style={styles.loading}>Loading alphabet...</div>
      </nav>
    );
  }

  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  const statsMap = new Map(stats.map(s => [s.letter, s.count]));

  const getButtonStyle = (hasUsers: boolean, isActive: boolean) => ({
    ...styles.button,
    ...(isActive && styles.buttonActive),
    borderColor: hasUsers ? (isActive ? '#0066cc' : '#0066cc') : '#e0e0e0',
    color: hasUsers ? (isActive ? '#fff' : '#0066cc') : '#ccc',
    cursor: hasUsers ? 'pointer' : 'not-allowed',
    backgroundColor: isActive ? '#0066cc' : '#fff',
    transform: isActive ? 'scale(1.05)' : 'scale(1)',
  });

  return (
    <nav style={styles.nav}>
      <div style={styles.title}>Jump to Letter</div>
      <div style={styles.grid}>
        {alphabet.map(letter => {
          const count = statsMap.get(letter) || 0;
          const hasUsers = count > 0;
          const isActive = activeLetter === letter;

          return (
            <button
              key={letter}
              onClick={() => hasUsers && onLetterClick(letter)}
              disabled={!hasUsers}
              style={getButtonStyle(hasUsers, isActive)}
              title={hasUsers ? `${count.toLocaleString()} users` : 'No users'}
            >
              <span style={styles.letter}>{letter}</span>
              {hasUsers && <span style={styles.count}>{count}</span>}
            </button>
          );
        })}
      </div>
      {activeLetter && (
        <button onClick={() => onLetterClick('')} style={styles.clearButton}>
          Show All Users
        </button>
      )}
    </nav>
  );
};

const styles: Record<string, React.CSSProperties> = {
  nav: {
    position: 'sticky',
    top: 0,
    backgroundColor: '#fff',
    padding: '20px',
    borderBottom: '2px solid #e0e0e0',
    zIndex: 100,
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  title: {
    fontSize: '16px',
    fontWeight: 600,
    marginBottom: '12px',
    color: '#333',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(13, 1fr)',
    gap: '8px',
    marginBottom: '12px',
  },
  button: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '8px 4px',
    border: '2px solid',
    borderRadius: '6px',
    transition: 'all 0.2s',
    minHeight: '56px',
  },
  buttonActive: {},
  letter: {
    fontSize: '18px',
    fontWeight: 700,
  },
  count: {
    fontSize: '10px',
    marginTop: '2px',
    opacity: 0.8,
  },
  clearButton: {
    width: '100%',
    padding: '10px',
    backgroundColor: '#f44336',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 600,
    transition: 'background-color 0.2s',
  },
  loading: {
    textAlign: 'center',
    padding: '20px',
    color: '#666',
  },
};
