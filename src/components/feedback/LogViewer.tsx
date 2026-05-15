
// Accept both legacy LogEntry and event-driven EventLogEntry
type LogLike = {
  timestamp?: string;
  ts?: number;
  level?: string;
  sev?: string;
  scope?: string;
  type?: string;
  message?: string;
  payload?: Record<string, unknown>;
  sessionId?: string;
  sid?: string;
};


interface LogViewerProps {
  entries: LogLike[];
  detailed?: boolean;
}

export function LogViewer({ entries, detailed }: LogViewerProps) {
  return (
    <div className="log-feed">
      {entries.map((entry, index) => {
        // Support both legacy and event-driven log formats
        const timestamp = entry.timestamp || (entry.ts ? new Date(entry.ts).toLocaleTimeString() : '');
        const level = entry.level || entry.sev || 'info';
        const scope = entry.scope || entry.type || '';
        const message = entry.message || (entry.payload ? JSON.stringify(entry.payload) : '');
        const sessionId = entry.sessionId || entry.sid;
        return (
          <article className="log-entry" key={`${timestamp}-${index}`}> 
            <div className="log-entry-header">
              <strong>{scope}</strong>
              <span className="log-meta">{timestamp}</span>
            </div>
            <div className="log-message">[{level}] {message}</div>
            {detailed && sessionId ? <div className="log-meta">session: {sessionId}</div> : null}
          </article>
        );
      })}
    </div>
  );
}