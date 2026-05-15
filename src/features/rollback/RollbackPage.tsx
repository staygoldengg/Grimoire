
import { useEffect, useState } from 'react';
import { BrandedButton } from '../../components/controls/BrandedButton';
import { LogViewer } from '../../components/feedback/LogViewer';
import { eventLogBus } from '../logs/eventLogBus';
import { listRollbackSessions } from '../../lib/sessions';
import type { UseGrimoireApp } from '../../hooks/useGrimoireApp';
import type { SessionSnapshot } from '../../lib/types';

interface RollbackPageProps {
  app: UseGrimoireApp;
}

export function RollbackPage({ app }: RollbackPageProps) {
  const [sessions, setSessions] = useState<SessionSnapshot[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [liveLogs, setLiveLogs] = useState(() => eventLogBus.getLogs());

  useEffect(() => {
    listRollbackSessions().then(setSessions).catch(() => setSessions([]));
  }, []);

  useEffect(() => {
    const unsub = eventLogBus.subscribe(() => {
      setLiveLogs(eventLogBus.getLogs());
    });
    return () => { unsub(); };
  }, []);


  function handleRestore(sessionId: string) {
    setSelected(sessionId);
    setLoading(true);
    app.rollbackSession(sessionId).finally(() => {
      setLoading(false);
      listRollbackSessions().then(setSessions).catch(() => {});
    });
  }

  return (
    <div className="page-grid">
      <section className="panel">
        <div className="panel-header compact">
          <div>
            <p className="eyebrow">Rollback & Restore</p>
            <h2>Restore a previous session</h2>
          </div>
        </div>
        <div className="rollback-list">
          {sessions.length === 0 && <div>No rollback sessions found.</div>}
          {sessions.map((session) => (
            <div key={session.sessionId} className={`rollback-session${selected === session.sessionId ? ' selected' : ''}`}>
              <div>
                <strong>Session:</strong> {session.sessionId}<br />
                <strong>Created:</strong> {new Date(session.createdAt).toLocaleString()}<br />
                <strong>Commands:</strong> {session.items.length}<br />
                <ul style={{margin:0,paddingLeft:18}}>
                  {session.items.map((item, idx) => (
                    <li key={item.commandId+idx}>
                      <span style={{fontWeight:'bold'}}>{item.commandId}</span>
                      {item.rollbackType && <span style={{marginLeft:8,fontStyle:'italic',color:'#888'}}>({item.rollbackType})</span>}
                      {item.rollbackCommand && <span style={{marginLeft:8,color:'#4a4'}}>[Reversible]</span>}
                    </li>
                  ))}
                </ul>
              </div>
              <BrandedButton variant="rollback" onClick={() => handleRestore(session.sessionId)} disabled={loading}>
                Restore
              </BrandedButton>
            </div>
          ))}
        </div>
      </section>
      <section className="panel">
        <div className="panel-header compact">
          <div>
            <p className="eyebrow">Rollback logs</p>
            <h2>Live rollback feedback</h2>
          </div>
        </div>
        <LogViewer entries={liveLogs} detailed />
      </section>
    </div>
  );
}
