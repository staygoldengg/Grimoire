import React from 'react';
import { BrandedButton } from '../../components/controls/BrandedButton';
import { RiskBadge } from '../../components/controls/RiskBadge';

export interface TweakPreviewDialogProps {
  open: boolean;
  command: any; // CommandDefinition
  onConfirm: () => void;
  onCancel: () => void;
}

export function TweakPreviewDialog({ open, command, onConfirm, onCancel }: TweakPreviewDialogProps) {
  if (!open || !command) return null;
  return (
    <div className="tweak-preview-dialog-overlay">
      <div className="tweak-preview-dialog">
        <h2>Preview Tweak</h2>
        <div className="tweak-details">
          <div><strong>Name:</strong> {command.name}</div>
          <div><strong>Description:</strong> {command.description}</div>
          <div><strong>Risk:</strong> <RiskBadge risk={command.risk} /></div>
          <div><strong>Requires Admin:</strong> {command.requiresAdmin ? 'Yes' : 'No'}</div>
          <div><strong>Reversible:</strong> {command.reversible ? 'Yes' : 'No'}</div>
          <div><strong>PowerShell Command:</strong>
            <pre className="tweak-pwsh">{command.command}</pre>
          </div>
          {command.notes && <div><strong>Notes:</strong> {command.notes}</div>}
        </div>
        <div className="button-row">
          <BrandedButton variant="primary" onClick={onConfirm}>Confirm & Run</BrandedButton>
          <BrandedButton variant="ghost" onClick={onCancel}>Cancel</BrandedButton>
        </div>
      </div>
    </div>
  );
}
