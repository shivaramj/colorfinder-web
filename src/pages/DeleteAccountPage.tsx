import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

const API_BASE = import.meta.env.VITE_API_URL || '';

export const DeleteAccountPage: React.FC = () => {
  const { user, logout, showToast } = useApp();
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      showToast('Enter your email and password');
      return;
    }
    setSubmitting(true);
    try {
      const resp = await fetch(`${API_BASE}/api/delete_account.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await resp.json().catch(() => null);
      if (resp.ok && data?.success) {
        if (user && user.email.toLowerCase() === email.trim().toLowerCase()) {
          logout();
        }
        setDone(true);
        showToast('Account and all data deleted');
      } else {
        showToast(data?.error || 'Unable to delete account');
      }
    } catch {
      showToast('Cannot connect to server');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white px-6 py-8 flex flex-col items-center justify-center">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-3 mb-6">
          <Link
            to="/login"
            className="w-10 h-10 rounded-full bg-[#121214] border border-white/10 flex items-center justify-center text-white hover:bg-white/10"
            aria-label="Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-xl font-medium">Delete Account</h1>
        </div>

        <div className="cf-card p-6">
          {done ? (
            <div className="space-y-4 text-center py-4">
              <div className="text-lg font-medium text-white">Account Deleted</div>
              <p className="text-sm text-[#888888]">
                Your Color Finder account, saved colors, and uploaded UI images have been permanently removed.
              </p>
              <Link to="/login" className="inline-block px-6 py-3 cf-btn-primary text-sm">
                Return to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleDelete} className="space-y-4">
              <p className="text-sm text-[#999999] leading-relaxed">
                This permanently deletes your Color Finder account along with all saved colors and uploaded UI
                images. This action cannot be undone.
              </p>
              <div className="cf-input-box p-4">
                <label className="cf-label block mb-1.5" htmlFor="del-email">
                  EMAIL
                </label>
                <input
                  id="del-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-transparent text-white text-sm placeholder-[#444444] focus:outline-none"
                />
              </div>
              <div className="cf-input-box p-4">
                <label className="cf-label block mb-1.5" htmlFor="del-password">
                  PASSWORD
                </label>
                <input
                  id="del-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Confirm your password"
                  className="w-full bg-transparent text-white text-sm placeholder-[#444444] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full h-14 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-medium text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <Trash2 className="w-4 h-4" />
                {submitting ? 'Deleting...' : 'Permanently Delete Account'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
