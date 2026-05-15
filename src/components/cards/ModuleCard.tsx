import { BrandedButton } from '../controls/BrandedButton';

interface ModuleCardProps {
  title: string;
  description: string;
  tag: string;
  onOpen: () => void;
}

export function ModuleCard({ title, description, tag, onOpen }: ModuleCardProps) {
  return (
    <section className="module-card">
      <div>
        <p className="eyebrow">{tag}</p>
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
      <BrandedButton onClick={onOpen} variant="secondary">Inspect Module</BrandedButton>
    </section>
  );
}