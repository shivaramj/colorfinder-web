import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

export interface User {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

export interface CapturedColor {
  hex: string;
  time: string;
}

export interface UploadedUiImage {
  id: string;
  name: string;
  score: number;
  date: string;
  dataUrl: string;
  breakdown?: {
    contrast: number;
    harmony: number;
    balance: number;
    clarity: number;
  };
}

interface StoredAccount {
  id: number;
  name: string;
  email: string;
  password: string;
  created_at: string;
}

interface AppContextValue {
  user: User | null;
  login: (email: string, password: string) => { success: boolean; error?: string };
  signup: (name: string, email: string, password: string) => { success: boolean; error?: string };
  resetPassword: (email: string, newPassword: string) => { success: boolean; error?: string };
  logout: () => void;
  capturedColors: CapturedColor[];
  saveCapturedColor: (hex: string) => void;
  recentColors: string[];
  addRecentColor: (hex: string) => void;
  uploadedImages: UploadedUiImage[];
  saveUploadedImage: (img: Omit<UploadedUiImage, 'id'>) => void;
  toast: string | null;
  showToast: (msg: string) => void;
  copyHex: (text: string, label?: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const STORAGE_KEYS = {
  USER: 'cf_user_prefs',
  ACCOUNTS: 'cf_accounts_db',
  CAPTURED: 'cf_color_history',
  RECENT: 'cf_recent_colors',
  UI_IMAGES: 'cf_ui_history',
};

const DEFAULT_CAPTURED: CapturedColor[] = [
  { hex: '#6750A4', time: '10:45 AM' },
  { hex: '#1F6534', time: 'YESTERDAY' },
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.USER);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [capturedColors, setCapturedColors] = useState<CapturedColor[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.CAPTURED);
      return raw ? JSON.parse(raw) : DEFAULT_CAPTURED;
    } catch {
      return DEFAULT_CAPTURED;
    }
  });

  const [recentColors, setRecentColors] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.RECENT);
      return raw ? JSON.parse(raw) : ['#3B82F6', '#8B5CF6', '#EC4899', '#13C8EC', '#33FFC4'];
    } catch {
      return ['#3B82F6', '#8B5CF6', '#EC4899'];
    }
  });

  const [uploadedImages, setUploadedImages] = useState<UploadedUiImage[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.UI_IMAGES);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  const copyHex = useCallback(
    (text: string, label?: string) => {
      navigator.clipboard?.writeText(text).catch(() => {});
      showToast(label ?? `${text} copied to clipboard`);
    },
    [showToast]
  );

  const getAccounts = (): StoredAccount[] => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.ACCOUNTS);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    const seed: StoredAccount[] = [
      {
        id: 1,
        name: 'Johnson',
        email: 'designer@example.com',
        password: 'password123',
        created_at: new Date().toISOString(),
      },
    ];
    localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(seed));
    return seed;
  };

  const login = useCallback((email: string, password: string) => {
    const accounts = getAccounts();
    const found = accounts.find(
      (a) => a.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (found && found.password === password) {
      const u: User = {
        id: found.id,
        name: found.name,
        email: found.email,
        created_at: found.created_at,
      };
      setUser(u);
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(u));
      return { success: true };
    }
    // Allow demo login if email & password >= 6 chars and not mismatched with existing account
    if (!found && password.length >= 4) {
      const nameFromEmail = email.split('@')[0] || 'Designer';
      const formattedName = nameFromEmail.charAt(0).toUpperCase() + nameFromEmail.slice(1);
      const u: User = {
        id: Date.now(),
        name: formattedName,
        email: email.trim(),
        created_at: new Date().toISOString(),
      };
      setUser(u);
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(u));
      return { success: true };
    }
    return { success: false, error: 'Invalid credentials' };
  }, []);

  const signup = useCallback((name: string, email: string, password: string) => {
    const accounts = getAccounts();
    const exists = accounts.some(
      (a) => a.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (exists) {
      return { success: false, error: 'An account with this email already exists' };
    }
    const newAcc: StoredAccount = {
      id: Date.now(),
      name: name.trim(),
      email: email.trim(),
      password,
      created_at: new Date().toISOString(),
    };
    const updated = [...accounts, newAcc];
    localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(updated));
    const u: User = {
      id: newAcc.id,
      name: newAcc.name,
      email: newAcc.email,
      created_at: newAcc.created_at,
    };
    setUser(u);
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(u));
    return { success: true };
  }, []);

  const resetPassword = useCallback((email: string, newPassword: string) => {
    const accounts = getAccounts();
    const idx = accounts.findIndex(
      (a) => a.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (idx === -1) {
      // Create/allow reset gracefully for demo UX
      const nameFromEmail = email.split('@')[0] || 'Designer';
      accounts.push({
        id: Date.now(),
        name: nameFromEmail.charAt(0).toUpperCase() + nameFromEmail.slice(1),
        email: email.trim(),
        password: newPassword,
        created_at: new Date().toISOString(),
      });
    } else {
      accounts[idx].password = newPassword;
    }
    localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(accounts));
    return { success: true };
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEYS.USER);
  }, []);

  const formatTimestamp = () => {
    const now = new Date();
    return now
      .toLocaleString('en-US', {
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      })
      .toUpperCase();
  };

  const addRecentColor = useCallback((hex: string) => {
    const norm = hex.toUpperCase();
    setRecentColors((prev) => {
      const next = [norm, ...prev.filter((c) => c !== norm)].slice(0, 24);
      localStorage.setItem(STORAGE_KEYS.RECENT, JSON.stringify(next));
      return next;
    });
  }, []);

  const saveCapturedColor = useCallback(
    (hex: string) => {
      const norm = hex.toUpperCase();
      const entry: CapturedColor = { hex: norm, time: formatTimestamp() };
      setCapturedColors((prev) => {
        const next = [entry, ...prev];
        localStorage.setItem(STORAGE_KEYS.CAPTURED, JSON.stringify(next));
        return next;
      });
      addRecentColor(norm);
      showToast(`Color saved: ${norm}`);
    },
    [addRecentColor, showToast]
  );

  const saveUploadedImage = useCallback(
    (img: Omit<UploadedUiImage, 'id'>) => {
      const entry: UploadedUiImage = { ...img, id: String(Date.now()) };
      setUploadedImages((prev) => {
        const next = [entry, ...prev];
        try {
          localStorage.setItem(STORAGE_KEYS.UI_IMAGES, JSON.stringify(next));
        } catch {
          // Handle quota gracefully
        }
        return next;
      });
      showToast('Analysis saved to history');
    },
    [showToast]
  );

  return (
    <AppContext.Provider
      value={{
        user,
        login,
        signup,
        resetPassword,
        logout,
        capturedColors,
        saveCapturedColor,
        recentColors,
        addRecentColor,
        uploadedImages,
        saveUploadedImage,
        toast,
        showToast,
        copyHex,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
