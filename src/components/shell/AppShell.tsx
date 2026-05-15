import type { PropsWithChildren } from 'react';
import type { AppPage } from '../../app/App';
import type { UseGrimoireApp } from '../../hooks/useGrimoireApp';
import { HeaderBar } from './HeaderBar';
import { SidebarNav } from './SidebarNav';

interface AppShellProps extends PropsWithChildren {
  app: UseGrimoireApp;
  page: AppPage;
  onNavigate: (page: AppPage) => void;
}

export function AppShell({ app, page, onNavigate, children }: AppShellProps) {
  return (
    <div className="app-shell">
      <SidebarNav page={page} onNavigate={onNavigate} />
      <div className="main-shell">
        <HeaderBar app={app} page={page} />
        <div className="content-scroll">{children}</div>
      </div>
    </div>
  );
}