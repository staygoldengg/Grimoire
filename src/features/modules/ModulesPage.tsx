import { useMemo, useState } from 'react';
import { TweakPreviewDialog } from './TweakPreviewDialog';
import { BrandedButton } from '../../components/controls/BrandedButton';
import { RiskBadge } from '../../components/controls/RiskBadge';
import { ToggleSwitch } from '../../components/controls/ToggleSwitch';
import type { UseGrimoireApp } from '../../hooks/useGrimoireApp';
import type { CommandCategory } from '../../lib/types';

interface ModulesPageProps {
  app: UseGrimoireApp;
}

const categories: CommandCategory[] = ['power', 'process', 'services', 'network', 'audio', 'cleanup', 'launch', 'diagnostics', 'overlay', 'rollback'];

export function ModulesPage({ app }: ModulesPageProps) {
  const [activeCategory, setActiveCategory] = useState<CommandCategory>('power');
  const [selection, setSelection] = useState<Record<string, boolean>>({});

  const commands = useMemo(
    () => app.bootstrap?.registry.commands
      .filter((command) => command.category === activeCategory)
      .filter((command) => app.bootstrap?.settings.experimentalMode || !command.experimental)
      .slice(0, 18) ?? [],
    [activeCategory, app.bootstrap?.registry.commands, app.bootstrap?.settings.experimentalMode],
  );


  const [previewCommand, setPreviewCommand] = useState<any | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  function toggleCommand(id: string) {
    setSelection((current) => ({ ...current, [id]: !current[id] }));
  }

  function handlePreview(command: any) {
    setPreviewCommand(command);
    setPreviewOpen(true);
  }

  async function handleConfirmPreview() {
    if (previewCommand) {
      await app.runCommands([previewCommand.id]);
    }
    setPreviewOpen(false);
    setPreviewCommand(null);
  }

  function handleCancelPreview() {
    setPreviewOpen(false);
    setPreviewCommand(null);
  }


  async function applySelection() {
    const commandIds = Object.entries(selection).filter(([, enabled]) => enabled).map(([id]) => id);
    if (commandIds.length === 0) {
      return;
    }
    await app.runCommands(commandIds);
  }

  return (
    <div className="page-grid">
      <TweakPreviewDialog open={previewOpen} command={previewCommand} onConfirm={handleConfirmPreview} onCancel={handleCancelPreview} />
      <section className="panel">
        <div className="panel-header compact">
          <div>
            <p className="eyebrow">Module grimoire</p>
            <h2>Command categories</h2>
          </div>
          <div className="tab-row">
            {categories.map((category) => (
              <button key={category} className={`tab-chip ${category === activeCategory ? 'active' : ''}`} onClick={() => setActiveCategory(category)} disabled={app.isBusy}>
                {category}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-header compact">
          <div>
            <p className="eyebrow">{activeCategory}</p>
            <h2>Command set</h2>
          </div>
          <div className="button-row">
            <BrandedButton onClick={applySelection} variant="primary" disabled={app.isBusy}>Cast Selection</BrandedButton>
            <BrandedButton onClick={() => app.rollbackLastSession()} variant="rollback" disabled={app.isBusy}>Rollback Category</BrandedButton>
          </div>
        </div>
        <div className="command-list">
          {commands.map((command) => (
            <article key={command.id} className="command-row">
              <div className="command-main">
                <ToggleSwitch checked={Boolean(selection[command.id])} onChange={() => toggleCommand(command.id)} disabled={app.isBusy} />
                <div>
                  <div className="command-name">{command.name}</div>
                  <div className="command-description">{command.description}</div>
                  <div className="command-meta">{command.tags.join(' · ')}</div>
                </div>
              </div>
              <div className="command-side">
                <RiskBadge risk={command.risk} />
                <span className="micro-pill">{command.requiresAdmin ? 'Admin' : 'User'}</span>
                <span className="micro-pill">{command.reversible ? 'Reversible' : 'Read-only / cleanup'}</span>
                <BrandedButton variant="ghost" onClick={() => handlePreview(command)} style={{marginLeft:8}} disabled={app.isBusy}>Preview</BrandedButton>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
