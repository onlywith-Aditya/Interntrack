import { useState } from 'react';
import { PLATFORMS, STATUSES, todayISO } from '../api/applications';

const EMPTY = {
  company: '',
  role: '',
  platform: 'Other',
  stipend: '',
  status: 'Applied',
  dateApplied: todayISO(),
  notes: '',
};

// Turn a saved application into form values (dates → YYYY-MM-DD, numbers → strings).
function toFormValues(app) {
  if (!app) return EMPTY;
  return {
    company: app.company,
    role: app.role,
    platform: app.platform,
    stipend: app.stipend ?? '',
    status: app.status,
    dateApplied: app.dateApplied.slice(0, 10),
    notes: app.notes ?? '',
  };
}

// Client-side checks mirror the server rules, so users get instant feedback.
// The server still validates everything: the client can never be trusted alone.
function validate(values) {
  const errors = {};
  if (!values.company.trim()) errors.company = 'Company is required';
  else if (values.company.trim().length > 100) errors.company = 'Max 100 characters';
  if (!values.role.trim()) errors.role = 'Role is required';
  if (!values.dateApplied) errors.dateApplied = 'Date applied is required';
  else if (values.dateApplied > todayISO()) errors.dateApplied = 'Cannot be in the future';
  if (values.stipend !== '' && Number(values.stipend) < 0) errors.stipend = 'Cannot be negative';
  if (values.notes.length > 500) errors.notes = 'Max 500 characters';
  return errors;
}

// Used for both "Add" (no `initial`) and "Edit" (with `initial`).
export default function ApplicationForm({ initial, onSubmit, onCancel }) {
  const [values, setValues] = useState(() => toFormValues(initial));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState('');

  const isEdit = Boolean(initial);

  function handleChange(e) {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault(); // stop the browser from reloading the page
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    setServerError('');
    try {
      await onSubmit({
        ...values,
        company: values.company.trim(),
        role: values.role.trim(),
        stipend: values.stipend === '' ? undefined : Number(values.stipend),
      });
      if (!isEdit) setValues(EMPTY); // clear the form after adding
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="card form" onSubmit={handleSubmit} noValidate>
      <h2>{isEdit ? `Edit ${initial.company}` : 'Add application'}</h2>

      <div className="grid">
        <label>
          Company *
          <input id="company" name="company" value={values.company} onChange={handleChange} maxLength={100} aria-required="true" />
          {errors.company && <small className="err">{errors.company}</small>}
        </label>
        <label>
          Role *
          <input id="role" name="role" value={values.role} onChange={handleChange} aria-required="true" />
          {errors.role && <small className="err">{errors.role}</small>}
        </label>
        <label>
          Platform
          <select id="platform" name="platform" value={values.platform} onChange={handleChange}>
            {PLATFORMS.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
        <label>
          Stipend (₹/month)
          <input id="stipend" name="stipend" type="number" min="0" value={values.stipend} onChange={handleChange} />
          {errors.stipend && <small className="err">{errors.stipend}</small>}
        </label>
        <label>
          Status
          <select id="status" name="status" value={values.status} onChange={handleChange}>
            {STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          Date applied *
          <input
            id="dateApplied"
            name="dateApplied"
            type="date"
            max={todayISO()}
            aria-required="true"
            value={values.dateApplied}
            onChange={handleChange}
          />
          {errors.dateApplied && <small className="err">{errors.dateApplied}</small>}
        </label>
      </div>

      <label>
        Notes ({values.notes.length}/500)
        <textarea id="notes" name="notes" rows="2" value={values.notes} onChange={handleChange} maxLength={500} />
        {errors.notes && <small className="err">{errors.notes}</small>}
      </label>

      {serverError && <p className="alert">{serverError}</p>}

      <div className="actions">
        <button type="submit" className="primary" disabled={saving}>
          {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Add application'}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} disabled={saving}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
