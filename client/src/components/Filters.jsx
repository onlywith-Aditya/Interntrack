import { STATUSES } from '../api/applications';

// Controlled inputs: the parent (Home) owns the values and gets every change.
export default function Filters({ status, search, onStatusChange, onSearchChange }) {
  return (
    <div className="filters">
      <label>
        Search company
        <input
          id="search"
          type="search"
          placeholder="e.g. Google"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </label>
      <label>
        Status
        <select id="status-filter" value={status} onChange={(e) => onStatusChange(e.target.value)}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
