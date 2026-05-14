import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import Card from '../components/common/Card';
import Spinner from '../components/common/Spinner';
import { ArrowUp, ArrowDown, DollarSign, Wallet, Activity, Briefcase, AlertCircle } from 'lucide-react';

const CHART_COLORS = ['#6366f1', '#f43f5e', '#f59e0b', '#22c55e', '#3b82f6', '#ec4899', '#14b8a6'];

const Dashboard = () => {
    const { user } = useAuth();
    const { data, loading, error } = useData();
    const navigate = useNavigate();
    const [showDropdown, setShowDropdown] = useState(false);

    // ── Aggregates (real data from API) ──────────────────────────────────────
    const totalExpense = data.expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const totalIncome = data.incomes.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const balance = totalIncome - totalExpense;
    const activeProjects = data.projects.filter(p => p.status === 'Active').length;

    // ── Expense breakdown by category (real data) ─────────────────────────
    const expenseByCategory = data.expenses.reduce((acc, item) => {
        const cat = item.category || 'Uncategorized';
        acc[cat] = (acc[cat] || 0) + Number(item.amount || 0);
        return acc;
    }, {});
    const categoryEntries = Object.entries(expenseByCategory)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 7);

    const spentPercent = totalIncome > 0
        ? Math.min(100, Math.round((totalExpense / totalIncome) * 100))
        : (totalExpense > 0 ? 100 : 0);

    // ── Recent Transactions (real data) ──────────────────────────────────
    const recentTransactions = [
        ...data.expenses.map(e => ({ ...e, type: 'expense' })),
        ...data.incomes.map(i => ({ ...i, type: 'income' }))
    ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 8);

    // ── Donut chart SVG (CSS conic-gradient approach) ─────────────────────
    const DonutChart = () => {
        if (categoryEntries.length === 0) {
            return (
                <div className="donut">
                    <div className="donut-center">
                        <strong style={{ fontSize: '1.5rem', color: 'var(--text-main)' }}>0%</strong>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Spent</span>
                    </div>
                </div>
            );
        }

        let cumulative = 0;
        const stops = categoryEntries.map(([, amount], i) => {
            const pct = totalExpense > 0 ? (amount / totalExpense) * 100 : 0;
            const start = cumulative;
            cumulative += pct;
            return `${CHART_COLORS[i % CHART_COLORS.length]} ${start.toFixed(1)}% ${cumulative.toFixed(1)}%`;
        });
        const gradient = `conic-gradient(${stops.join(', ')})`;

        return (
            <div className="donut" style={{ background: gradient, borderRadius: '50%', position: 'relative' }}>
                <div className="donut-center">
                    <strong style={{ fontSize: '1.5rem', color: 'var(--text-main)' }}>{spentPercent}%</strong>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Spent</span>
                </div>
            </div>
        );
    };

    // ── Stat Card ─────────────────────────────────────────────────────────
    const StatCard = ({ title, value, icon: Icon, gradientClass, trend, isCount }) => (
        <div className={`stat-card ${gradientClass}`}>
            <div className="stat-card-content">
                <div className="stat-value">
                    <p className="text-sm opacity-80">{title}</p>
                    <h3>{isCount ? value : `₹${Number(value).toLocaleString('en-IN')}`}</h3>
                </div>
                <div className="stat-icon">
                    <Icon size={24} color="white" />
                </div>
            </div>
            <div className="stat-trend">
                {trend && (
                    <span>
                        {trend === 'up' ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                    </span>
                )}
                <small>live from database</small>
            </div>
            <div className="stat-glow"></div>
        </div>
    );

    return (
        <div className="dashboard-container">
            {/* Professional Print Header */}
            <div className="print-only-header">
                <h1 style={{ fontSize: '2rem', fontWeight: 'bold' }}>EXPENDO - FINANCIAL STATUS SUMMARY</h1>
                <p>Dashboard Snapshot: {new Date().toLocaleDateString()}</p>
                <div style={{ margin: '1rem 0', height: '1px', background: '#000' }}></div>
            </div>

            {/* Header */}
            <div className="dashboard-header">
                <div className="dashboard-title">
                    <h1>Dashboard</h1>
                    <p className="text-muted">
                        Welcome back, <strong>{user?.UserName || user?.name || 'User'}</strong> 👋
                        {user?.role === 'admin'
                            ? <span className="badge badge-info ml-2" style={{ fontSize: '0.7rem', marginLeft: '8px' }}>🔑 All Users Data</span>
                            : <span className="badge badge-neutral ml-2" style={{ fontSize: '0.7rem', marginLeft: '8px' }}>👤 Your Personal Data</span>
                        }
                    </p>
                </div>
                <div className="dashboard-actions" style={{ position: 'relative' }}>
                    <button className="btn btn-outline" onClick={() => window.print()}>Export Report</button>
                    <button
                        className="btn btn-primary"
                        onClick={() => setShowDropdown(!showDropdown)}
                    >
                        + Add New
                    </button>

                    {showDropdown && (
                        <div style={{
                            position: 'absolute',
                            top: '100%',
                            right: 0,
                            marginTop: '0.5rem',
                            background: 'var(--bg-surface)',
                            border: '1px solid var(--border-color)',
                            borderRadius: 'var(--radius-md)',
                            boxShadow: 'var(--shadow-lg)',
                            zIndex: 50,
                            minWidth: '160px',
                            display: 'flex',
                            flexDirection: 'column',
                            overflow: 'hidden'
                        }}>
                            <button
                                onClick={() => { setShowDropdown(false); navigate('/expenses'); }}
                                style={{ padding: '0.75rem 1rem', textAlign: 'left', borderBottom: '1px solid var(--border-color)', color: 'var(--text-main)' }}
                            >
                                Add Expense
                            </button>
                            <button
                                onClick={() => { setShowDropdown(false); navigate('/incomes'); }}
                                style={{ padding: '0.75rem 1rem', textAlign: 'left', borderBottom: '1px solid var(--border-color)', color: 'var(--text-main)' }}
                            >
                                Add Income
                            </button>
                            <button
                                onClick={() => { setShowDropdown(false); navigate('/projects'); }}
                                style={{ padding: '0.75rem 1rem', textAlign: 'left', borderBottom: '1px solid var(--border-color)', color: 'var(--text-main)' }}
                            >
                                Add Project
                            </button>
                            <button
                                onClick={() => { setShowDropdown(false); navigate('/categories'); }}
                                style={{ padding: '0.75rem 1rem', textAlign: 'left', color: 'var(--text-main)' }}
                            >
                                Manage Categories
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Error Banner */}
            {error && (
                <div className="error-banner" style={{ marginBottom: '1.5rem' }}>
                    <AlertCircle size={18} />
                    <span>{error} — Please ensure the backend server is running on port 5000.</span>
                </div>
            )}

            {/* Loading State */}
            {loading ? (
                <Spinner size="lg" label="Loading your financial data…" />
            ) : (
                <>
                    {/* Stats Grid */}
                    <div className="stats-grid mb-10">
                        <StatCard
                            title="Total Income"
                            value={totalIncome}
                            icon={DollarSign}
                            gradientClass="gradient-emerald"
                            trend={totalIncome > 0 ? 'up' : null}
                        />
                        <StatCard
                            title="Total Expense"
                            value={totalExpense}
                            icon={Wallet}
                            gradientClass="gradient-rose"
                            trend={totalExpense > 0 ? 'down' : null}
                        />
                        <StatCard
                            title="Net Balance"
                            value={Math.abs(balance)}
                            icon={Activity}
                            gradientClass="gradient-indigo"
                            trend={balance >= 0 ? 'up' : 'down'}
                        />
                        <StatCard
                            title="Active Projects"
                            value={activeProjects}
                            icon={Briefcase}
                            gradientClass="gradient-amber"
                            isCount={true}
                            trend={activeProjects > 0 ? 'up' : null}
                        />
                    </div>

                    <div className="dashboard-content mb-12">
                        {/* Income vs Expense Bar Chart */}
                        <Card title="Income vs Expense Overview">
                            {totalIncome === 0 && totalExpense === 0 ? (
                                <div className="chart-placeholder">
                                    <div>
                                        <Activity size={48} style={{ margin: '0 auto', opacity: 0.3 }} />
                                        <p style={{ marginTop: '1rem', color: 'var(--text-muted)' }}>
                                            No data yet — add income or expenses to see your overview
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div style={{ padding: '1rem 0' }}>
                                    {/* Income Bar */}
                                    <div style={{ marginBottom: '1.25rem' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                                            <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Total Income</span>
                                            <strong style={{ color: 'var(--success)' }}>₹{totalIncome.toLocaleString('en-IN')}</strong>
                                        </div>
                                        <div style={{ height: '10px', background: 'var(--bg-body)', borderRadius: '9999px', overflow: 'hidden' }}>
                                            <div style={{
                                                height: '100%',
                                                width: `${Math.max(totalIncome, totalExpense) > 0 ? (totalIncome / Math.max(totalIncome, totalExpense)) * 100 : 0}%`,
                                                background: 'var(--success)',
                                                borderRadius: '9999px',
                                                transition: 'width 0.6s ease'
                                            }} />
                                        </div>
                                    </div>

                                    {/* Expense Bar */}
                                    <div style={{ marginBottom: '1.25rem' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                                            <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Total Expense</span>
                                            <strong style={{ color: 'var(--danger)' }}>₹{totalExpense.toLocaleString('en-IN')}</strong>
                                        </div>
                                        <div style={{ height: '10px', background: 'var(--bg-body)', borderRadius: '9999px', overflow: 'hidden' }}>
                                            <div style={{
                                                height: '100%',
                                                width: `${Math.max(totalIncome, totalExpense) > 0 ? (totalExpense / Math.max(totalIncome, totalExpense)) * 100 : 0}%`,
                                                background: 'var(--danger)',
                                                borderRadius: '9999px',
                                                transition: 'width 0.6s ease'
                                            }} />
                                        </div>
                                    </div>

                                    {/* Balance */}
                                    <div style={{
                                        display: 'flex', justifyContent: 'space-between',
                                        padding: '0.75rem 1rem',
                                        background: balance >= 0 ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
                                        borderRadius: 'var(--radius-md)',
                                        border: `1px solid ${balance >= 0 ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)'}`
                                    }}>
                                        <span style={{ fontWeight: 600 }}>Net Balance</span>
                                        <strong style={{ color: balance >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                                            {balance >= 0 ? '+' : '-'}₹{Math.abs(balance).toLocaleString('en-IN')}
                                        </strong>
                                    </div>
                                </div>
                            )}
                        </Card>

                        {/* Expenses by Category */}
                        <Card title="Expenses by Category">
                            <div className="category-chart">
                                <DonutChart />
                            </div>
                            <div className="category-legend">
                                {categoryEntries.length === 0 ? (
                                    <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', textAlign: 'center', padding: '1rem 0' }}>
                                        No expense data yet
                                    </p>
                                ) : (
                                    categoryEntries.map(([cat, amount], i) => (
                                        <div key={cat} className="legend-item">
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                <span style={{
                                                    width: 12, height: 12, borderRadius: '50%',
                                                    background: CHART_COLORS[i % CHART_COLORS.length],
                                                    flexShrink: 0
                                                }} />
                                                {cat}
                                            </span>
                                            <strong>₹{Number(amount).toLocaleString('en-IN')}</strong>
                                        </div>
                                    ))
                                )}
                            </div>
                        </Card>
                    </div>

                    {/* Recent Transactions */}
                    <h2 className="mb-6 px-2" style={{ fontSize: '1.5rem', fontWeight: 800 }}>Recent Transactions</h2>
                    <Card>
                        <div className="table-responsive">
                            <table className="table trans-table">
                                <thead>
                                    <tr>
                                        <th>Transaction</th>
                                        <th>Date</th>
                                        <th>Project</th>
                                        <th>Amount</th>
                                        <th>Type</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentTransactions.length === 0 ? (
                                        <tr>
                                            <td colSpan="5" style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
                                                No transactions yet — your records will appear here
                                            </td>
                                        </tr>
                                    ) : (
                                        recentTransactions.map(item => (
                                            <tr key={`${item.type}-${item.id}`}>
                                                <td>
                                                    <div className="flex items-center gap-2">
                                                        <div className={`trans-icon ${item.type === 'income' ? 'trans-income' : 'trans-expense'}`}>
                                                            {item.type === 'income' ? <ArrowUp size={18} /> : <ArrowDown size={18} />}
                                                        </div>
                                                        <div>
                                                            <p style={{ fontWeight: 600 }}>{item.category || '—'}</p>
                                                            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.subcategory || '—'}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>{item.date || '—'}</td>
                                                <td>
                                                    {item.project
                                                        ? <span className="badge badge-neutral">{item.project}</span>
                                                        : <span style={{ color: 'var(--text-muted)' }}>—</span>
                                                    }
                                                </td>
                                                <td style={{ fontWeight: 'bold', color: item.type === 'income' ? 'var(--success)' : 'var(--danger)' }}>
                                                    {item.type === 'income' ? '+' : '-'}₹{Number(item.amount || 0).toLocaleString('en-IN')}
                                                </td>
                                                <td>
                                                    <span className={`badge ${item.type === 'income' ? 'badge-success' : 'badge-danger'}`}>
                                                        {item.type === 'income' ? 'Income' : 'Expense'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                </>
            )}
            <div className="mb-20"></div>
        </div>
    );
};

export default Dashboard;
