export default function Badge({ status, label }) {
  const map = {
    Open:         'badge-warning',
    'In Progress':'badge-primary',
    Resolved:     'badge-success',
    Paid:         'badge-success',
    Unpaid:       'badge-danger',
    Completed:    'badge-success',
    Active:       'badge-success',
  };
  const cls = map[status] || 'badge-gray';
  return <span className={cls}>{label || status}</span>;
}
