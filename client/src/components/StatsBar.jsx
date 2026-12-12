import { STATUSES } from '../api/applications';

// Shows the total and a count for each status. Clicking a status filters the list.
export default function StatsBar({ stats, activeStatus, onSelect }) {
  if (!stats) return null;

  return (
    <section className="stats" aria-label="Applications by status">
      <button
        type="button"
        className={`stat ${activeStatus === '' ? 'active' : ''}`}
        onClick={() => onSelect('')}
      >
        <strong>{stats.total}</strong>
        <span>Total</span>
      </button>
      {STATUSES.map((status) => (
        <button
          key={status}
          type="button"
          className={`stat ${activeStatus === status ? 'active' : ''}`}
          onClick={() => onSelect(status)}
        >
          <strong>{stats.byStatus[status] ?? 0}</strong>
          <span>{status}</span>
        </button>
      ))}
    </section>
  );
}
