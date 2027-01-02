import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export const PrivacyPolicyPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-black text-white px-6 py-8">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Link
            to="/login"
            className="w-10 h-10 rounded-full bg-[#121214] border border-white/10 flex items-center justify-center text-white hover:bg-white/10"
            aria-label="Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-2xl font-medium">Privacy Policy — Color Finder</h1>
        </div>

        <div className="cf-card p-6 space-y-5 text-sm text-[#CCCCCC] leading-relaxed">
          <p className="text-xs text-[#777777]">Effective Date: December 25, 2026</p>

          <section>
            <h2 className="text-white font-semibold mb-1">1. Information We Collect</h2>
            <p>
              When you create an account or use Color Finder, we collect your name, email address,
              encrypted password hash, saved hex color values, and any UI screenshots you explicitly
              upload for scoring.
            </p>
          </section>

          <section>
            <h2 className="text-white font-semibold mb-1">2. Camera &amp; Image Processing</h2>
            <p>
              Color Finder requests Camera permission solely for real-time on-device color detection.
              Live camera frames are processed locally on your device and are not uploaded to our servers.
              UI score analysis runs on-device using TensorFlow Lite, and images are only uploaded when
              saved to your personal history.
            </p>
          </section>

          <section>
            <h2 className="text-white font-semibold mb-1">3. Data Storage &amp; Security</h2>
            <p>
              All network communication between the Color Finder app, website, and backend server is
              encrypted in transit via HTTPS. Passwords are stored using secure one-way hashing. Your saved
              colors and uploaded images are isolated per user account and are not sold or shared with
              third parties.
            </p>
          </section>

          <section>
            <h2 className="text-white font-semibold mb-1">4. Account &amp; Data Deletion</h2>
            <p>
              You can permanently delete your account and all associated colors and uploaded images at any
              time inside the app (Profile → Delete Account) or on our{' '}
              <Link to="/delete-account" className="text-[#3B82F6] underline">
                Account Deletion page
              </Link>
              .
            </p>
          </section>

          <section>
            <h2 className="text-white font-semibold mb-1">5. Contact</h2>
            <p>
              For privacy questions or support, contact{' '}
              <a href="mailto:colorfinderapk25@gmail.com" className="text-[#3B82F6] underline">
                colorfinderapk25@gmail.com
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
