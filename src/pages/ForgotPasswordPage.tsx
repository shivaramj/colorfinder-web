import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const { resetPassword, showToast } = useApp();

  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      showToast('Email is required');
      return;
    }
    if (!newPassword) {
      showToast('Password is required');
      return;
    }
    if (newPassword.length < 6) {
      showToast('Password must be at least 6 characters');
      return;
    }

    const res = await resetPassword(email, newPassword);
    if (res.success) {
      showToast('Password reset successfully!');
      navigate('/login');
    } else {
      showToast(res.error || 'Failed to reset password');
    }
  };

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-between px-6 py-8">
      <div className="w-full max-w-md flex-1 flex flex-col">
        {/* Header */}
        <div className="relative flex items-center justify-center h-12">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="absolute left-0 text-white hover:opacity-75 cursor-pointer"
            aria-label="Back"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-lg font-medium text-white">Forgot Password</h1>
        </div>

        <div className="mt-12">
          <h2 className="text-[32px] font-light text-white">Reset access</h2>
          <p className="mt-3 text-sm text-[#555555] leading-relaxed">
            Enter your email to reset your password. We&apos;ll update your credentials so you can get back into your account.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-10 space-y-4">
          <div className="cf-input-box p-5">
            <label className="cf-label block mb-1.5" htmlFor="fp-email">
              EMAIL
            </label>
            <input
              id="fp-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="designer@example.com"
              className="w-full bg-transparent text-white text-base placeholder-[#333333] focus:outline-none"
            />
          </div>

          <div className="cf-input-box p-5">
            <label className="cf-label block mb-1.5" htmlFor="fp-password">
              NEW PASSWORD
            </label>
            <div className="flex items-center gap-3">
              <input
                id="fp-password"
                type={showPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="........"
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

          <button type="submit" className="w-full h-16 mt-8 cf-btn-primary text-lg cursor-pointer">
            Reset Password
          </button>
        </form>
      </div>

      <div className="pb-4 pt-8">
        <Link to="/login" className="text-sm text-[#555555] hover:text-white transition-colors">
          Back to Login
        </Link>
      </div>
    </div>
  );
};
