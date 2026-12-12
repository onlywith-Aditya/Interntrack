import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getDueToday, formatDate, todayISO } from '../api/applications';
import ApplicationList from '../components/ApplicationList';

export default function DueToday() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    // `ignore` stops a late response from updating state after the user left the page
    let ignore = false;
    getDueToday()
      .then((data) => !ignore && setApplications(data))
      .catch((err) => !ignore && setError(err.message))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <section className="due">
      <h2>Follow-ups due today · {formatDate(todayISO())}</h2>
      <p className="muted">
        Open applications (not Offer or Rejected) whose 3-day or 7-day follow-up falls on today.
      </p>

      {error && <p className="alert">{error}</p>}
      {loading ? (
        <p className="empty">Loading…</p>
      ) : (
        !error && (
          <ApplicationList
            applications={applications}
            emptyText="Nothing to follow up today. 🎉"
          />
        )
      )}

      <p>
        <Link to="/">← Back to all applications</Link>
      </p>
    </section>
  );
}
