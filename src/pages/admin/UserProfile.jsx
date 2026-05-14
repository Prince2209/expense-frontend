import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { 
    ArrowLeft, 
    Mail, 
    Shield, 
    IndianRupee, 
    Activity, 
    Calendar, 
    SquarePen, 
    User as UserIcon,
    ArrowUpRight
} from 'lucide-react';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Card from '../../components/common/Card';
import Spinner from '../../components/common/Spinner';

const UserProfile = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { data, updateItem, loading } = useData();
    const { people, expenses } = data;
    
    const [selectedUser, setSelectedUser] = useState(null);
    const [editFormData, setEditFormData] = useState({
        name: '',
        email: '',
        role: ''
    });

    useEffect(() => {
        if (!loading && people.length > 0) {
            const user = people.find(p => p.id === parseInt(id));
            if (user) {
                setSelectedUser(user);
                setEditFormData({
                    name: user.name,
                    email: user.email,
                    role: user.role
                });
            }
        }
    }, [id, people, loading]);

    const getUserExpenses = (person) => {
        if (!person) return [];
        const pId = Number(person.id);
        const uId = person.UserID !== undefined ? Number(person.UserID) : null;
        
        return expenses.filter(exp => 
            (exp.userId !== null && exp.userId === uId) || 
            (exp.PeopleID !== null && (Number(exp.PeopleID) === pId || Number(exp.PeopleID) === uId))
        );
    };

    const getUserIncomes = (person) => {
        if (!person) return [];
        const pId = Number(person.id);
        const uId = person.UserID !== undefined ? Number(person.UserID) : null;
        
        return (data.incomes || []).filter(inc => 
            (inc.userId !== null && inc.userId === uId) || 
            (inc.PeopleID !== null && (Number(inc.PeopleID) === pId || Number(inc.PeopleID) === uId))
        );
    };

    const getUserTotalExpense = (person) => {
        return getUserExpenses(person).reduce((sum, item) => sum + Number(item.amount || 0), 0);
    };

    const getUserTotalIncome = (person) => {
        return getUserIncomes(person).reduce((sum, item) => sum + Number(item.amount || 0), 0);
    };

    const handleUpdateUser = (e) => {
        e.preventDefault();
        const payload = {
            PeopleName: editFormData.name,
            Email: editFormData.email,
            PeopleRole: editFormData.role
        };
        updateItem('people', selectedUser.id, payload);
    };

    if (loading || !selectedUser) {
        return <div className="page-center"><Spinner size="lg" /></div>;
    }

    const userExps = getUserExpenses(selectedUser);
    const userIncs = getUserIncomes(selectedUser);
    const combinedLedger = [...userExps.map(e => ({...e, type: 'expense'})), ...userIncs.map(i => ({...i, type: 'income'}))]
        .sort((a, b) => new Date(b.date) - new Date(a.date));

    return (
        <div className="dashboard-container">
            <header className="dashboard-header">
                <div className="dashboard-title">
                    <button 
                        onClick={() => navigate('/admin/users')} 
                        className="btn btn-outline btn-sm mb-4"
                        style={{ padding: '0.4rem 0.8rem' }}
                    >
                        <ArrowLeft size={16} /> Back to Users
                    </button>
                    <h1>User Insight Profile</h1>
                    <p className="text-muted">In-depth financial analysis and account control for <strong>{selectedUser.name}</strong>.</p>
                </div>
            </header>

            <div className="content-grid mt-6">
                {/* Profile Header Card */}
                <div className="card full-width p-0 overflow-hidden mb-12">
                    <div className="user-profile-hero px-10 py-12" style={{ 
                        background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, transparent 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '2.5rem',
                        borderBottom: '1px solid rgba(255, 255, 255, 0.05)'
                    }}>
                        <div className="user-avatar" style={{ width: '100px', height: '100px', fontSize: '2.5rem', borderRadius: '28px' }}>
                            {selectedUser.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <h2 style={{ fontSize: '2.5rem', fontWeight: 900 }}>{selectedUser.name}</h2>
                                <span className={`badge ${selectedUser.role === 'Admin' ? 'badge-primary' : 'badge-info'}`}>
                                    {selectedUser.role}
                                </span>
                            </div>
                            <p className="text-muted flex items-center gap-2 text-lg">
                                <Mail size={18} /> {selectedUser.email}
                            </p>
                        </div>
                    </div>

                    <div className="card-body p-8">
                        {/* Highlights Grid */}
                        <div className="stats-grid mb-10">
                            <div className="stat-card">
                                <div className="stat-card-content">
                                    <div className="stat-value">
                                        <p className="text-sm opacity-80">Accumulated Spend</p>
                                        <h3 className="text-danger" style={{ fontSize: '2.5rem' }}>₹{getUserTotalExpense(selectedUser).toLocaleString('en-IN')}</h3>
                                    </div>
                                    <div className="stat-icon" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }}>
                                        <IndianRupee size={28} />
                                    </div>
                                </div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-card-content">
                                    <div className="stat-value">
                                        <p className="text-sm opacity-80">Total Revenue</p>
                                        <h3 className="text-success" style={{ fontSize: '2.5rem' }}>₹{getUserTotalIncome(selectedUser).toLocaleString('en-IN')}</h3>
                                    </div>
                                    <div className="stat-icon" style={{ background: 'rgba(34, 197, 94, 0.1)', color: '#22c55e' }}>
                                        <ArrowUpRight size={28} />
                                    </div>
                                </div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-card-content">
                                    <div className="stat-value">
                                        <p className="text-sm opacity-80">Total Transactions</p>
                                        <h3 style={{ fontSize: '2.5rem' }}>{combinedLedger.length}</h3>
                                    </div>
                                    <div className="stat-icon" style={{ background: 'rgba(99, 102, 241, 0.1)', color: '#818cf8' }}>
                                        <Activity size={28} />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                            {/* Account Controls */}
                            <div className="lg:col-span-1">
                                <h3 className="mb-6 flex items-center gap-3" style={{ fontSize: '1.4rem' }}>
                                    <Shield size={22} className="text-primary" /> Account Security
                                </h3>
                                <div className="card" style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <form onSubmit={handleUpdateUser} className="premium-form">
                                        <Input
                                            label="Full Identity"
                                            value={editFormData.name}
                                            onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                                            className="mb-5"
                                        />
                                        <Input
                                            label="Verified Email"
                                            type="email"
                                            value={editFormData.email}
                                            onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                                            className="mb-5"
                                        />
                                        <div className="form-group mb-8">
                                            <label style={{ display: 'block', marginBottom: '0.75rem', fontSize: '0.9rem', fontWeight: 600, color: 'rgba(255,255,255,0.6)' }}>System Privileges</label>
                                            <select
                                                className="form-input"
                                                value={editFormData.role || 'User'}
                                                onChange={(e) => setEditFormData({ ...editFormData, role: e.target.value })}
                                                style={{ 
                                                    width: '100%', 
                                                    background: 'rgba(0,0,0,0.4)', 
                                                    border: '1px solid rgba(255,255,255,0.08)', 
                                                    borderRadius: '16px', 
                                                    padding: '1.1rem', 
                                                    color: 'white'
                                                }}
                                            >
                                                <option value="User">Standard Account</option>
                                                <option value="Manager">Financial Manager</option>
                                                <option value="Admin">System Superuser</option>
                                            </select>
                                        </div>
                                        <Button type="submit" className="btn-primary w-full py-4 text-lg">Update Permissions</Button>
                                    </form>
                                </div>
                            </div>

                            {/* Detailed Ledger */}
                            <div className="lg:col-span-2">
                                <h3 className="mb-6 flex items-center gap-3" style={{ fontSize: '1.4rem' }}>
                                    <Calendar size={22} className="text-primary" /> Verified Transaction Ledger
                                </h3>
                                <div className="table-responsive" style={{ background: 'rgba(0,0,0,0.1)' }}>
                                    <table className="table trans-table">
                                        <thead>
                                            <tr>
                                                <th>Ref Date</th>
                                                <th>Category Entry</th>
                                                <th>Project Assoc.</th>
                                                <th>Asset Value</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {combinedLedger.length > 0 ? (
                                                combinedLedger.map((item) => (
                                                    <tr key={`${item.type}-${item.id}`}>
                                                        <td className="text-sm opacity-60">{item.date}</td>
                                                        <td>
                                                            <div className="fw-bold">{item.category}</div>
                                                            <div className="text-xs text-muted font-mono">{item.subcategory || '—'}</div>
                                                        </td>
                                                        <td>
                                                            {item.project ? (
                                                                <span className="badge badge-neutral flex items-center gap-1 w-fit">
                                                                    {item.project} <ArrowUpRight size={10} />
                                                                </span>
                                                            ) : '—'}
                                                        </td>
                                                        <td className={`amount-cell ${item.type === 'expense' ? 'text-danger' : 'text-success'}`}>
                                                            {item.type === 'expense' ? '-' : '+'}₹{Number(item.amount).toLocaleString('en-IN')}
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan="4" className="text-center py-20">
                                                        <div className="opacity-20 mb-3"><Activity size={64} style={{ margin: '0 auto' }} /></div>
                                                        <p className="text-muted text-lg">No financial records found for this user.</p>
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div className="mb-20"></div>
        </div>
    );
};

export default UserProfile;
