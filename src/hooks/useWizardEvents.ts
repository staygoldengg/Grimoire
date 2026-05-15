
import { useEffect } from 'react';
import { listen } from '@tauri-apps/api/event';
import { useToast } from '../components/feedback/ToastProvider';
import { bus } from '../utils/EventBus';

export function useWizardEvents() {
  const { showToast } = useToast();

  useEffect(() => {
    const unlistenProgress = listen('grimoire-progress', (event) => {
      const { stage, current, total, commandId } = event.payload as any;
      showToast({
        type: 'progress',
        message: stage === 'rollback' ? 'Reversing spell...' : 'Casting spell...',
        detail: `Step ${current} of ${total}${commandId ? `: ${commandId}` : ''}`,
        progress: total ? current / total : undefined,
      });
    });
    const unlistenError = listen('grimoire-error', (event) => {
      const { stage, commandId, error } = event.payload as any;
      showToast({
        type: 'error',
        message: stage === 'rollback' ? 'Rollback failed!' : 'Command failed!',
        detail: `${commandId ? `Step: ${commandId}. ` : ''}${error}`,
      });
    });
    // Listen for all event-driven backend events and forward to event bus
    const unlistenEvent = listen('grimoire-event', (event) => {
      const p = event.payload as any;
      // Forward to event bus for live logs and UI
      bus.emit(p.type, p, { ...p, sev: p.sev || 'info' });

      // Show contextual toasts/progress for key events
      switch (p.type) {
        case 'CMD_START':
          showToast({
            type: 'progress',
            message: `Casting: ${p.cmdId}`,
            detail: p.payload && p.payload.total ? `Step ${p.payload.index} of ${p.payload.total}` : undefined,
            progress: p.payload && p.payload.total ? p.payload.index / p.payload.total : undefined,
          });
          break;
        case 'CMD_OK':
          showToast({
            type: 'success',
            message: `✓ ${p.cmdId} succeeded`,
            detail: p.payload && p.payload.stdout ? String(p.payload.stdout).slice(0, 80) : undefined,
          });
          break;
        case 'CMD_FAIL':
          showToast({
            type: 'error',
            message: `✗ ${p.cmdId} failed`,
            detail: p.payload && p.payload.stderr ? String(p.payload.stderr).slice(0, 80) : undefined,
          });
          break;
        case 'CMD_SKIP':
          showToast({
            type: 'info',
            message: `Skipped: ${p.cmdId}`,
            detail: p.payload && p.payload.reason ? String(p.payload.reason) : undefined,
          });
          break;
        case 'RB_REG':
          showToast({
            type: 'info',
            message: `Rollback registered: ${p.cmdId}`,
            detail: p.payload && p.payload.restoreCommand ? `Restore: ${p.payload.restoreCommand}` : undefined,
          });
          break;
        case 'RB_OK':
          showToast({
            type: 'success',
            message: `Rollback ready`,
            detail: p.payload && p.payload.count ? `${p.payload.count} entries` : undefined,
          });
          break;
        case 'RB_FAIL':
          showToast({
            type: 'info',
            message: `Rollback incomplete`,
            detail: p.payload && p.payload.count ? `${p.payload.count} entries` : undefined,
          });
          break;
        default:
          break;
      }
    });
    return () => {
      unlistenProgress.then((fn) => fn());
      unlistenError.then((fn) => fn());
      unlistenEvent.then((fn) => fn());
    };
  }, [showToast]);
}
