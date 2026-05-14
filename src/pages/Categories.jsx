import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Spinner from '../components/common/Spinner';
import { Trash2, Edit2, Plus, X, AlertCircle, Tags, Layers, ChevronDown, ChevronUp } from 'lucide-react';

const BASE = 'http://localhost:5000';

const getHeaders = () => {
    const stored = localStorage.getItem('user');
    if (stored) {
        const u = JSON.parse(stored);
        if (u?.token) return { 'Content-Type': 'application/json', 'Authorization': `Bearer ${u.token}` };
    }
    return { 'Content-Type': 'application/json' };
};

const Categories = () => {
    const { data, loading, error, addItem, updateItem, deleteItem, refreshData } = useData();
    const { user } = useAuth();

    const [isEditing, setIsEditing] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [currentItem, setCurrentItem] = useState({ name: '', type: 'expense', UserID: '', _editId: null });
    const [subInput, setSubInput] = useState('');
    const [expandedCat, setExpandedCat] = useState(null);

    const handleSave = async (e) => {
        // ... (rest of logic same)
        e.preventDefault();
        if (!currentItem.name) return;

        const stored = localStorage.getItem('user');
        const me = stored ? JSON.parse(stored) : null;
        const now = new Date().toISOString().slice(0, 19).replace('T', ' ');

        const payload = {
            CategoryName: currentItem.name,
            IsExpense: (currentItem.type === 'expense' || currentItem.type === 'both') ? 1 : 0,
            IsIncome: (currentItem.type === 'income' || currentItem.type === 'both') ? 1 : 0,
            IsActive: 1,
            LogoPath: currentItem.LogoPath || '',
            Description: currentItem.Description || currentItem.name,
            UserID: currentItem.UserID ? Number(currentItem.UserID) : (me?.UserID ?? 1),
            Sequence: currentItem.Sequence || 1,
            Created: currentItem.Created || now,
            Modified: now
        };

        if (isEditing) {
            await updateItem('categories', currentItem._editId, payload);
        } else {
            await addItem('categories', payload);
        }
        resetForm();
    };

    const resetForm = () => {
        setIsEditing(false);
        setShowForm(false);
        setCurrentItem({ name: '', type: 'expense', UserID: '', _editId: null });
        setSubInput('');
    };

    const handleEdit = (cat) => {
        setIsEditing(true);
        const editType = (cat.isExpense && cat.isIncome) ? 'both'
            : cat.isExpense ? 'expense' : 'income';
        setCurrentItem({
            ...cat,
            name: cat.name,
            type: editType,
            UserID: cat.UserID || '',
            _editId: cat.id
        });
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // ... (rest of subcategory logic)
    const handleDelete = (id) => {
        if (window.confirm('Are you sure you want to delete this category?')) {
            deleteItem('categories', id);
        }
    };

    const addSubcategory = async (catId) => {
        if (!subInput.trim()) return;
        const stored = localStorage.getItem('user');
        const me = stored ? JSON.parse(stored) : null;
        const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
        const cat = data.categories.find(c => c.id === catId);

        const payload = {
            CategoryID: catId,
            SubCategoryName: subInput.trim(),
            LogoPath: '',
            IsExpense: cat?.isExpense ? 1 : 0,
            IsIncome: cat?.isIncome ? 1 : 0,
            IsActive: 1,
            Description: subInput.trim(),
            UserID: cat?.UserID ?? (me?.UserID ?? 1),
            Sequence: 1,
            Created: now,
            Modified: now
        };

        try {
            const res = await fetch(`${BASE}/subcategories`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify(payload)
            });
            const result = await res.json();
            if (!result.error) {
                setSubInput('');
                refreshData();
            }
        } catch (err) {
            console.error('Error adding subcategory:', err);
        }
    };

    const deleteSubcategory = async (subId) => {
        if (!window.confirm('Delete this subcategory?')) return;
        try {
            const res = await fetch(`${BASE}/subcategories/${subId}`, {
                method: 'DELETE',
                headers: getHeaders()
            });
            const result = await res.json();
            if (!result.error) refreshData();
        } catch (err) {
            console.error('Error deleting subcategory:', err);
        }
    };

    const expenseCategories = data.categories.filter(c => c.isExpense);
    const incomeCategories = data.categories.filter(c => c.isIncome);

    return (
        <div className="dashboard-container">
            <header className="dashboard-header">
                <div className="dashboard-title">
                    <h1>Category Architecture</h1>
                    <p className="text-muted">
                        {user?.role === 'admin'
                            ? 'Manage all financial segments and subcategories across the organization.'
                            : 'Structure your personal financial segments and subcategories.'}
                    </p>
                </div>
                <div className="dashboard-actions">
                    <Button
                        onClick={() => { setShowForm(!showForm); if (showForm) resetForm(); }}
                        className={showForm ? 'btn-outline' : 'btn-primary'}
                    >
                        {showForm ? 'Close Engine' : <><Plus size={18} /> New Segment</>}
                    </Button>
                </div>
            </header>

            {!loading && (
                <div className="stats-grid mb-10">
                    <div className="stat-card">
                        <div className="stat-card-content">
                            <div className="stat-value">
                                <p className="text-sm opacity-80">Expense Segments</p>
                                <h3 className="text-danger" style={{ fontSize: '2.2rem' }}>{expenseCategories.length}</h3>
                            </div>
                            <div className="stat-icon" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }}>
                                <Tags size={24} />
                            </div>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-card-content">
                            <div className="stat-value">
                                <p className="text-sm opacity-80">Revenue Segments</p>
                                <h3 className="text-success" style={{ fontSize: '2.2rem' }}>{incomeCategories.length}</h3>
                            </div>
                            <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}>
                                <Plus size={24} />
                            </div>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-card-content">
                            <div className="stat-value">
                                <p className="text-sm opacity-80">Granular Layers</p>
                                <h3 style={{ fontSize: '2.2rem', color: '#818cf8' }}>
                                    {data.categories.reduce((acc, c) => acc + c.subcategories.length, 0)}
                                </h3>
                            </div>
                            <div className="stat-icon" style={{ background: 'rgba(129, 140, 248, 0.1)', color: '#818cf8' }}>
                                <Layers size={24} />
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {showForm && (
                <div className="section-form mb-12 glow-pulse fade-in">
                    <Card title={isEditing ? '✏️ Refine Segment' : '➕ Architect Segment'}>
                        <form onSubmit={handleSave} className="premium-form">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <Input
                                    label="Segment Identity"
                                    value={currentItem.name}
                                    onChange={e => setCurrentItem({ ...currentItem, name: e.target.value })}
                                    placeholder="e.g. Infrastructure, Logistics"
                                    required
                                    icon={<Tags size={16} />}
                                />
                                <div className="form-group">
                                    <label className="form-label">Operational Scope</label>
                                    <select
                                        className="form-input"
                                        value={currentItem.type}
                                        onChange={e => setCurrentItem({ ...currentItem, type: e.target.value })}
                                    >
                                        <option value="expense">💸 Expenditure Stream</option>
                                        <option value="income">💰 Revenue Stream</option>
                                        <option value="both">🔄 Universal Segment</option>
                                    </select>
                                </div>
                                {user?.role === 'admin' && (
                                    <div className="form-group">
                                        <label className="form-label">Custodian (Owner)</label>
                                        <select
                                            className="form-input"
                                            value={currentItem.UserID}
                                            onChange={e => setCurrentItem({ ...currentItem, UserID: e.target.value })}
                                        >
                                            <option value="">— Select User —</option>
                                            {data.people.map(person => (
                                                <option key={person.id} value={person.id}>{person.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                            </div>
                            <div className="flex justify-end gap-4 mt-6">
                                <Button type="button" onClick={resetForm} className="btn-secondary">Discard Changes</Button>
                                <Button type="submit" className="btn-primary" style={{ minWidth: '200px' }}>
                                    {isEditing ? '✓ Synchronize Architecture' : '+ Build Segment'}
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}

            <div className="content-panel">
                <Card title="Structural Ledger">
                    {loading ? (
                        <div className="py-20 text-center"><Spinner label="Decrypting Architecture…" /></div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table trans-table">
                                <thead>
                                    <tr>
                                        <th>Segment Name</th>
                                        <th className="text-center">Scope</th>
                                        <th className="text-center">Sub-Layers</th>
                                        {user?.role === 'admin' && <th>Custodian</th>}
                                        <th className="text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.categories.map(cat => (
                                        <React.Fragment key={cat.id}>
                                            <tr className={expandedCat === cat.id ? 'active-row' : ''}>
                                                <td><strong className="text-white">{cat.name}</strong></td>
                                                <td className="text-center">
                                                    {cat.isExpense && cat.isIncome ? (
                                                        <span className="badge badge-info">Universal</span>
                                                    ) : cat.isIncome ? (
                                                        <span className="badge badge-success text-xs">Revenue</span>
                                                    ) : (
                                                        <span className="badge badge-danger text-xs">Expense</span>
                                                    )}
                                                </td>
                                                <td className="text-center">
                                                    <button
                                                        onClick={() => setExpandedCat(expandedCat === cat.id ? null : cat.id)}
                                                        className="flex items-center gap-2 text-primary text-sm hover:underline"
                                                    >
                                                        {cat.subcategories.length} Layers
                                                        {expandedCat === cat.id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                                                    </button>
                                                </td>
                                                {user?.role === 'admin' && (
                                                    <td>
                                                        <div className="flex items-center gap-2">
                                                            <div className="user-avatar" style={{ width: '24px', height: '24px', fontSize: '0.7rem' }}>
                                                                {data.people.find(person => person.id === cat.UserID)?.name?.charAt(0) || 'U'}
                                                            </div>
                                                            <span className="text-xs fw-bold">
                                                                {data.people.find(person => person.id === cat.UserID)?.name || 'Shared'}
                                                            </span>
                                                        </div>
                                                    </td>
                                                )}
                                                <td className="text-center">
                                                    <div className="flex gap-5 justify-center">
                                                        <button onClick={() => handleEdit(cat)} className="text-info hover:scale-110 transition-transform">
                                                            <Edit2 size={16} />
                                                        </button>
                                                        <button onClick={() => handleDelete(cat.id)} className="text-danger hover:scale-110 transition-transform">
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>

                                            {expandedCat === cat.id && (
                                                <tr>
                                                    <td colSpan={user?.role === 'admin' ? 5 : 4} className="p-0 border-none">
                                                        <div className="px-6 py-6 bg-black bg-opacity-30 border-y border-white border-opacity-5 animate-slide-up">
                                                            <div className="flex flex-wrap gap-3 mb-6 justify-center">
                                                                {cat.subcategories.length > 0 ? cat.subcategories.map(sub => (
                                                                    <span key={sub.id} className="badge badge-neutral flex items-center gap-3 py-2 px-4" style={{ borderRadius: '12px', background: 'rgba(255,255,255,0.03)' }}>
                                                                        <span className="text-white opacity-90">{sub.name}</span>
                                                                        <button onClick={() => deleteSubcategory(sub.id)} className="text-danger opacity-40 hover:opacity-100 transition-opacity">
                                                                            <X size={14} />
                                                                        </button>
                                                                    </span>
                                                                )) : <p className="text-muted italic text-sm">No granular layers defined for this segment.</p>}
                                                            </div>
                                                            <div className="flex gap-3 max-w-xl mx-auto">
                                                                <input
                                                                    className="form-input flex-1"
                                                                    placeholder="Enter new layer identity..."
                                                                    value={subInput}
                                                                    onChange={e => setSubInput(e.target.value)}
                                                                    onKeyDown={e => e.key === 'Enter' && addSubcategory(cat.id)}
                                                                />
                                                                <Button onClick={() => addSubcategory(cat.id)} className="btn-primary">
                                                                    <Plus size={18} />
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </React.Fragment>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </Card>
            </div>
            <div className="mb-20"></div>
        </div>
    );
};

export default Categories;
