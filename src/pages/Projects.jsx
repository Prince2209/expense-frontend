import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Spinner from '../components/common/Spinner';
import { Trash2, Edit2, Briefcase, Users, AlertCircle, Calendar, Plus, Globe, Shield, UserPlus, Search, User } from 'lucide-react';

const Projects = () => {
    const { user } = useAuth();
    const { data, loading, error, addItem, updateItem, deleteItem } = useData();

    // ── Project State ──
    const emptyProject = { ProjectName: '', ProjectStartDate: '', ProjectEndDate: '', ProjectDetail: '', IsActive: 1, UserID: '', _editId: null };
    const [projectForm, setProjectForm] = useState(emptyProject);
    const [isEditingProject, setIsEditingProject] = useState(false);
    const [showProjectForm, setShowProjectForm] = useState(false);

    // ── People State ──
    const emptyPerson = { PeopleName: '', EmailAddress: '', PeopleRole: 'Employee', MobileNo: '', UserID: '', _editId: null };
    const [peopleForm, setPeopleForm] = useState(emptyPerson);
    const [isEditingPerson, setIsEditingPerson] = useState(false);
    const [showPeopleForm, setShowPeopleForm] = useState(false);

    const me = user;
    const now = () => new Date().toISOString().slice(0, 19).replace('T', ' ');

    // ── Project Handlers ──
    const handleProjectSave = (e) => {
        e.preventDefault();
        if (!projectForm.ProjectName) return;
        const payload = {
            ProjectName: projectForm.ProjectName,
            ProjectLogo: projectForm.ProjectLogo || '',
            ProjectStartDate: projectForm.ProjectStartDate || '',
            ProjectEndDate: projectForm.ProjectEndDate || '',
            ProjectDetail: projectForm.ProjectDetail || '',
            Description: projectForm.ProjectDetail || '',
            IsActive: Number(projectForm.IsActive),
            UserID: projectForm.UserID ? Number(projectForm.UserID) : (me?.UserID ?? 1),
            Modified: now(),
            Created: projectForm.Created || now()
        };
        if (isEditingProject) {
            updateItem('projects', projectForm._editId, payload);
            setIsEditingProject(false);
        } else {
            addItem('projects', payload);
        }
        resetProjectForm();
    };

    const resetProjectForm = () => {
        setProjectForm(emptyProject);
        setIsEditingProject(false);
        setShowProjectForm(false);
    };

    const editProject = (proj) => {
        setProjectForm({
            ProjectName: proj.name || proj.ProjectName || '',
            ProjectStartDate: proj.startDate || proj.ProjectStartDate || '',
            ProjectEndDate: proj.endDate || proj.ProjectEndDate || '',
            ProjectDetail: proj.detail || proj.ProjectDetail || '',
            IsActive: proj.IsActive ?? 1,
            Created: proj.Created || now(),
            UserID: proj.UserID || '',
            _editId: proj.id
        });
        setIsEditingProject(true);
        setShowProjectForm(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDeleteProject = (id) => {
        if (window.confirm('Delete this project? This may affect linked expenses and incomes.')) {
            deleteItem('projects', id);
        }
    };

    // ── People Handlers ──
    const handlePeopleSave = (e) => {
        e.preventDefault();
        if (!peopleForm.PeopleName) return;
        const payload = {
            PeopleName: peopleForm.PeopleName,
            EmailAddress: peopleForm.EmailAddress || '',
            PeopleRole: peopleForm.PeopleRole || 'Employee',
            MobileNo: peopleForm.MobileNo || '',
            IsActive: 1,
            UserID: peopleForm.UserID ? Number(peopleForm.UserID) : (me?.UserID ?? 1),
            Modified: now(),
            Created: peopleForm.Created || now()
        };
        if (isEditingPerson) {
            updateItem('people', peopleForm._editId, payload);
            setIsEditingPerson(false);
        } else {
            addItem('people', payload);
        }
        resetPeopleForm();
    };

    const resetPeopleForm = () => {
        setPeopleForm(emptyPerson);
        setIsEditingPerson(false);
        setShowPeopleForm(false);
    };

    const editPerson = (person) => {
        setPeopleForm({
            PeopleName: person.name || person.PeopleName || '',
            EmailAddress: person.email || person.EmailAddress || '',
            PeopleRole: person.role || person.PeopleRole || 'Employee',
            MobileNo: person.mobile || person.MobileNo || '',
            Created: person.Created || now(),
            UserID: person.UserID || '',
            _editId: person.id
        });
        setIsEditingPerson(true);
        setShowPeopleForm(true);
        window.scrollTo({ top: 300, behavior: 'smooth' });
    };

    const handleDeletePerson = (id) => {
        if (window.confirm('Delete this person?')) {
            deleteItem('people', id);
        }
    };

    const statusLabel = (p) => (p.status === 'Active' || p.IsActive === 1) ? 'Active' : 'Inactive';
    const statusBadge = (p) => statusLabel(p) === 'Active' ? 'badge-success' : 'badge-warning';

    const activeCount = data.projects.filter(p => p.status === 'Active' || p.IsActive === 1).length;

    return (
        <div className="dashboard-container">
            {error && (
                <div className="error-banner animate-slide-up mb-6">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                </div>
            )}

            {/* ══ Projects Section ══ */}
            <header className="dashboard-header">
                <div className="dashboard-title">
                    <h1>Project Ecosystem</h1>
                    <p className="text-muted">
                        {user?.role === 'admin'
                            ? 'Manage all initiatives and contributors across the entire organization.'
                            : 'Orchestrate your personal projects and tracking parameters.'}
                    </p>
                </div>
                <div className="dashboard-actions">
                    <Button 
                        onClick={() => { setShowProjectForm(!showProjectForm); if (showProjectForm) resetProjectForm(); }}
                        className={showProjectForm ? 'btn-outline' : 'btn-primary'}
                    >
                        {showProjectForm ? 'Close Engine' : <><Plus size={18} /> New Initiative</>}
                    </Button>
                </div>
            </header>

            {!loading && (
                <div className="stats-grid mb-10">
                    <div className="stat-card">
                        <div className="stat-card-content">
                            <div className="stat-value">
                                <p className="text-sm opacity-80">Total Initiatives</p>
                                <h3 style={{ fontSize: '2.2rem', color: '#818cf8' }}>{data.projects.length}</h3>
                            </div>
                            <div className="stat-icon" style={{ background: 'rgba(129, 140, 248, 0.1)', color: '#818cf8' }}>
                                <Globe size={24} />
                            </div>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-card-content">
                            <div className="stat-value">
                                <p className="text-sm opacity-80">Active Tracks</p>
                                <h3 className="text-success" style={{ fontSize: '2.2rem' }}>{activeCount}</h3>
                            </div>
                            <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}>
                                <Shield size={24} />
                            </div>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-card-content">
                            <div className="stat-value">
                                <p className="text-sm opacity-80">Resource Pool</p>
                                <h3 className="text-info" style={{ fontSize: '2.2rem' }}>{data.people.length}</h3>
                            </div>
                            <div className="stat-icon" style={{ background: 'rgba(14, 165, 233, 0.1)', color: '#0ea5e9' }}>
                                <Users size={24} />
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {showProjectForm && (
                <div className="section-form mb-12 glow-pulse fade-in">
                    <Card title={isEditingProject ? '✏️ Refine Initiative' : '➕ Architect Initiative'}>
                        <form onSubmit={handleProjectSave} className="premium-form">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                <Input
                                    label="Initiative Name"
                                    value={projectForm.ProjectName}
                                    onChange={e => setProjectForm({ ...projectForm, ProjectName: e.target.value })}
                                    required
                                    placeholder="e.g. Q1 Marketing Blitz"
                                    icon={<Briefcase size={16} />}
                                />
                                <Input
                                    label="Start Date"
                                    type="date"
                                    value={projectForm.ProjectStartDate}
                                    onChange={e => setProjectForm({ ...projectForm, ProjectStartDate: e.target.value })}
                                    icon={<Calendar size={14} />}
                                />
                                <Input
                                    label="End Date"
                                    type="date"
                                    value={projectForm.ProjectEndDate}
                                    onChange={e => setProjectForm({ ...projectForm, ProjectEndDate: e.target.value })}
                                    icon={<Calendar size={14} />}
                                />
                                <div className="form-group">
                                    <label className="form-label">Lifecycle Status</label>
                                    <select
                                        className="form-input"
                                        value={projectForm.IsActive}
                                        onChange={e => setProjectForm({ ...projectForm, IsActive: Number(e.target.value) })}
                                    >
                                        <option value={1}>🟢 Dynamic / Active</option>
                                        <option value={0}>⚪ Archived / Inactive</option>
                                    </select>
                                </div>
                                {user?.role === 'admin' && (
                                    <div className="form-group">
                                        <label className="form-label">Custodian (Owner)</label>
                                        <select
                                            className="form-input"
                                            value={projectForm.UserID}
                                            onChange={e => setProjectForm({ ...projectForm, UserID: e.target.value })}
                                        >
                                            <option value="">— Select User —</option>
                                            {data.people.map(person => (
                                                <option key={person.id} value={person.id}>{person.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                            </div>
                            <div className="mt-6">
                                <Input
                                    label="Strategic Detail"
                                    value={projectForm.ProjectDetail}
                                    onChange={e => setProjectForm({ ...projectForm, ProjectDetail: e.target.value })}
                                    placeholder="Core objectives & scope..."
                                />
                            </div>
                            <div className="flex justify-end gap-4 mt-8">
                                <Button type="button" className="btn-secondary" onClick={resetProjectForm}>Discard</Button>
                                <Button type="submit" className="btn-primary" style={{ minWidth: '200px' }}>
                                    {isEditingProject ? '✓ Synchronize Changes' : '+ Launch Initiative'}
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}

            <Card title="Initiative Ledger" className="mb-20">
                {loading ? (
                    <div className="py-20 text-center"><Spinner label="Calculating Trajectories…" /></div>
                ) : (
                    <div className="table-responsive">
                        <table className="table trans-table">
                            <thead>
                                <tr>
                                    <th>Initiative</th>
                                    <th>Timeline</th>
                                    <th>Status</th>
                                    {user?.role === 'admin' && <th>Custodian</th>}
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.projects.map(p => (
                                    <tr key={p.id}>
                                        <td>
                                            <strong className="text-white">{p.name}</strong>
                                            {p.detail && <p className="text-xs text-muted mt-1">{p.detail}</p>}
                                        </td>
                                        <td className="text-sm">
                                            <span className="text-muted">{p.startDate || '—'}</span>
                                            <span className="mx-2 opacity-30">→</span>
                                            <span className="text-muted">{p.endDate || '—'}</span>
                                        </td>
                                        <td>
                                            <span className={`badge ${statusBadge(p)}`}>{statusLabel(p)}</span>
                                        </td>
                                        {user?.role === 'admin' && (
                                            <td>
                                                <div className="flex items-center gap-2">
                                                    <div className="user-avatar" style={{ width: '24px', height: '24px', fontSize: '0.7rem' }}>
                                                        {data.people.find(person => person.id === p.UserID)?.name?.charAt(0) || 'U'}
                                                    </div>
                                                    <span className="text-xs fw-bold">
                                                        {data.people.find(person => person.id === p.UserID)?.name || 'Unknown'}
                                                    </span>
                                                </div>
                                            </td>
                                        )}
                                        <td>
                                            <div className="flex gap-5 justify-center">
                                                <button onClick={() => editProject(p)} className="text-info hover:scale-110 transition-transform">
                                                    <Edit2 size={16} />
                                                </button>
                                                <button onClick={() => handleDeleteProject(p.id)} className="text-danger hover:scale-110 transition-transform">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>

            {/* ══ People Section ══ */}
            <header className="dashboard-header mt-20">
                <div className="dashboard-title">
                    <h1>Human Capital</h1>
                    <p className="text-muted">Manage the architects and contributors of your initiatives.</p>
                </div>
            </header>

            {showPeopleForm && (
                <div className="section-form mb-12 glow-pulse fade-in">
                    <Card title={isEditingPerson ? '✏️ Refine Profile' : '➕ Onboard Talent'}>
                        <form onSubmit={handlePeopleSave} className="premium-form">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                <Input
                                    label="Full Legal Identity"
                                    value={peopleForm.PeopleName}
                                    onChange={e => setPeopleForm({ ...peopleForm, PeopleName: e.target.value })}
                                    required
                                    placeholder="e.g. Sarah Jenkins"
                                    icon={<UserPlus size={16} />}
                                />
                                <Input
                                    label="Digital Post"
                                    type="email"
                                    value={peopleForm.EmailAddress}
                                    onChange={e => setPeopleForm({ ...peopleForm, EmailAddress: e.target.value })}
                                    placeholder="sarah@nebula.ai"
                                />
                                <Input
                                    label="Direct Link (Mobile)"
                                    value={peopleForm.MobileNo}
                                    onChange={e => setPeopleForm({ ...peopleForm, MobileNo: e.target.value })}
                                    placeholder="+1-NEBULA-01"
                                />
                                <div className="form-group">
                                    <label className="form-label">Strategic Designation</label>
                                    <select
                                        className="form-input"
                                        value={peopleForm.PeopleRole}
                                        onChange={e => setPeopleForm({ ...peopleForm, PeopleRole: e.target.value })}
                                    >
                                        <option>Employee</option>
                                        <option>Manager</option>
                                        <option>Executive</option>
                                        <option>Contractor</option>
                                    </select>
                                </div>
                                {user?.role === 'admin' && (
                                    <div className="form-group">
                                        <label className="form-label">Custodian (Owner)</label>
                                        <select
                                            className="form-input"
                                            value={peopleForm.UserID}
                                            onChange={e => setPeopleForm({ ...peopleForm, UserID: e.target.value })}
                                        >
                                            <option value="">— Select User —</option>
                                            {data.people.map(person => (
                                                <option key={person.id} value={person.id}>{person.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                            </div>
                            <div className="flex justify-end gap-4 mt-8">
                                <Button type="button" className="btn-secondary" onClick={resetPeopleForm}>Discard</Button>
                                <Button type="submit" className="btn-primary" style={{ minWidth: '200px' }}>
                                    {isEditingPerson ? '✓ Synchronize Profile' : '+ Onboard Talent'}
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}

            <Card 
                title="Registry of Talent"
                action={
                    <Button 
                        onClick={() => { setShowPeopleForm(!showPeopleForm); if (showPeopleForm) resetPeopleForm(); }}
                        className={showPeopleForm ? 'btn-outline btn-sm' : 'btn-primary btn-sm'}
                        style={!showPeopleForm ? { background: 'var(--primary-gradient)' } : {}}
                    >
                        {showPeopleForm ? 'Close Entry' : <><Plus size={16} /> Onboard Talent</>}
                    </Button>
                }
            >
                {loading ? (
                    <div className="py-10 text-center"><Spinner label="Mapping Networks…" /></div>
                ) : (
                    <div className="table-responsive">
                        <table className="table trans-table">
                            <thead>
                                <tr>
                                    <th>Profile</th>
                                    <th>Communication</th>
                                    <th>Designation</th>
                                    {user?.role === 'admin' && <th>Custodian</th>}
                                    <th className="text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.people.map(p => (
                                    <tr key={p.id}>
                                        <td>
                                            <div className="flex items-center gap-4 justify-center">
                                                <div style={{
                                                    width: 40, height: 40, borderRadius: '12px',
                                                    background: 'var(--primary-gradient)', color: 'white',
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                    fontWeight: 900, boxShadow: '0 4px 12px rgba(99, 102, 241, 0.3)'
                                                }}>
                                                    {(p.name || 'U').charAt(0).toUpperCase()}
                                                </div>
                                                <strong className="text-white">{p.name}</strong>
                                            </div>
                                        </td>
                                        <td className="text-sm">
                                            <p className="text-white opacity-90">{p.email || '—'}</p>
                                            <p className="text-xs text-muted mt-1">{p.mobile || '—'}</p>
                                        </td>
                                        <td>
                                            <span className="badge badge-neutral text-xs" style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.8)' }}>
                                                {p.role}
                                            </span>
                                        </td>
                                        {user?.role === 'admin' && (
                                            <td>
                                                <div className="flex items-center gap-2">
                                                    <div className="user-avatar" style={{ width: '24px', height: '24px', fontSize: '0.7rem' }}>
                                                        {data.people.find(person => person.id === p.UserID)?.name?.charAt(0) || 'U'}
                                                    </div>
                                                    <span className="text-xs fw-bold">
                                                        {data.people.find(person => person.id === p.UserID)?.name || 'Unknown'}
                                                    </span>
                                                </div>
                                            </td>
                                        )}
                                        <td>
                                            <div className="flex gap-5 justify-center">
                                                <button onClick={() => editPerson(p)} className="text-info hover:scale-110 transition-transform">
                                                    <Edit2 size={16} />
                                                </button>
                                                <button onClick={() => handleDeletePerson(p.id)} className="text-danger hover:scale-110 transition-transform">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>
            <div className="mb-20"></div>
        </div>
    );
};

export default Projects;
