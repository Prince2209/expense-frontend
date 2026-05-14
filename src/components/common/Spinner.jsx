import React from 'react';

/**
 * Spinner/Loading component for page-level loading states.
 * Props: size ('sm'|'md'|'lg'), label
 */
const Spinner = ({ size = 'md', label = 'Loading data...' }) => {
    const dim = size === 'sm' ? 24 : size === 'lg' ? 64 : 40;
    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '4rem 1rem',
            gap: '1rem',
        }}>
            <svg
                width={dim}
                height={dim}
                viewBox="0 0 50 50"
                style={{ animation: 'spin 0.9s linear infinite' }}
            >
                <circle
                    cx="25" cy="25" r="20"
                    fill="none"
                    stroke="var(--primary)"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray="90 150"
                />
            </svg>
            {label && (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{label}</p>
            )}
        </div>
    );
};

export default Spinner;
