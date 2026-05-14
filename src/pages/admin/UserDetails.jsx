import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { Search, Shield, User, Edit2, Trash2 } from 'lucide-react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';

const UserDetails = () => {
    const navigate = useNavigate();
    const { data, updateItem, deleteItem } = useData();
    const { people, expenses } = data;
    
    const [searchTerm, setSearchTerm] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    
    const initialFormState = { id: null, name: '', email: '', role: 'Employee', status: 'Active' };
    const [userForm, setUserForm] = useState(initialFormState);

    const getUserExpenses = (person) => {
        const pId = Number(person.id);
        const uId = person.UserID !== undefined ? Number(person.UserID) : null;
        
        return expenses.filter(exp => 
            (exp.userId !== null && exp.userId === uId) || 
            (exp.PeopleID !== null && (Number(exp.PeopleID) === pId || Number(exp.PeopleID) === uId))
        );
    };

    const getUserIncomes = (person) => {
        const pId = Number(person.id);
        const uId = person.UserID !== undefined ? Number(person.UserID) : null;
        
        return (data.incomes || []).filter(inc => 
            (inc.userId !== null && inc.userId === uId) || 
            (inc.PeopleID !== null && (Number(inc.PeopleID) === pId || Number(inc.PeopleID) === uId))
        );
    };

    const getUserNetBalance = (person) => {
        const totalExp = getUserExpenses(person).reduce((sum, item) => sum + Number(item.amount || 0), 0);
        const totalInc = getUserIncomes(person).reduce((sum, item) => sum + Number(item.amount || 0), 0);
        return totalInc - totalExp;
    };

    const handleViewDetails = (userId) => {
        navigate(`/admin/users/${userId}`);
    };

    const handleEdit = (person) => {
        setUserForm({
            id: person.id,
            name: person.name,
            email: person.email,
            role: person.role || 'Employee',
            status: 'Active'
        });
        setIsEditing(true);
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = (id) => {
        if (window.confirm('Are you sure you want to revoke access for this user?')) {
            deleteItem('people', id);
        }
    };

    const handleSave = (e) => {
        e.preventDefault();
        const payload = {
            PeopleName: userForm.name,
            EmailAddress: userForm.email,
            PeopleRole: userForm.role,
            IsActive: userForm.status === 'Active' ? 1 : 0
        };
        updateItem('people', userForm.id, payload);
        resetForm();
    };

    const resetForm = () => {
        setShowForm(false);
        setIsEditing(false);
        setUserForm(initialFormState);
    };

    const filteredPeople = people.filter(person =>
        (person.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (person.email || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="dashboard-container">
            <header className="dashboard-header">
                <div className="dashboard-title">
                    <h1>User Management</h1>
                    <p className="text-muted">Control system access and monitor user financial activities.</p>
                </div>
                <div className="dashboard-actions">
                    <div className="search-bar">
                        <span className="search-icon"><Search size={18} /></span>
                        <input
                            type="text"
                            placeholder="Search by name or email..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </header>

            {showForm && (
                <div className="section-form mb-12 glow-pulse fade-in">
                    <Card title={isEditing ? '✏️ Manage User Permissions' : '➕ Register New Member'}>
                        <form onSubmit={handleSave} className="premium-form">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                <div className="form-group">
                                    <label className="form-label">Full Name</label>
                                    <input 
                                        className="form-input"
                                        value={userForm.name}
                                        onChange={e => setUserForm({...userForm, name: e.target.value})}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Email post</label>
                                    <input 
                                        className="form-input"
                                        type="email"
                                        value={userForm.email}
                                        onChange={e => setUserForm({...userForm, email: e.target.value})}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Access Level</label>
                                    <select 
                                        className="form-input"
                                        value={userForm.role}
                                        onChange={e => setUserForm({...userForm, role: e.target.value})}
                                    >
                                        <option>Admin</option>
                                        <option>Manager</option>
                                        <option>Employee</option>
                                        <option>Contractor</option>
                                    </select>
                                </div>
                            </div>
                            <div className="flex justify-end gap-4 mt-8">
                                <Button type="button" className="btn-secondary" onClick={resetForm}>Cancel</Button>
                                <Button type="submit" className="btn-primary" style={{ minWidth: '180px' }}>
                                    ✓ Update Member
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}

            <div className="content-grid mt-6">
                <Card>
                    <div className="table-responsive">
                        <table className="table trans-table">
                            <thead>
                                <tr>
                                    <th>User Information</th>
                                    <th>Access Level</th>
                                    <th>Total Inflow</th>
                                    <th>Total Outflow</th>
                                    <th>Net Balance</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredPeople.length > 0 ? (
                                    filteredPeople.map((person) => (
                                        <tr key={person.id}>
                                            <td>
                                                <div className="flex items-center gap-4 justify-center">
                                                    <div className="user-avatar" style={{ 
                                                        width: '40px', height: '40px', borderRadius: '12px',
                                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                        background: 'var(--primary-gradient)', fontWeight: 'bold'
                                                    }}>
                                                        {(person.name || 'U').charAt(0).toUpperCase()}
                                                    </div>
                                                    <div className="text-left">
                                                        <div className="fw-bold" style={{ fontSize: '1rem' }}>{person.name}</div>
                                                        <div className="text-sm text-muted">{person.email}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <span className={`badge ${person.role === 'Admin' ? 'badge-primary' : person.role === 'Manager' ? 'badge-info' : 'badge-neutral'}`} style={{ margin: '0 auto' }}>
                                                    <Shield size={12} className="mr-1" style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: '4px' }} />
                                                    {person.role}
                                                </span>
                                            </td>
                                            <td>
                                                <span className="amount-cell text-success">
                                                    +₹{getUserIncomes(person).reduce((sum, item) => sum + Number(item.amount || 0), 0).toLocaleString('en-IN')}
                                                </span>
                                            </td>
                                            <td>
                                                <span className="amount-cell text-danger">
                                                    -₹{getUserExpenses(person).reduce((sum, item) => sum + Number(item.amount || 0), 0).toLocaleString('en-IN')}
                                                </span>
                                            </td>
                                            <td>
                                                <span className={`amount-cell fw-bold ${getUserNetBalance(person) >= 0 ? 'text-success' : 'text-danger'}`}>
                                                    {getUserNetBalance(person) >= 0 ? '+' : '-'}₹{Math.abs(getUserNetBalance(person)).toLocaleString('en-IN')}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="flex items-center gap-1 justify-center">
                                                    <span className="status-indicator" style={{ position: 'static', width: '6px', height: '6px' }}></span>
                                                    <span className="text-success fw-bold text-xs">Active</span>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="flex items-center gap-5 justify-center">
                                                    <button
                                                        className="text-info hover:scale-110 transition-transform"
                                                        onClick={() => handleEdit(person)}
                                                        title="Edit Permissions"
                                                    >
                                                        <Edit2 size={16} />
                                                    </button>
                                                    <button
                                                        className="text-primary hover:scale-110 transition-transform"
                                                        onClick={() => handleViewDetails(person.id)}
                                                        title="View Insights"
                                                    >
                                                        <Search size={16} />
                                                    </button>
                                                    <button
                                                        className="text-danger hover:scale-110 transition-transform"
                                                        onClick={() => handleDelete(person.id)}
                                                        title="Revoke Access"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="5" className="text-center py-8">
                                            <div className="opacity-30 mb-2"><User size={48} style={{ margin: '0 auto' }} /></div>
                                            <p className="text-muted">No users found matching your search.</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </div>
            <div className="mb-20"></div>
        </div>
    );
};

export default UserDetails;
