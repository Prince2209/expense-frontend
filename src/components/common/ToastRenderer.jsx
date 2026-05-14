import React from 'react';
import Toast from './Toast';
import { useData } from '../../context/DataContext';

/**
 * Renders the global toast list from DataContext.
 * Place once at the App root level.
 */
const ToastRenderer = () => {
    const { toasts, dismissToast } = useData();
    return <Toast toasts={toasts} dismiss={dismissToast} />;
};

export default ToastRenderer;
