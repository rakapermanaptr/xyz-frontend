import { useMemo } from 'react';
import type { Feedback } from '../shared/ui/use-submit';
import { useApp } from './context';

/** Toasts and the version-conflict dialog, rendered by the existing Toast/ApprovalModal overlays. */
export function useFeedback(): Feedback {
  const { logic } = useApp();
  return useMemo<Feedback>(
    () => ({
      toast: (msg, tone) => logic.toastMsg(msg, tone),
      conflict: (onReload) =>
        logic.setState({
          modal: {
            icon: '↻',
            tone: 'primary',
            title: 'Dokumen sudah diubah orang lain',
            intro: 'Data ini diperbarui oleh pengguna lain setelah Anda membukanya. Perubahan Anda belum disimpan.',
            lines: [{ text: 'Muat ulang untuk melihat versi terbaru' }, { text: 'Lalu ulangi perubahan Anda' }],
            confirmLabel: 'Muat ulang',
            onConfirm: () => {
              logic.closeModal();
              onReload();
            },
          },
        }),
    }),
    [logic],
  );
}
