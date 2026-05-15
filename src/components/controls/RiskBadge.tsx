import type { CommandRisk } from '../../lib/types';

export function RiskBadge({ risk }: { risk: CommandRisk }) {
  return <span className={`risk-badge ${risk}`}>{risk}</span>;
}