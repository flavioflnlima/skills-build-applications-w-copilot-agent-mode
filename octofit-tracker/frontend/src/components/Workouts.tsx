import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Suggestion = {
  title?: string;
  reason?: string;
};

export default function Workouts() {
  const [suggestions, setSuggestions] = useState<Suggestion[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getJson<{ suggestions: Suggestion[] }>('/api/workouts/suggestions/mona%40example.com')
      .then((data) => {
        if (active) setSuggestions(data.suggestions);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : 'Unable to load workout suggestions');
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Workout suggestions</h2>
        {error ? <p role="alert">Unable to load workout suggestions: {error}</p> : null}
        {suggestions === null && !error ? <p role="status">Loading workout suggestions...</p> : null}
        {suggestions !== null && suggestions.length === 0 ? <p>No workout suggestions found.</p> : null}
        {suggestions !== null && suggestions.length > 0 ? (
          <ul>
            {suggestions.map((suggestion, index) => (
              <li key={index}>
                {suggestion.title ?? 'Workout'}{suggestion.reason ? `: ${suggestion.reason}` : ''}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
