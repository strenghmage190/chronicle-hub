import { useEffect } from 'react';

export default function useEscapeClose(active: boolean | undefined, onClose?: () => void) {
    useEffect(() => {
        if (!active || typeof onClose !== 'function') return;
        const handler = (e: KeyboardEvent) => {
            if (e.key === 'Escape' || e.key === 'Esc') {
                onClose();
            }
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [active, onClose]);
}
