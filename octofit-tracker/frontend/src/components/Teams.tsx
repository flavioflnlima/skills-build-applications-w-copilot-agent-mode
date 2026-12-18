import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Team = {
  name?: string;
  members?: unknown[];
};

export default function Teams() {
  const [teams, setTeams] = useState<Team[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getJson<{ teams: Team[] }>('/api/teams')
      .then((data) => {
        if (active) setTeams(data.teams);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : 'Unable to load teams');
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Teams</h2>
        {error ? <p role="alert">Unable to load teams: {error}</p> : null}
        {teams === null && !error ? <p role="status">Loading teams...</p> : null}
        {teams !== null && teams.length === 0 ? <p>No teams found.</p> : null}
        {teams !== null && teams.length > 0 ? (
          <ul>
            {teams.map((team, index) => (
              <li key={index}>
                {team.name ?? 'Team'} ({team.members?.length ?? 0} members)
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
