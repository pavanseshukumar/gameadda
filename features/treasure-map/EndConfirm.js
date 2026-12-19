"use client";

import { ConfirmDialog } from "@/components/ui/Dialog";
import { ACTIONS } from "@/lib/games/treasure-map/engine";

export function EndConfirm({ open, onClose, dispatch }) {
  return (
    <ConfirmDialog
      open={open}
      title="End the game?"
      body="Whoever has the most points right now wins. Remember to fetch the phone if it’s hidden!"
      confirmLabel="End game"
      tone="danger"
      onCancel={onClose}
      onConfirm={() => {
        onClose();
        dispatch({ type: ACTIONS.END_GAME });
      }}
    />
  );
}
