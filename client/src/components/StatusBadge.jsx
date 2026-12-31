export default function StatusBadge({ value, type = 'status' }) {
  const normalized = String(value || 'Unknown').toLowerCase().replace(/\s+/g, '-');
  return <span className={`badge badge-${type}-${normalized}`}>{value || 'Unknown'}</span>;
}
