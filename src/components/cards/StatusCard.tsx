interface StatusCardProps {
  title: string;
  value: string;
  detail: string;
  tone: 'neutral' | 'active' | 'warning' | 'success';
}

export function StatusCard({ title, value, detail, tone }: StatusCardProps) {
  return (
    <section className={`status-card ${tone}`}>
      <div>
        <div className="status-title">{title}</div>
        <div className="status-value">{value}</div>
        <p className="status-detail">{detail}</p>
      </div>
    </section>
  );
}