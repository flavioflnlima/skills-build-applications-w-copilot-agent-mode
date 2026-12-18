import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type LeaderboardEntry = {
  teamName?: string;
  totalPoints?: number;
  rank?: number;
};

export default function Leaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getJson<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard')
      .then((data) => {
        if (active) setEntries(data.leaderboard);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : 'Unable to load leaderboard');
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Leaderboard</h2>
        {error ? <p role="alert">Unable to load leaderboard: {error}</p> : null}
        {entries === null && !error ? <p role="status">Loading leaderboard...</p> : null}
        {entries !== null && entries.length === 0 ? <p>No leaderboard scores found.</p> : null}
        {entries !== null && entries.length > 0 ? (
          <ol>
            {entries.map((entry, index) => (
              <li key={index}>
                {entry.teamName ?? 'Team'}: {entry.totalPoints ?? 0} points
              </li>
            ))}
          </ol>
        ) : null}
      </div>
    </section>
  );
}
