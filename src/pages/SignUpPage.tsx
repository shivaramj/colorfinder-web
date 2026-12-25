import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const SignUpPage: React.FC = () => {
  const navigate = useNavigate();
  const { signup, showToast } = useApp();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      showToast('Enter your full name');
      return;
    }
    if (!email.trim()) {
      showToast('Enter your email');
      return;
    }
    if (!password) {
      showToast('Enter a password');
      return;
    }
    if (password !== confirmPassword) {
      showToast('Passwords do not match');
      return;
    }
    if (password.length < 6) {
      showToast('Password must be at least 6 characters');
      return;
    }

    const res = await signup(fullName, email, password);
    if (res.success) {
      showToast('Account created successfully!');
      navigate('/app/home', { replace: true });
    } else {
      showToast(res.error || 'Account creation failed');
    }
  };

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-between px-6 py-8">
      <div className="w-full max-w-md flex-1 flex flex-col">
        {/* Header */}
        <div className="relative flex items-center justify-center h-12 mb-6">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="absolute left-0 text-white hover:opacity-75 cursor-pointer"
            aria-label="Back"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-xl font-medium text-white">Sign Up</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 flex-1 flex flex-col">
          <div className="cf-input-box p-5">
            <label className="cf-label block mb-1.5" htmlFor="signup-name">
              FULL NAME
            </label>
            <input
              id="signup-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="John Doe"
              className="w-full bg-transparent text-white text-base placeholder-[#333333] focus:outline-none"
            />
          </div>

          <div className="cf-input-box p-5">
            <label className="cf-label block mb-1.5" htmlFor="signup-email">
              EMAIL
            </label>
            <input
              id="signup-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="designer@example.com"
              className="w-full bg-transparent text-white text-base placeholder-[#333333] focus:outline-none"
            />
          </div>

          <div className="cf-input-box p-5">
            <label className="cf-label block mb-1.5" htmlFor="signup-password">
              PASSWORD
            </label>
            <div className="flex items-center gap-3">
              <input
                id="signup-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-transparent text-white text-base placeholder-[#333333] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="text-white/40 hover:text-white/80 cursor-pointer"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div className="cf-input-box p-5">
            <label className="cf-label block mb-1.5" htmlFor="signup-confirm">
              CONFIRM PASSWORD
            </label>
            <div className="flex items-center gap-3">
              <input
                id="signup-confirm"
                type={showConfirm ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-transparent text-white text-base placeholder-[#333333] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((s) => !s)}
                className="text-white/40 hover:text-white/80 cursor-pointer"
                aria-label="Toggle confirm password visibility"
              >
                {showConfirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div className="pt-6">
            <button type="submit" className="w-full h-16 cf-btn-primary text-lg cursor-pointer">
              Create Account
            </button>
          </div>
        </form>
      </div>

      <div className="pb-4 pt-6 text-sm flex flex-col items-center gap-2">
        <div>
          <span className="text-[#555555]">Already have an account? </span>
          <Link to="/login" className="text-white font-semibold hover:underline">
            Login
          </Link>
        </div>
        <Link to="/privacy-policy" className="text-xs text-[#666666] hover:text-white/80 underline">
          Privacy Policy
        </Link>
      </div>
    </div>
  );
};
