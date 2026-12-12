import { formatDate } from '../api/applications';

// Turns "Online Assessment" into "online-assessment" for a CSS class.
const statusClass = (status) => `badge ${status.toLowerCase().replace(/\s+/g, '-')}`;

// Shows applications as cards. onEdit/onDelete are optional, so the
// Due Today page can reuse this list in read-only mode.
export default function ApplicationList({ applications, onEdit, onDelete, emptyText }) {
  if (applications.length === 0) {
    return <p className="empty">{emptyText}</p>;
  }

  return (
    <ul className="list">
      {applications.map((app) => (
        <li key={app._id} className="card item">
          <div className="item-head">
            <div>
              <h3>{app.company}</h3>
              <p className="muted">
                {app.role} · {app.platform}
                {app.stipend != null && ` · ₹${app.stipend.toLocaleString('en-IN')}/month`}
              </p>
            </div>
            <span className={statusClass(app.status)}>{app.status}</span>
          </div>

          <dl className="dates">
            <div>
              <dt>Applied</dt>
              <dd>{formatDate(app.dateApplied)}</dd>
            </div>
            <div>
              <dt>Follow-up 1</dt>
              <dd>{formatDate(app.followUp1)}</dd>
            </div>
            <div>
              <dt>Follow-up 2</dt>
              <dd>{formatDate(app.followUp2)}</dd>
            </div>
          </dl>

          {app.notes && <p className="notes">{app.notes}</p>}

          {(onEdit || onDelete) && (
            <div className="actions">
              {onEdit && (
                <button type="button" onClick={() => onEdit(app)}>
                  Edit
                </button>
              )}
              {onDelete && (
                <button type="button" className="danger" onClick={() => onDelete(app)}>
                  Delete
                </button>
              )}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
