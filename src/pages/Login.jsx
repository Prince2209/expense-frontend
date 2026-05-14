import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import Spinner from '../components/common/Spinner';
import { useAuth } from '../context/AuthContext';
import { Wallet, Eye, EyeOff, AlertCircle, LogIn } from 'lucide-react';

const Login = () => {
    const [role, setRole] = useState('user');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    
    // UI states
    const [isLoading, setIsLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    const { login } = useAuth();
    const navigate = useNavigate();

    const validateForm = () => {
        if (!email.trim() || !password.trim()) {
            setErrorMsg("Please fill in both email and password.");
            return false;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setErrorMsg("Please enter a valid email address.");
            return false;
        }
        setErrorMsg(''); // Clear error if validation passes
        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateForm()) return;

        setIsLoading(true);
        setErrorMsg('');

        try {
            await login(email, password, role);
            if (role === 'admin') {
                navigate('/admin/dashboard');
            } else {
                navigate('/');
            }
        } catch (error) {
            setErrorMsg(error.message || "Invalid credentials. Please try again or sign up.");
            // Slight delay before giving option to sign up makes UI feel more deliberate
            setTimeout(() => {
                if (error.message && error.message.toLowerCase().includes('not found')) {
                     navigate('/signup', { state: { email, password } });
                }
            }, 2500);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="auth-container">
            {/* Left Side: Visual */}
            <div className="auth-visual">
                <div className="visual-overlay"></div>
                <div className="visual-circles">
                    <div className="circle circle-1"></div>
                    <div className="circle circle-2"></div>
                    <div className="circle circle-3"></div>
                </div>

                <div className="visual-text fade-in-up">
                    <div className="visual-icon pulse-animation">
                        <Wallet size={48} strokeWidth={1.5} color="#fff" />
                    </div>
                    <h1>Track. Manage. Grow.</h1>
                    <p>Expenzo Financial provides an all-in-one unified dashboard to streamline your business finances, track active projects, and generate professional reports effortlessly.</p>
                </div>
            </div>

            {/* Right Side: Form */}
            <div className="auth-content">
                <div className="auth-card fade-in">
                    <div className="auth-header">
                        <div className="mobile-logo">
                            <Wallet size={36} color="var(--primary)" />
                        </div>
                        <h2>Welcome Back</h2>
                        <p>Securely login to your Expenzo account</p>
                    </div>

                    <form onSubmit={handleSubmit} className="auth-form" noValidate>
                        
                        {/* Error Banner */}
                        {errorMsg && (
                            <div className="auth-alert error slide-down">
                                <AlertCircle size={20} />
                                <span>{errorMsg}</span>
                            </div>
                        )}

                        <div className="form-group floating-label-group">
                            <Input
                                label="Email Address"
                                type="email"
                                placeholder="name@company.com"
                                value={email}
                                onChange={(e) => {
                                    setEmail(e.target.value);
                                    if(errorMsg) setErrorMsg(''); // Clear error on edit
                                }}
                                className="form-input"
                                disabled={isLoading}
                                autoFocus
                            />
                        </div>

                        <div className="form-group password-group floating-label-group">
                            <Input
                                label="Password"
                                type={showPassword ? 'text' : 'password'}
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => {
                                    setPassword(e.target.value);
                                    if(errorMsg) setErrorMsg('');
                                }}
                                className="form-input pr-10"
                                disabled={isLoading}
                            />
                            <button 
                                type="button" 
                                className="password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                                tabIndex="-1"
                                aria-label="Toggle password visibility"
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                        
                        <div className="auth-extras flex justify-between items-center mb-4">
                            <label className="remember-me">
                                <input type="checkbox" className="custom-checkbox" />
                                <span className="text-sm">Remember me</span>
                            </label>
                            <a href="#" className="forgot-password text-sm text-primary hover-underline">Forgot Password?</a>
                        </div>

                        <div className="role-selector">
                            <p className="role-label text-sm text-muted mb-2">Login As:</p>
                            <div className="role-options-wrapper">
                                <label className={`role-option ${role === 'user' ? 'active' : ''}`}>
                                    <input
                                        type="radio"
                                        name="role"
                                        value="user"
                                        checked={role === 'user'}
                                        onChange={() => setRole('user')}
                                        disabled={isLoading}
                                        style={{ display: 'none' }}
                                    />
                                    <span>User</span>
                                </label>
                                <label className={`role-option ${role === 'admin' ? 'active' : ''}`}>
                                    <input
                                        type="radio"
                                        name="role"
                                        value="admin"
                                        checked={role === 'admin'}
                                        onChange={() => setRole('admin')}
                                        disabled={isLoading}
                                        style={{ display: 'none' }}
                                    />
                                    <span>Admin</span>
                                </label>
                            </div>
                        </div>

                        <Button 
                            type="submit" 
                            className="btn-primary auth-submit-btn" 
                            disabled={isLoading}
                            style={{ width: '100%', position: 'relative', marginTop: '1rem' }}
                        >
                            {isLoading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <Spinner size="sm" /> 
                                    Authenticating...
                                </span>
                            ) : (
                                <span className="flex items-center justify-center gap-2">
                                    <LogIn size={20} />
                                    Sign In securely
                                </span>
                            )}
                        </Button>
                    </form>

                    <div className="auth-footer">
                        <p>Don't have an account? <Link to="/signup" className="text-primary hover-underline fw-bold">Sign up today</Link></p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
