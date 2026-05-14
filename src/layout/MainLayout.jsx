import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    Wallet,
    TrendingUp,
    FolderKanban,
    PieChart,
    LogOut,
    Tags,
    Settings,
    Shield
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const MainLayout = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navItems = [
        { name: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> },
        { name: 'Expenses', path: '/expenses', icon: <Wallet size={20} /> },
        { name: 'Income', path: '/incomes', icon: <TrendingUp size={20} /> },
        { name: 'Categories', path: '/categories', icon: <Tags size={20} /> },
        { name: 'Projects', path: '/projects', icon: <FolderKanban size={20} /> },
        { name: 'Reports', path: '/reports', icon: <PieChart size={20} /> },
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
                    <p className="nav-label">Menu</p>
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
                            <div className="user-avatar">
                                {user?.name?.charAt(0).toUpperCase() || 'U'}
                            </div>
                            <div className="status-indicator"></div>
                        </div>
                        <div className="user-info">
                            <p className="user-name">{user?.UserName || user?.name || 'User'}</p>
                            <p className="user-role">{user?.role || 'Member'}</p>
                        </div>
                    </div>
                    
                    <div className="footer-actions">
                        {user?.role === 'admin' && (
                            <button onClick={() => navigate('/admin/dashboard')} className="admin-quick-btn">
                                <Shield size={14} /> Control Hub
                            </button>
                        )}
                        <button onClick={handleLogout} className="logout-btn">
                            <LogOut size={16} />
                            <span>Sign Out</span>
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

export default MainLayout;
