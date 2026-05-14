import React, { useEffect } from 'react';

/**
 * Toast notification component.
 * Props:
 *  - toasts: [{ id, message, type: 'success'|'error'|'info'|'warning' }]
 *  - dismiss: (id) => void
 */
const ICONS = {
    success: '✓',
    error: '✕',
    warning: '⚠',
    info: 'ℹ',
};

const COLORS = {
    success: { bg: 'rgba(34,197,94,0.12)', border: 'rgba(34,197,94,0.4)', color: '#4ade80' },
    error: { bg: 'rgba(239,68,68,0.12)', border: 'rgba(239,68,68,0.4)', color: '#f87171' },
    warning: { bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.4)', color: '#fbbf24' },
    info: { bg: 'rgba(99,102,241,0.12)', border: 'rgba(99,102,241,0.4)', color: '#818cf8' },
};

const Toast = ({ toasts, dismiss }) => {
    if (!toasts || toasts.length === 0) return null;

    return (
        <div style={{
            position: 'fixed',
            top: '1.25rem',
            right: '1.25rem',
            zIndex: 9999,
            display: 'flex',
            flexDirection: 'column',
            gap: '0.6rem',
            maxWidth: '360px',
            width: '100%',
        }}>
            {toasts.map(t => {
                const style = COLORS[t.type] || COLORS.info;
                return (
                    <ToastItem key={t.id} toast={t} style={style} dismiss={dismiss} />
                );
            })}
        </div>
    );
};

const ToastItem = ({ toast, style, dismiss }) => {
    useEffect(() => {
        const timer = setTimeout(() => dismiss(toast.id), 4000);
        return () => clearTimeout(timer);
    }, [toast.id, dismiss]);

    return (
        <div
            style={{
                background: style.bg,
                border: `1px solid ${style.border}`,
                borderRadius: '0.5rem',
                padding: '0.85rem 1rem',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.6rem',
                boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                animation: 'slideInRight 0.3s ease',
            }}
        >
            <span style={{ color: style.color, fontWeight: 700, fontSize: '1rem', lineHeight: 1.4 }}>
                {ICONS[toast.type] || ICONS.info}
            </span>
            <p style={{ color: 'var(--text-main)', fontSize: '0.875rem', flex: 1, lineHeight: 1.5, margin: 0 }}>
                {toast.message}
            </p>
            <button
                onClick={() => dismiss(toast.id)}
                style={{ color: 'var(--text-muted)', fontSize: '1rem', lineHeight: 1, flexShrink: 0, padding: '0 0.2rem' }}
            >
                ×
            </button>
        </div>
    );
};

export default Toast;
