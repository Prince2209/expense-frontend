import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
    Users,
    LogOut,
    Shield,
    LayoutDashboard,
    Wallet,
    TrendingUp,
    FolderKanban,
    PieChart,
    Tags,
    Settings
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const AdminLayout = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navItems = [
        { name: 'Dashboard', path: '/admin/dashboard', icon: <LayoutDashboard size={20} /> },
        { name: 'User Details', path: '/admin/users', icon: <Users size={20} /> },
        { name: 'Expenses', path: '/admin/expenses', icon: <Wallet size={20} /> },
        { name: 'Income', path: '/admin/incomes', icon: <TrendingUp size={20} /> },
        { name: 'Categories', path: '/admin/categories', icon: <Tags size={20} /> },
        { name: 'Projects', path: '/admin/projects', icon: <FolderKanban size={20} /> },
        { name: 'Reports', path: '/admin/reports', icon: <PieChart size={20} /> },
    ];

    return (
        <div className="app-layout">
            {/* Sidebar */}
            <aside className="sidebar">
                <div className="sidebar-header">
                    <div className="logo-icon">E</div>
                    <div className="logo-text">
                        <h1>Expenzo<span>.</span></h1>
                        <p>Financial Control</p>
                    </div>
                </div>

                <nav className="sidebar-nav">
                    <p className="nav-label">Management</p>
                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                        >
                            {item.icon}
                            <span>{item.name}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="sidebar-footer">
                    <div className="user-profile">
                        <div className="user-avatar-container">
                            <div className="user-avatar" style={{ background: 'var(--primary-gradient)' }}>
                                {user?.name?.charAt(0).toUpperCase() || 'A'}
                            </div>
                            <div className="status-indicator"></div>
                        </div>
                        <div className="user-info">
                            <p className="user-name">{user?.name || 'Administrator'}</p>
                            <p className="user-role">System Admin</p>
                        </div>
                    </div>

                    <div className="footer-actions">
                        <button onClick={handleLogout} className="logout-btn">
                            <LogOut size={16} />
                            <span>Secure Exit</span>
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <div className="main-content">
                <div className="fade-in">
                    <Outlet />
                </div>
            </div>
        </div>
    );
};

export default AdminLayout;
