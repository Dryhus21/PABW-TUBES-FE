export default function StatCard({ icon, label, value, color = '#524fa1' }) {
  return (
    <div className="stat-tile">
      <div className="icon-wrap" style={{ background: `${color}22`, color }}>
        <i className={icon}></i>
      </div>
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
      </div>
    </div>
  )
}
