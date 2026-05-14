import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import Spinner from '../components/common/Spinner';
import { useAuth } from '../context/AuthContext';
import { Wallet, Eye, EyeOff, AlertCircle, CheckCircle2, UserPlus } from 'lucide-react';

const Signup = () => {
    const location = useLocation();
    
    // Form fields
    const [name, setName] = useState('');
    const [email, setEmail] = useState(location.state?.email || '');
    const [password, setPassword] = useState(location.state?.password || '');
    const [confirmPassword, setConfirmPassword] = useState('');
    
    // UI states
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    
    // Validation states
    const [errors, setErrors] = useState({});
    const [passwordStrength, setPasswordStrength] = useState(0);

    const { signup } = useAuth();
    const navigate = useNavigate();

    // Calculate password strength
    useEffect(() => {
        let strength = 0;
        if (password.length >= 8) strength += 25;
        if (password.match(/[A-Z]/)) strength += 25;
        if (password.match(/[0-9]/)) strength += 25;
        if (password.match(/[^A-Za-z0-9]/)) strength += 25;
        setPasswordStrength(strength);
        
        // Clear confirm password error if they match now
        if (errors.confirmPassword && password === confirmPassword && confirmPassword !== '') {
            setErrors(prev => ({ ...prev, confirmPassword: '' }));
        }
    }, [password, confirmPassword]);

    const validateForm = () => {
        const newErrors = {};
        
        if (!name.trim()) newErrors.name = "Full name is required";
        
        if (!email.trim()) {
            newErrors.email = "Email is required";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            newErrors.email = "Please enter a valid email address";
        }
        
        if (!password) {
            newErrors.password = "Password is required";
        } else if (password.length < 8) {
            newErrors.password = "Password must be at least 8 characters";
        }
        
        if (password !== confirmPassword) {
            newErrors.confirmPassword = "Passwords do not match";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateForm()) return;

        setIsLoading(true);
        setErrors({});

        try {
            await signup(name, email, password);
            navigate('/');
        } catch (error) {
            setErrors({ general: error.message || 'An error occurred during sign up. Please try again.' });
        } finally {
            setIsLoading(false);
        }
    };

    const getStrengthColor = () => {
        if (passwordStrength < 50) return 'var(--danger)';
        if (passwordStrength < 100) return 'var(--warning)';
        return 'var(--success)';
    };

    const getStrengthLabel = () => {
        if (password === '') return '';
        if (passwordStrength < 50) return 'Weak';
        if (passwordStrength < 100) return 'Good';
        return 'Strong';
    };

    return (
        <div className="auth-container">
            {/* Left Side: Visual */}
            <div className="auth-visual signup-visual">
                <div className="visual-overlay"></div>
                <div className="visual-circles">
                    <div className="circle circle-1"></div>
                    <div className="circle circle-2" style={{ background: 'rgba(249, 115, 22, 0.2)' }}></div>
                    <div className="circle circle-3" style={{ bottom: '20%', left: '10%', width: '150px', height: '150px' }}></div>
                </div>

                <div className="visual-text fade-in-up">
                    <div className="visual-icon pulse-animation">
                        <UserPlus size={48} strokeWidth={1.5} color="#fff" />
                    </div>
                    <h1>Join Expenzo Today.</h1>
                    <p>Start managing your personal and business finances with a tool designed specifically for efficiency and scale.</p>
                    
                    <ul className="visual-features mt-6 text-left" style={{ display: 'inline-block' }}>
                        <li className="flex items-center gap-3 mb-3 text-gray-200">
                            <CheckCircle2 size={20} color="var(--primary)" /> Integrated Expense Tracking
                        </li>
                        <li className="flex items-center gap-3 mb-3 text-gray-200">
                            <CheckCircle2 size={20} color="var(--primary)" /> Advanced Project Analytics
                        </li>
                        <li className="flex items-center gap-3 text-gray-200">
                            <CheckCircle2 size={20} color="var(--primary)" /> Instant Insightful Reports
                        </li>
                    </ul>
                </div>
            </div>

            {/* Right Side: Form */}
            <div className="auth-content">
                <div className="auth-card fade-in">
                    <div className="auth-header" style={{ marginBottom: '1.5rem' }}>
                        <div className="mobile-logo">
                            <Wallet size={36} color="var(--primary)" />
                        </div>
                        <h2>Create Account</h2>
                        <p>Sign up to start tracking your finances</p>
                    </div>

                    <form onSubmit={handleSubmit} className="auth-form" noValidate>
                        
                        {errors.general && (
                            <div className="auth-alert error slide-down">
                                <AlertCircle size={20} />
                                <span>{errors.general}</span>
                            </div>
                        )}

                        <div className="form-group floating-label-group">
                            <Input
                                label="Full Name"
                                placeholder="E.g., John Doe"
                                value={name}
                                onChange={(e) => {
                                    setName(e.target.value);
                                    if(errors.name) setErrors({...errors, name: ''});
                                }}
                                className={`form-input ${errors.name ? 'input-error' : ''}`}
                                error={errors.name}
                                disabled={isLoading}
                                autoFocus
                            />
                        </div>
                        
                        <div className="form-group floating-label-group">
                            <Input
                                label="Email Address"
                                type="email"
                                placeholder="name@company.com"
                                value={email}
                                onChange={(e) => {
                                    setEmail(e.target.value);
                                    if(errors.email) setErrors({...errors, email: ''});
                                }}
                                className={`form-input ${errors.email ? 'input-error' : ''}`}
                                error={errors.email}
                                disabled={isLoading}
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
                                    if(errors.password) setErrors({...errors, password: ''});
                                }}
                                className={`form-input pr-10 ${errors.password ? 'input-error' : ''}`}
                                error={errors.password}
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
                            
                            {/* Password Strength Meter */}
                            {password.length > 0 && (
                                <div className="password-strength-container mt-2">
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="text-xs text-muted">Password strength</span>
                                        <span className="text-xs fw-bold" style={{ color: getStrengthColor() }}>
                                            {getStrengthLabel()}
                                        </span>
                                    </div>
                                    <div className="strength-bar-bg">
                                        <div 
                                            className="strength-bar-fill transition-all" 
                                            style={{ 
                                                width: `${passwordStrength}%`,
                                                backgroundColor: getStrengthColor()
                                            }}
                                        ></div>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="form-group password-group floating-label-group">
                            <Input
                                label="Confirm Password"
                                type={showConfirmPassword ? 'text' : 'password'}
                                placeholder="••••••••"
                                value={confirmPassword}
                                onChange={(e) => {
                                    setConfirmPassword(e.target.value);
                                    if(errors.confirmPassword) setErrors({...errors, confirmPassword: ''});
                                }}
                                className={`form-input pr-10 ${errors.confirmPassword ? 'input-error' : ''}`}
                                error={errors.confirmPassword}
                                disabled={isLoading}
                            />
                            <button 
                                type="button" 
                                className="password-toggle"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                tabIndex="-1"
                                aria-label="Toggle confirm password visibility"
                            >
                                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>

                        <div className="terms-checkbox mb-4 mt-2">
                            <label className="flex items-start gap-2 cursor-pointer">
                                <input type="checkbox" className="custom-checkbox mt-1" required />
                                <span className="text-sm text-muted">
                                    I agree to the <a href="#" className="text-primary hover-underline">Terms of Service</a> and <a href="#" className="text-primary hover-underline">Privacy Policy</a>
                                </span>
                            </label>
                        </div>

                        <Button 
                            type="submit" 
                            className="btn-primary auth-submit-btn" 
                            disabled={isLoading}
                            style={{ width: '100%', position: 'relative' }}
                        >
                            {isLoading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <Spinner size="sm" /> 
                                    Creating Account...
                                </span>
                            ) : (
                                <span className="flex items-center justify-center gap-2">
                                    <UserPlus size={20} />
                                    Register Now
                                </span>
                            )}
                        </Button>
                    </form>

                    <div className="auth-footer mt-5">
                        <p>Already have an account? <Link to="/login" className="text-primary hover-underline fw-bold">Sign in here</Link></p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Signup;
