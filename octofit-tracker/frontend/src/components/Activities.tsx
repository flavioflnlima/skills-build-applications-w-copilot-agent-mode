import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Activity = {
  type?: string;
  minutes?: number;
  points?: number;
};

export default function Activities() {
  const [activities, setActivities] = useState<Activity[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getJson<{ activities: Activity[] }>('/api/activities')
      .then((data) => {
        if (active) setActivities(data.activities);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : 'Unable to load activities');
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Activities</h2>
        {error ? <p role="alert">Unable to load activities: {error}</p> : null}
        {activities === null && !error ? <p role="status">Loading activities...</p> : null}
        {activities !== null && activities.length === 0 ? <p>No activities found.</p> : null}
        {activities !== null && activities.length > 0 ? (
          <ul>
            {activities.map((activity, index) => (
              <li key={index}>
                {activity.type ?? 'Activity'}: {activity.minutes ?? 0} minutes, {activity.points ?? 0} points
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
