import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Spinner from '../components/common/Spinner';
import { Trash2, Edit2, FileText, Plus, Search, TrendingUp, AlertCircle, Calendar, Hash, Tag, Briefcase, IndianRupee } from 'lucide-react';

const Incomes = () => {
    const { user } = useAuth();
    const { data, loading, error, addItem, updateItem, deleteItem } = useData();
    const [isEditing, setIsEditing] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [search, setSearch] = useState('');

    const initialState = {
        IncomeDate: new Date().toISOString().split('T')[0],
        CategoryID: '',
        SubCategoryID: '',
        ProjectID: '',
        Amount: '',
        AttachmentPath: '',
        IncomeDetail: '',
        Description: '',
        PeopleID: '',
        UserID: '',
        _editId: null
    };

    const [form, setForm] = useState(initialState);

    const selectedCategory = data.categories.find(c => c.id === Number(form.CategoryID));
    const subcategoryOptions = selectedCategory?.incomeSubcategories || selectedCategory?.subcategories || [];
    const incomeCategories = data.categories.filter(c => c.isIncome);

    const filtered = useMemo(() => {
        const q = search.toLowerCase().trim();
        if (!q) return data.incomes;
        return data.incomes.filter(i =>
            (i.category || '').toLowerCase().includes(q) ||
            (i.subcategory || '').toLowerCase().includes(q) ||
            (i.project || '').toLowerCase().includes(q) ||
            (i.remarks || '').toLowerCase().includes(q) ||
            (i.date || '').includes(q)
        );
    }, [data.incomes, search]);

    const totalIncomes = data.incomes.reduce((s, i) => s + Number(i.amount || 0), 0);

    const buildPayload = () => {
        const stored = localStorage.getItem('user');
        const me = stored ? JSON.parse(stored) : null;
        return {
            IncomeDate: form.IncomeDate,
            CategoryID: Number(form.CategoryID),
            SubCategoryID: Number(form.SubCategoryID),
            ProjectID: Number(form.ProjectID),
            Amount: Number(form.Amount),
            AttachmentPath: form.AttachmentPath || '',
            IncomeDetail: form.IncomeDetail || form.Description || '',
            Description: form.Description || form.IncomeDetail || '',
            PeopleID: form.PeopleID ? Number(form.PeopleID) : (form.UserID ? Number(form.UserID) : (me?.UserID ?? 1)),
            UserID: form.UserID ? Number(form.UserID) : (me?.UserID ?? 1)
        };
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!form.CategoryID || !form.ProjectID || !form.Amount) return;
        if (form.CategoryID && subcategoryOptions.length > 0 && !form.SubCategoryID) return;
        
        if (isEditing) {
            updateItem('incomes', form._editId, buildPayload());
        } else {
            addItem('incomes', buildPayload());
        }
        resetForm();
    };

    const resetForm = () => {
        setForm(initialState);
        setIsEditing(false);
        setShowForm(false);
    };

    const handleEdit = (item) => {
        setForm({
            IncomeDate: item.date || item.IncomeDate || '',
            CategoryID: item.CategoryID || '',
            SubCategoryID: item.SubCategoryID || '',
            ProjectID: item.ProjectID || '',
            Amount: item.amount || '',
            AttachmentPath: item.AttachmentPath || '',
            IncomeDetail: item.remarks || item.IncomeDetail || '',
            Description: item.Description || '',
            PeopleID: item.PeopleID || '',
            UserID: item.UserID || '',
            _editId: item.id
        });
        setIsEditing(true);
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCategoryChange = (e) => {
        setForm({ ...form, CategoryID: e.target.value, SubCategoryID: '' });
    };

    const handleDelete = (id) => {
        if (window.confirm('Delete this income record?')) {
            deleteItem('incomes', id);
        }
    };

    return (
        <div className="dashboard-container">
            {/* ── Header ── */}
            <header className="dashboard-header">
                <div className="dashboard-title">
                    <h1>Revenue Ledger</h1>
                    <p className="text-muted">
                        {user?.role === 'admin'
                            ? 'View and manage all users\' revenue records across the organization.'
                            : 'Track and manage your personal income and revenue streams.'}
                    </p>
                </div>
                <div className="dashboard-actions">
                    <Button
                        onClick={() => { setShowForm(!showForm); if (showForm) resetForm(); }}
                        className={showForm ? 'btn-outline' : 'btn-primary'}
                        style={!showForm ? { background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', boxShadow: '0 8px 32px -8px rgba(16, 185, 129, 0.4)' } : {}}
                    >
                        {showForm ? 'Close Entry' : <><Plus size={18} /> New Revenue</>}
                    </Button>
                </div>
            </header>

            {/* ── Summary Stats Layer ── */}
            {!loading && (
                <div className="stats-grid mb-10">
                    <div className="stat-card">
                        <div className="stat-card-content">
                            <div className="stat-value">
                                <p className="text-sm opacity-80">Accumulated Inflow</p>
                                <h3 className="text-success" style={{ fontSize: '2.2rem' }}>₹{totalIncomes.toLocaleString('en-IN')}</h3>
                            </div>
                            <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}>
                                <IndianRupee size={24} />
                            </div>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-card-content">
                            <div className="stat-value">
                                <p className="text-sm opacity-80">Income Vouchers</p>
                                <h3 style={{ fontSize: '2.2rem' }}>{data.incomes.length}</h3>
                            </div>
                            <div className="stat-icon" style={{ background: 'rgba(99, 102, 241, 0.1)', color: '#818cf8' }}>
                                <FileText size={24} />
                            </div>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-card-content">
                            <div className="stat-value">
                                <p className="text-sm opacity-80">Revenue Sources</p>
                                <h3 style={{ fontSize: '2.2rem', color: '#0ea5e9' }}>{data.projects.length}</h3>
                            </div>
                            <div className="stat-icon" style={{ background: 'rgba(14, 165, 233, 0.1)', color: '#0ea5e9' }}>
                                <Briefcase size={24} />
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ── Add / Edit Form Layer ── */}
            {showForm && (
                <div className="section-form mb-12 fade-in">
                    <Card title={isEditing ? '✏️ Modify Revenue Record' : '➕ Register New Revenue'}>
                        <form onSubmit={handleSubmit} className="premium-form">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="form-group">
                                    <Input
                                        label="Transaction Date" type="date" required
                                        value={form.IncomeDate}
                                        onChange={e => setForm({ ...form, IncomeDate: e.target.value })}
                                        icon={<Calendar size={16} />}
                                    />
                                </div>
                                {user?.role === 'admin' && (
                                    <div className="form-group">
                                        <label className="form-label">Custodian (Owner)</label>
                                        <select
                                            className="form-input"
                                            value={form.UserID}
                                            onChange={e => setForm({ ...form, UserID: e.target.value })}
                                        >
                                            <option value="">— Select User —</option>
                                            {data.people.map(person => (
                                                <option key={person.id} value={person.id}>{person.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                                <div className="form-group">
                                    <label className="form-label">Revenue Segment</label>
                                    <select
                                        className="form-input" required
                                        value={form.CategoryID}
                                        onChange={handleCategoryChange}
                                    >
                                        <option value="">— Select Category —</option>
                                        {incomeCategories.map(cat => (
                                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Inflow Detail</label>
                                    <select
                                        className="form-input"
                                        required={subcategoryOptions.length > 0}
                                        value={form.SubCategoryID}
                                        onChange={e => setForm({ ...form, SubCategoryID: e.target.value })}
                                        disabled={!form.CategoryID || subcategoryOptions.length === 0}
                                    >
                                        <option value="">
                                            {subcategoryOptions.length === 0 && form.CategoryID
                                                ? '— No subsegments available —'
                                                : '— Select Sub-Category —'}
                                        </option>
                                        {subcategoryOptions.map(sub => (
                                            <option key={sub.id} value={sub.id}>{sub.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Source / Project</label>
                                    <select
                                        className="form-input" required
                                        value={form.ProjectID}
                                        onChange={e => setForm({ ...form, ProjectID: e.target.value })}
                                    >
                                        <option value="">— Select Source —</option>
                                        {data.projects.map(p => (
                                            <option key={p.id} value={p.id}>{p.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <Input
                                        label="Inflow Value (INR)" type="number" required min="0" step="0.01"
                                        value={form.Amount}
                                        onChange={e => setForm({ ...form, Amount: e.target.value })}
                                        placeholder="0.00"
                                        icon={<IndianRupee size={16} />}
                                    />
                                </div>
                                <div className="form-group">
                                    <Input 
                                        label="Trace ID / Ref" type="text" placeholder="Ref-XXXX"
                                        value={form.AttachmentPath}
                                        onChange={e => setForm({ ...form, AttachmentPath: e.target.value })}
                                        icon={<Hash size={16} />}
                                    />
                                </div>
                            </div>
                            <div className="form-group mt-6">
                                <Input
                                    label="Revenue Annotation"
                                    value={form.IncomeDetail}
                                    onChange={e => setForm({ ...form, IncomeDetail: e.target.value, Description: e.target.value })}
                                    placeholder="Brief explanation of the source or reason for this revenue inflow..."
                                    icon={<FileText size={16} />}
                                />
                            </div>
                            <div className="flex justify-end gap-4 mt-8">
                                <Button type="button" className="btn-outline" onClick={resetForm}>Discard</Button>
                                <Button type="submit" className="btn-primary" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>
                                    {isEditing ? '✓ Synchronize Inflow' : '+ Authenticate & Save'}
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}

            {/* ── Revenue Ledger Section ── */}
            <Card>
                <div className="flex justify-between items-center mb-6 px-2">
                    <h3 className="flex items-center gap-2" style={{ fontSize: '1.25rem' }}>
                        <TrendingUp size={20} className="text-success" /> Capital Inflow Ledger
                    </h3>
                    <div className="search-bar" style={{ width: '320px' }}>
                        <span className="search-icon"><Search size={16} /></span>
                        <input
                            placeholder="Filter by segment, source, or date..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="py-20"><Spinner label="Decrypting Ledger Data…" /></div>
                ) : (
                    <div className="table-responsive">
                        <table className="table trans-table">
                            <thead>
                                <tr>
                                    <th>Ref Date</th>
                                    <th>Revenue Segment</th>
                                    <th>Source / Project</th>
                                    <th>Asset Inflow</th>
                                    {user?.role === 'admin' && <th>Custodian</th>}
                                    <th>Annotations</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map(item => (
                                    <tr key={item.id}>
                                        <td className="text-sm opacity-60">
                                            <div className="flex items-center gap-2">
                                                <Calendar size={12} /> {item.date || '—'}
                                            </div>
                                        </td>
                                        <td>
                                            <div className="fw-bold">{item.category || '—'}</div>
                                            <div className="text-xs text-muted flex items-center gap-1">
                                                <Tag size={10} /> {item.subcategory || 'General'}
                                            </div>
                                        </td>
                                        <td>
                                            {item.project ? (
                                                <span className="badge badge-neutral" style={{ background: 'rgba(16, 185, 129, 0.05)', color: '#10b981', borderColor: 'rgba(16, 185, 129, 0.1)' }}>
                                                    <Briefcase size={10} className="mr-1" style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />
                                                    {item.project}
                                                </span>
                                            ) : '—'}
                                        </td>
                                        <td>
                                            <span className="amount-cell text-success fw-bold">
                                                +₹{Number(item.amount || 0).toLocaleString('en-IN')}
                                            </span>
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
                                        <td style={{ maxWidth: '200px' }}>
                                            <div className="text-xs text-muted" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                {item.remarks || <span className="opacity-20 italic">No notes attached</span>}
                                            </div>
                                        </td>
                                        <td>
                                            <div className="flex items-center gap-5 justify-center">
                                                <button
                                                    onClick={() => handleEdit(item)}
                                                    className="btn-icon text-info hover:scale-110"
                                                    title="Edit Record"
                                                >
                                                    <Edit2 size={16} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(item.id)}
                                                    className="btn-icon text-danger hover:scale-110"
                                                    title="Purge Record"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {filtered.length === 0 && (
                                    <tr>
                                        <td colSpan={user?.role === 'admin' ? 7 : 6} className="text-center py-20 px-10">
                                            <div className="opacity-10 mb-4"><Search size={64} style={{ margin: '0 auto' }} /></div>
                                            <p className="text-muted text-lg">
                                                {search
                                                    ? `No revenue records found matching "${search}"`
                                                    : user?.role === 'admin'
                                                        ? 'No revenue records exist in the system yet.'
                                                        : 'You have no revenue records yet. Click "New Revenue" to add your first one.'
                                                }
                                            </p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>
            <div className="mb-20"></div>
        </div>
    );
};

export default Incomes;
