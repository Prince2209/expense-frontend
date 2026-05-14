import React from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import Card from '../components/common/Card';
import Spinner from '../components/common/Spinner';
import { TrendingUp, TrendingDown, BarChart2, PieChart, AlertCircle } from 'lucide-react';

const CHART_COLORS = ['#6366f1', '#f43f5e', '#f59e0b', '#22c55e', '#3b82f6', '#ec4899', '#14b8a6'];

const Reports = () => {
    const { user } = useAuth();
    const { data, loading, error } = useData();

    React.useEffect(() => {
        document.title = "Expendo Financial Intelligence";
    }, []);

    const totalExpense = data.expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
    const totalIncome = data.incomes.reduce((sum, i) => sum + Number(i.amount || 0), 0);
    const balance = totalIncome - totalExpense;

    // Expense by category
    const expByCategory = data.expenses.reduce((acc, e) => {
        const c = e.category || 'Uncategorized';
        acc[c] = (acc[c] || 0) + Number(e.amount || 0);
        return acc;
    }, {});
    const catEntries = Object.entries(expByCategory).sort((a, b) => b[1] - a[1]);

    // Income by category
    const incByCategory = data.incomes.reduce((acc, i) => {
        const c = i.category || 'Uncategorized';
        acc[c] = (acc[c] || 0) + Number(i.amount || 0);
        return acc;
    }, {});
    const incEntries = Object.entries(incByCategory).sort((a, b) => b[1] - a[1]);

    // Expense by project
    const expByProject = data.expenses.reduce((acc, e) => {
        const p = e.project || 'Unassigned';
        acc[p] = (acc[p] || 0) + Number(e.amount || 0);
        return acc;
    }, {});
    const projEntries = Object.entries(expByProject).sort((a, b) => b[1] - a[1]);

    const maxCat = catEntries[0]?.[1] || 1;
    const maxInc = incEntries[0]?.[1] || 1;

    return (
        <div className="dashboard-container">
            {/* Professional Print Header */}
            <div className="print-only-header" style={{ textAlign: 'center' }}>
                <h1 style={{ fontSize: '2.5rem', fontWeight: '900', color: '#000', marginBottom: '0.5rem' }}>EXPENDO - FINANCIAL ANALYTICS REPORT</h1>
                <p style={{ color: '#666' }}>Generated on: {new Date().toLocaleDateString()} | Confidential Document</p>
                <p style={{ fontSize: '0.8rem', color: '#999' }}>Secure Capital Tracking System &copy; {new Date().getFullYear()}</p>
                <div style={{ marginTop: '1rem', height: '2px', background: '#000' }}></div>
            </div>

            <header className="dashboard-header mb-8">
                <div className="dashboard-title">
                    <h1>Financial Analytics</h1>
                    <p className="text-muted">
                        {user?.role === 'admin'
                            ? 'Organization-wide capital flow insights across all users.'
                            : 'Deep insights into your personal capital flow and resource allocation.'}
                    </p>
                </div>
                <div className="dashboard-actions">
                    <button className="btn btn-primary glow-pulse" onClick={() => window.print()}>
                        <BarChart2 size={18} /> Generate PDF Report
                    </button>
                </div>
            </header>

            {error && (
                <div className="error-banner glow-pulse mb-6">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                </div>
            )}

            {loading ? (
                <div className="py-20 text-center"><Spinner size="lg" label="Decrypting Financial Records…" /></div>
            ) : (<>
                {/* Summary Intelligence */}
                <div className="stats-grid mb-10">
                    <div className="stat-card">
                        <div className="stat-card-content">
                            <div className="stat-value">
                                <p className="text-xs opacity-70">Accumulated Revenue</p>
                                <h3 className="text-success" style={{ fontSize: '2.2rem' }}>₹{totalIncome.toLocaleString('en-IN')}</h3>
                                <div className="text-xs mt-1 text-success opacity-80 flex items-center gap-1">
                                    <TrendingUp size={12} /> Positive Capital
                                </div>
                            </div>
                            <div className="stat-icon" style={{ background: 'rgba(34, 197, 94, 0.1)', color: '#22c55e' }}>
                                <TrendingUp size={24} />
                            </div>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-card-content">
                            <div className="stat-value">
                                <p className="text-xs opacity-70">Total Expenditures</p>
                                <h3 className="text-danger" style={{ fontSize: '2.2rem' }}>₹{totalExpense.toLocaleString('en-IN')}</h3>
                                <div className="text-xs mt-1 text-danger opacity-80 flex items-center gap-1">
                                    <TrendingDown size={12} /> Outward Stream
                                </div>
                            </div>
                            <div className="stat-icon" style={{ background: 'rgba(244, 63, 94, 0.1)', color: '#f43f5e' }}>
                                <TrendingDown size={24} />
                            </div>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-card-content">
                            <div className="stat-value">
                                <p className="text-xs opacity-70">Net Ecosystem Variance</p>
                                <h3 style={{ fontSize: '2.2rem', color: balance >= 0 ? '#10b981' : '#f43f5e' }}>
                                    {balance >= 0 ? '+' : '-'}₹{Math.abs(balance).toLocaleString('en-IN')}
                                </h3>
                                <div className={`text-xs mt-1 opacity-80 flex items-center gap-1 ${balance >= 0 ? 'text-success' : 'text-danger'}`}>
                                    <BarChart2 size={12} /> Internal Equilibrium
                                </div>
                            </div>
                            <div className="stat-icon" style={{ background: 'rgba(99, 102, 241, 0.1)', color: '#6366f1' }}>
                                <PieChart size={24} />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="content-grid mb-10">
                    <Card title="Expense Distribution (by Segment)">
                        {catEntries.length === 0 ? (
                            <div className="py-10 text-center text-muted italic">No expenditure streams detected.</div>
                        ) : (
                            <div className="space-y-6 pt-4">
                                {catEntries.map(([cat, amount], i) => (
                                    <div key={cat} className="animate-slide-up" style={{ animationDelay: `${i * 100}ms` }}>
                                        <div className="flex justify-between items-center mb-2">
                                            <div className="flex items-center gap-3">
                                                <div style={{ width: 12, height: 12, borderRadius: 4, background: CHART_COLORS[i % CHART_COLORS.length] }} />
                                                <span className="text-sm font-semibold text-white opacity-90">{cat}</span>
                                            </div>
                                            <span className="text-sm font-bold text-danger">₹{amount.toLocaleString('en-IN')}</span>
                                        </div>
                                        <div className="h-2 bg-white bg-opacity-5 rounded-full overflow-hidden">
                                            <div
                                                className="h-full transition-all duration-1000 ease-out"
                                                style={{
                                                    width: `${(amount / maxCat) * 100}%`,
                                                    background: `linear-gradient(90deg, ${CHART_COLORS[i % CHART_COLORS.length]}, rgba(255,255,255,0.2))`
                                                }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </Card>

                    <Card title="Revenue Distribution (by Stream)">
                        {incEntries.length === 0 ? (
                            <div className="py-10 text-center text-muted italic">No revenue streams detected.</div>
                        ) : (
                            <div className="space-y-6 pt-4">
                                {incEntries.map(([cat, amount], i) => (
                                    <div key={cat} className="animate-slide-up" style={{ animationDelay: `${i * 100}ms` }}>
                                        <div className="flex justify-between items-center mb-2">
                                            <div className="flex items-center gap-3">
                                                <div style={{ width: 12, height: 12, borderRadius: 4, background: CHART_COLORS[(i + 3) % CHART_COLORS.length] }} />
                                                <span className="text-sm font-semibold text-white opacity-90">{cat}</span>
                                            </div>
                                            <span className="text-sm font-bold text-success">₹{amount.toLocaleString('en-IN')}</span>
                                        </div>
                                        <div className="h-2 bg-white bg-opacity-5 rounded-full overflow-hidden">
                                            <div
                                                className="h-full transition-all duration-1000 ease-out"
                                                style={{
                                                    width: `${(amount / maxInc) * 100}%`,
                                                    background: `linear-gradient(90deg, ${CHART_COLORS[(i + 3) % CHART_COLORS.length]}, rgba(255,255,255,0.2))`
                                                }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </Card>
                </div>

                {/* Project Analytics */}
                <Card title="Macro Initiative Impact" className="mb-10">
                    {projEntries.length === 0 ? (
                        <div className="py-10 text-center text-muted italic">No initiatives currently mapped.</div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pt-4">
                            {projEntries.map(([proj, amount], i) => {
                                const pct = totalExpense > 0 ? Math.round((amount / totalExpense) * 100) : 0;
                                return (
                                    <div key={proj} className="premium-card p-6 border-t-4" style={{ borderColor: CHART_COLORS[i % CHART_COLORS.length] }}>
                                        <h4 className="text-white font-bold mb-2">{proj}</h4>
                                        <div className="text-2xl font-black text-danger mb-4">₹{amount.toLocaleString('en-IN')}</div>
                                        <div className="flex justify-between items-center text-xs text-muted mb-2">
                                            <span>Global Load</span>
                                            <span className="font-bold text-white">{pct}%</span>
                                        </div>
                                        <div className="h-1.5 bg-white bg-opacity-5 rounded-full overflow-hidden">
                                            <div className="h-full" style={{ width: `${pct}%`, background: CHART_COLORS[i % CHART_COLORS.length] }} />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </Card>

                {/* Granular Historical Data */}
                <Card title="Synchronized Transaction Registry">
                    <div className="table-responsive">
                        <table className="table trans-table">
                            <thead>
                                <tr>
                                    <th>Signal Type</th>
                                    <th>Timestamp</th>
                                    <th>Primary Segment</th>
                                    <th>Granular Layer</th>
                                    <th>Initiative</th>
                                    <th>Magnitude</th>
                                    {user?.role === 'admin' && <th>Custodian</th>}
                                    <th>Contextual Detail</th>
                                </tr>
                            </thead>
                            <tbody>
                                {[
                                    ...data.expenses.map(e => ({ ...e, type: 'expense' })),
                                    ...data.incomes.map(i => ({ ...i, type: 'income' }))
                                ].sort((a, b) => new Date(b.date) - new Date(a.date)).map((item, idx) => (
                                    <tr key={`${item.type}-${item.id}`} className="animate-fade-in" style={{ animationDelay: `${idx * 50}ms` }}>
                                        <td className="font-bold">
                                            <span className={`badge ${item.type === 'income' ? 'badge-success' : 'badge-danger'}`}>
                                                {item.type === 'income' ? 'INFLOW' : 'OUTFLOW'}
                                            </span>
                                        </td>
                                        <td className="text-sm opacity-70">{item.date || '—'}</td>
                                        <td><strong className="text-white">{item.category || 'Unsegmented'}</strong></td>
                                        <td className="text-xs text-muted">{item.subcategory || 'Direct'}</td>
                                        <td>
                                            {item.project ? (
                                                <span className="badge badge-neutral" style={{ fontSize: '0.65rem' }}>{item.project}</span>
                                            ) : <span className="opacity-20">—</span>}
                                        </td>
                                        <td>
                                            <strong style={{ fontSize: '1rem', color: item.type === 'income' ? 'var(--success)' : 'var(--danger)' }}>
                                                {item.type === 'income' ? '+' : '-'}₹{Number(item.amount || 0).toLocaleString('en-IN')}
                                            </strong>
                                        </td>
                                        {user?.role === 'admin' && (
                                            <td>
                                                <div className="flex items-center gap-2">
                                                    <div className="user-avatar" style={{ width: '24px', height: '24px', fontSize: '0.7rem' }}>
                                                        {data.people.find(p => p.id === item.UserID)?.name?.charAt(0) || 'U'}
                                                    </div>
                                                    <span className="text-xs fw-bold">
                                                        {data.people.find(p => p.id === item.UserID)?.name || 'Unknown'}
                                                    </span>
                                                </div>
                                            </td>
                                        )}
                                        <td className="text-xs italic text-muted max-w-xs truncate">{item.remarks || 'No additional data'}</td>
                                    </tr>
                                ))}
                                {data.expenses.length === 0 && data.incomes.length === 0 && (
                                    <tr>
                                        <td colSpan={user?.role === 'admin' ? 8 : 7} className="text-center py-20 text-muted italic">
                                            The ledger is currently devoid of financial signals.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </Card>

                <div className="flex justify-center text-center mt-12 mb-20">
                    <button className="btn btn-outline glow-pulse" onClick={() => window.print()} style={{ minWidth: '280px' }}>
                        🖨️ Commit Report to Print
                    </button>
                </div>
            </>)}
        </div>
    );
};

export default Reports;
