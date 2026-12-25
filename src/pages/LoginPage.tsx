import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, showToast } = useApp();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      showToast('Enter email and password');
      return;
    }
    const res = await login(email, password);
    if (res.success) {
      navigate('/app/home', { replace: true });
    } else {
      showToast(res.error || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-between px-6 py-8">
      <div className="w-full max-w-md flex-1 flex flex-col justify-center">
        <h1 className="text-[28px] font-medium text-white text-center mb-14">Login</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="cf-input-box p-5">
            <label className="cf-label block mb-1.5" htmlFor="login-email">
              EMAIL
            </label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="designer@example.com"
              className="w-full bg-transparent text-white text-base placeholder-[#333333] focus:outline-none"
            />
          </div>

          <div className="cf-input-box p-5">
            <label className="cf-label block mb-1.5" htmlFor="login-password">
              PASSWORD
            </label>
            <div className="flex items-center gap-3">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full bg-transparent text-white text-base placeholder-[#333333] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="text-white/40 hover:text-white/80 transition-colors cursor-pointer"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <Link
              to="/forgot-password"
              className="text-xs text-[#555555] hover:text-white/80 transition-colors"
            >
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            className="w-full h-16 mt-10 cf-btn-primary text-lg cursor-pointer"
          >
            Login
          </button>
        </form>
      </div>

      <div className="pb-4 pt-8 text-sm flex flex-col items-center gap-2">
        <div>
          <span className="text-[#555555]">New here? </span>
          <Link to="/signup" className="text-white font-semibold hover:underline">
            Sign up now
          </Link>
        </div>
        <Link to="/privacy-policy" className="text-xs text-[#666666] hover:text-white/80 underline">
          Privacy Policy
        </Link>
      </div>
    </div>
  );
};
