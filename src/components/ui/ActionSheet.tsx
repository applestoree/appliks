import { useState } from 'react';
import { BottomSheet } from './BottomSheet';

export interface ActionSheetItem {
  id: string;
  label: string;
  destructive?: boolean;
  confirmMessage?: string;
  onSelect: () => void | Promise<void>;
}

interface ActionSheetProps {
  open: boolean;
  title: string;
  description?: string;
  actions: ActionSheetItem[];
  onClose: () => void;
}

export function ActionSheet({ open, title, description, actions, onClose }: ActionSheetProps) {
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const activeConfirmAction = actions.find((a) => a.id === confirmingId);

  function handleClose() {
    setConfirmingId(null);
    onClose();
  }

  async function runAction(action: ActionSheetItem) {
    if (action.confirmMessage && confirmingId !== action.id) {
      setConfirmingId(action.id);
      return;
    }
    setBusyId(action.id);
    try {
      await action.onSelect();
      setConfirmingId(null);
      onClose();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <BottomSheet open={open} title={title} onClose={handleClose}>
      {description && <p className="sheet-desc">{description}</p>}

      {activeConfirmAction ? (
        <div className="action-confirm">
          <p className="confirm-copy">{activeConfirmAction.confirmMessage}</p>
          <div className="action-sheet-list">
            <button
              type="button"
              className="btn btn-danger btn-full"
              disabled={busyId !== null}
              onClick={() => void runAction(activeConfirmAction)}
            >
              {busyId === activeConfirmAction.id ? 'Processing…' : `Confirm ${activeConfirmAction.label}`}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-full"
              disabled={busyId !== null}
              onClick={() => setConfirmingId(null)}
            >
              Keep Current State
            </button>
          </div>
        </div>
      ) : (
        <div className="action-sheet-list">
          {actions.map((action) => (
            <button
              key={action.id}
              type="button"
              className={`btn btn-full ${action.destructive ? 'btn-danger' : 'btn-secondary'}`}
              disabled={busyId !== null}
              onClick={() => void runAction(action)}
            >
              {busyId === action.id ? 'Processing…' : action.label}
            </button>
          ))}
          <button type="button" className="btn btn-ghost btn-full" onClick={handleClose}>
            Cancel
          </button>
        </div>
      )}
    </BottomSheet>
  );
}
