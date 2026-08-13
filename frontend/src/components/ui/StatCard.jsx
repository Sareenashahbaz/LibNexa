import "./StatCard.css";

function StatCard({ label, value, icon, tone = "blue", detail }) {
  return (
    <article className={`stat-card stat-card--${tone}`}>
      <div className="stat-card__icon" aria-hidden="true">{icon}</div>
      <div className="stat-card__content">
        <p className="stat-card__label">{label}</p>
        <strong className="stat-card__value">{value}</strong>
        {detail && <span className="stat-card__detail">{detail}</span>}
      </div>
    </article>
  );
}

export default StatCard;
