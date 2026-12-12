import { useCallback, useEffect, useState } from 'react';
import {
  getApplications,
  getStats,
  createApplication,
  updateApplication,
  deleteApplication,
} from '../api/applications';
import ApplicationForm from '../components/ApplicationForm';
import ApplicationList from '../components/ApplicationList';
import Filters from '../components/Filters';
import StatsBar from '../components/StatsBar';

export default function Home() {
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(null);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState(''); // search text after a short pause
  const [editing, setEditing] = useState(null); // the application being edited, or null
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Debounce: wait 300 ms after the user stops typing before searching,
  // instead of calling the API on every keystroke.
  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Load the list and the stats together. useCallback keeps the same function
  // between renders unless the filters change.
  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [list, counts] = await Promise.all([getApplications({ status, q: query }), getStats()]);
      setApplications(list);
      setStats(counts);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [status, query]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleCreate(data) {
    await createApplication(data); // errors bubble up to the form, which shows them
    await load();
  }

  async function handleUpdate(data) {
    await updateApplication(editing._id, data);
    setEditing(null);
    await load();
  }

  async function handleDelete(app) {
    if (!window.confirm(`Delete your application to ${app.company}? This cannot be undone.`)) return;
    try {
      await deleteApplication(app._id);
      if (editing?._id === app._id) setEditing(null);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  const filtersActive = status || query;

  return (
    <>
      <StatsBar stats={stats} activeStatus={status} onSelect={setStatus} />

      <div className="layout">
        <aside>
          {editing ? (
            // key forces a fresh form when switching between applications
            <ApplicationForm
              key={editing._id}
              initial={editing}
              onSubmit={handleUpdate}
              onCancel={() => setEditing(null)}
            />
          ) : (
            <ApplicationForm onSubmit={handleCreate} />
          )}
        </aside>

        <section>
          <Filters status={status} search={search} onStatusChange={setStatus} onSearchChange={setSearch} />

          {error && (
            <p className="alert">
              {error}{' '}
              <button type="button" onClick={load}>
                Retry
              </button>
            </p>
          )}

          {loading ? (
            <p className="empty">Loading applications…</p>
          ) : (
            !error && (
              <ApplicationList
                applications={applications}
                onEdit={setEditing}
                onDelete={handleDelete}
                emptyText={
                  filtersActive
                    ? 'No applications match these filters.'
                    : 'No applications yet. Add your first one with the form.'
                }
              />
            )
          )}
        </section>
      </div>
    </>
  );
}
