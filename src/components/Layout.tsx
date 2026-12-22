import React from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Home, Pipette, Sparkles, MessageSquareText, User } from 'lucide-react';

const TABS = [
  { id: 'home', path: '/app/home', label: 'Home', icon: Home },
  { id: 'picker', path: '/app/picker', label: 'Picker', icon: Pipette },
  { id: 'ui-score', path: '/app/ui-score', label: 'UI Score', icon: Sparkles },
  { id: 'lookup', path: '/app/lookup', label: 'Lookup', icon: MessageSquareText },
  { id: 'profile', path: '/app/profile', label: 'Profile', icon: User },
];

export const Layout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Hide bottom bar on full-screen camera view just like CameraFragment.java
  const hideNav = location.pathname.startsWith('/app/picker/camera');

  const isTabActive = (tabPath: string) => {
    if (tabPath === '/app/home') {
      return (
        location.pathname === '/app/home' ||
        location.pathname.startsWith('/app/tools/')
      );
    }
    if (tabPath === '/app/picker') {
      return location.pathname.startsWith('/app/picker');
    }
    if (tabPath === '/app/profile') {
      return (
        location.pathname === '/app/profile' ||
        location.pathname === '/app/uploaded-images' ||
        location.pathname === '/app/captured-colors'
      );
    }
    return location.pathname === tabPath;
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center">
      <main
        className={`w-full max-w-xl flex-1 ${
          hideNav ? 'pb-0' : 'pb-28'
        } min-h-screen`}
      >
        <Outlet />
      </main>

      {!hideNav && (
        <nav
          aria-label="Primary Navigation"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 w-[calc(100%-32px)] max-w-[460px] h-[72px] bg-[#141416]/95 backdrop-blur-xl border border-white/10 rounded-[32px] px-2 flex items-center justify-around shadow-[0_16px_48px_rgba(0,0,0,0.85)] z-40"
        >
          {TABS.map((tab) => {
            const active = isTabActive(tab.path);
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => navigate(tab.path)}
                title={tab.label}
                aria-label={tab.label}
                className="flex-1 h-full flex items-center justify-center cursor-pointer group focus:outline-none"
              >
                <div
                  className={`w-12 h-8 rounded-full flex items-center justify-center transition-all duration-200 ${
                    active
                      ? 'bg-white text-black shadow-md'
                      : 'bg-transparent text-white group-hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-5 h-5" strokeWidth={active ? 2.2 : 1.8} />
                </div>
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
};
