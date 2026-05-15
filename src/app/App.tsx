import { useState, useMemo } from 'react';
import { AppShell } from '../components/shell/AppShell';
import { BrandedLoader } from '../components/feedback/BrandedLoader';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { SplashPage } from '../features/dashboard/SplashPage';
import { ModulesPage } from '../features/modules/ModulesPage';
import { ProfilesPage } from '../features/profiles/ProfilesPage';
import { LogsPage } from '../features/logs/LogsPage';
import { SettingsPage } from '../features/settings/SettingsPage';
import { RollbackPage } from '../features/rollback/RollbackPage';
import useGrimoireApp from '../hooks/useGrimoireApp';
import { useWizardEvents } from '../hooks/useWizardEvents';

export type AppPage = 'dashboard' | 'modules' | 'profiles' | 'logs' | 'settings' | 'rollback';

export function App() {
  const [page, setPage] = useState<AppPage>('dashboard');
  const [opened, setOpened] = useState(false);
  const app = useGrimoireApp();
  useWizardEvents();

  const content = useMemo(() => {
    switch (page) {
      case 'modules':
        return <ModulesPage app={app} />;
      case 'profiles':
        return <ProfilesPage app={app} onNavigate={setPage} />;
      case 'logs':
        return <LogsPage app={app} />;
      case 'settings':
        return <SettingsPage app={app} />;
      case 'rollback':
        return <RollbackPage app={app} />;
      default:
        return <DashboardPage app={app} onNavigate={setPage} />;
    }
  }, [app, page]);

  if (app.loading) {
    return <BrandedLoader label="Reading the grimoire" detail="Loading registry, profiles, system state, and session ledger." />;
  }

  if (!opened) {
    return <SplashPage app={app} onOpen={() => setOpened(true)} />;
  }

  return <AppShell app={app} page={page} onNavigate={setPage}>{content}</AppShell>;
}
