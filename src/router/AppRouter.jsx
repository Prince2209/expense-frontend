import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from '../layout/MainLayout';
import AdminLayout from '../layout/AdminLayout';
import Login from '../pages/Login';
import Signup from '../pages/Signup';
import Dashboard from '../pages/Dashboard';
import Expenses from '../pages/Expenses';
import Incomes from '../pages/Incomes';
import Projects from '../pages/Projects';
import Reports from '../pages/Reports';
import Categories from '../pages/Categories';
import UserDetails from '../pages/admin/UserDetails';
import UserProfile from '../pages/admin/UserProfile';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRole }) => {
    const { user } = useAuth();
    if (!user) return <Navigate to="/login" replace />;
    if (allowedRole && user.role !== allowedRole) return <Navigate to="/" replace />;
    return children;
};

const AppRouter = () => {
    return (
        <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* User Routes */}
            <Route path="/" element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
                <Route index element={<Dashboard />} />
                <Route path="expenses" element={<Expenses />} />
                <Route path="incomes" element={<Incomes />} />
                <Route path="categories" element={<Categories />} />
                <Route path="projects" element={<Projects />} />
                <Route path="reports" element={<Reports />} />
            </Route>

            {/* Admin Routes */}
            <Route path="/admin" element={<ProtectedRoute allowedRole="admin"><AdminLayout /></ProtectedRoute>}>
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="users" element={<UserDetails />} />
                <Route path="users/:id" element={<UserProfile />} />
                <Route path="expenses" element={<Expenses />} />
                <Route path="incomes" element={<Incomes />} />
                <Route path="categories" element={<Categories />} />
                <Route path="projects" element={<Projects />} />
                <Route path="reports" element={<Reports />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
};

export default AppRouter;
