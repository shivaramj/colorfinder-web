import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

export interface User {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

export interface CapturedColor {
  id?: number;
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

interface AppContextValue {
  user: User | null;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  resetPassword: (email: string, newPassword: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  capturedColors: CapturedColor[];
  saveCapturedColor: (hex: string) => void;
  deleteCapturedColor: (index: number, id?: number) => void;
  recentColors: string[];
  addRecentColor: (hex: string) => void;
  uploadedImages: UploadedUiImage[];
  saveUploadedImage: (img: Omit<UploadedUiImage, 'id'>) => void;
  deleteUploadedImage: (id: string) => void;
  toast: string | null;
  showToast: (msg: string) => void;
  copyHex: (text: string, label?: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const API_BASE = import.meta.env.VITE_API_URL || '';

const STORAGE_KEYS = {
  USER: 'cf_user_prefs',
  CAPTURED: 'cf_color_history',
  RECENT: 'cf_recent_colors',
  UI_IMAGES: 'cf_ui_history',
};

const DEFAULT_RECENT = ['#3B82F6', '#8B5CF6', '#EC4899', '#13C8EC', '#33FFC4'];

const userKey = (base: string, userId?: number | null) =>
  userId ? `${base}_${userId}` : base;

function readUserJson<T>(base: string, userId: number | null | undefined, fallback: T): T {
  try {
    const raw = localStorage.getItem(userKey(base, userId));
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.USER);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [capturedColors, setCapturedColors] = useState<CapturedColor[]>(() =>
    user ? readUserJson(STORAGE_KEYS.CAPTURED, user.id, []) : []
  );

  const [recentColors, setRecentColors] = useState<string[]>(() =>
    user ? readUserJson(STORAGE_KEYS.RECENT, user.id, DEFAULT_RECENT) : DEFAULT_RECENT
  );

  const [uploadedImages, setUploadedImages] = useState<UploadedUiImage[]>(() =>
    user ? readUserJson(STORAGE_KEYS.UI_IMAGES, user.id, []) : []
  );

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

  const syncFromPhpBackend = useCallback(async (userId: number) => {
    try {
      const [colorsResp, imagesResp] = await Promise.all([
        fetch(`${API_BASE}/api/get_colors.php?user_id=${encodeURIComponent(userId)}`),
        fetch(`${API_BASE}/api/get_ui_images.php?user_id=${encodeURIComponent(userId)}`),
      ]);
      if (colorsResp.ok) {
        const cData = await colorsResp.json();
        if (cData?.success && Array.isArray(cData.colors)) {
          const mapped: CapturedColor[] = cData.colors.map((c: { id?: number; hex: string; time?: string }) => ({
            id: c.id ? Number(c.id) : undefined,
            hex: String(c.hex || '#000000').toUpperCase(),
            time: c.time || 'RECENT',
          }));
          setCapturedColors(mapped);
          localStorage.setItem(userKey(STORAGE_KEYS.CAPTURED, userId), JSON.stringify(mapped));
        }
      }
      if (imagesResp.ok) {
        const iData = await imagesResp.json();
        if (iData?.success && Array.isArray(iData.images)) {
          const mappedImgs: UploadedUiImage[] = iData.images.map(
            (img: { id?: number | string; name?: string; score?: number; date?: string; url?: string; path?: string }) => ({
              id: String(img.id ?? Date.now()),
              name: img.name || 'UI Screen',
              score: Number(img.score ?? 0),
              date: img.date || '',
              dataUrl: img.url || img.path || '',
            })
          );
          setUploadedImages(mappedImgs);
          try {
            localStorage.setItem(userKey(STORAGE_KEYS.UI_IMAGES, userId), JSON.stringify(mappedImgs));
          } catch {
            // Handle quota gracefully
          }
        }
      }
    } catch {
      // Offline: keep user-scoped localStorage data
    }
  }, []);

  useEffect(() => {
    if (user) {
      setCapturedColors(readUserJson(STORAGE_KEYS.CAPTURED, user.id, []));
      setRecentColors(readUserJson(STORAGE_KEYS.RECENT, user.id, DEFAULT_RECENT));
      setUploadedImages(readUserJson(STORAGE_KEYS.UI_IMAGES, user.id, []));
      syncFromPhpBackend(user.id);
    } else {
      setCapturedColors([]);
      setRecentColors(DEFAULT_RECENT);
      setUploadedImages([]);
    }
  }, [user, syncFromPhpBackend]);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const resp = await fetch(`${API_BASE}/api/login.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await resp.json().catch(() => null);
      if (resp.ok && data?.success && data.user) {
        const u: User = {
          id: Number(data.user.id),
          name: data.user.name || email.split('@')[0],
          email: data.user.email || email.trim(),
          created_at: data.user.created_at || new Date().toISOString(),
        };
        setUser(u);
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(u));
        return { success: true };
      }
      if (resp.status >= 500) {
        return { success: false, error: data?.error || 'PHP backend database error' };
      }
      return { success: false, error: data?.error || 'Invalid credentials' };
    } catch {
      return { success: false, error: 'Cannot connect to PHP backend server' };
    }
  }, []);

  const signup = useCallback(async (name: string, email: string, password: string) => {
    try {
      const resp = await fetch(`${API_BASE}/api/signup.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), password }),
      });
      const data = await resp.json().catch(() => null);
      if (resp.ok && data?.success && data.user) {
        const u: User = {
          id: Number(data.user.id),
          name: data.user.name || name.trim(),
          email: data.user.email || email.trim(),
          created_at: data.user.created_at || new Date().toISOString(),
        };
        setUser(u);
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(u));
        return { success: true };
      }
      if (resp.status >= 500) {
        return { success: false, error: data?.error || 'PHP backend database error' };
      }
      return { success: false, error: data?.error || 'Signup failed' };
    } catch {
      return { success: false, error: 'Cannot connect to PHP backend server' };
    }
  }, []);

  const resetPassword = useCallback(async (email: string, newPassword: string) => {
    try {
      const resp = await fetch(`${API_BASE}/api/forgot_password.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), new_password: newPassword }),
      });
      const data = await resp.json().catch(() => null);
      if (resp.ok && data?.success) {
        return { success: true };
      }
      if (resp.status >= 500) {
        return { success: false, error: data?.error || 'PHP backend database error' };
      }
      return { success: false, error: data?.error || 'Password reset failed' };
    } catch {
      return { success: false, error: 'Cannot connect to PHP backend server' };
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setCapturedColors([]);
    setRecentColors(DEFAULT_RECENT);
    setUploadedImages([]);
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

  const addRecentColor = useCallback(
    (hex: string) => {
      const norm = hex.toUpperCase();
      setRecentColors((prev) => {
        const next = [norm, ...prev.filter((c) => c !== norm)].slice(0, 24);
        localStorage.setItem(userKey(STORAGE_KEYS.RECENT, user?.id), JSON.stringify(next));
        return next;
      });
    },
    [user?.id]
  );

  const saveCapturedColor = useCallback(
    (hex: string) => {
      const norm = hex.toUpperCase();
      const timeStr = formatTimestamp();
      const entry: CapturedColor = { hex: norm, time: timeStr };
      setCapturedColors((prev) => {
        const next = [entry, ...prev];
        localStorage.setItem(userKey(STORAGE_KEYS.CAPTURED, user?.id), JSON.stringify(next));
        return next;
      });
      addRecentColor(norm);
      showToast(`Color saved: ${norm}`);

      fetch(`${API_BASE}/api/save_color.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hex: norm, time: timeStr, user_id: user?.id ?? null }),
      }).catch(() => {});
    },
    [addRecentColor, showToast, user?.id]
  );

  const saveUploadedImage = useCallback(
    (img: Omit<UploadedUiImage, 'id'>) => {
      const entry: UploadedUiImage = { ...img, id: String(Date.now()) };
      setUploadedImages((prev) => {
        const next = [entry, ...prev];
        try {
          localStorage.setItem(userKey(STORAGE_KEYS.UI_IMAGES, user?.id), JSON.stringify(next));
        } catch {
          // Handle quota gracefully
        }
        return next;
      });
      showToast('Analysis saved to history');

      if (img.dataUrl) {
        fetch(`${API_BASE}/api/upload_ui.php`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            image_base64: img.dataUrl,
            score: img.score,
            name: img.name,
            user_id: user?.id ?? null,
          }),
        }).catch(() => {});
      }
    },
    [showToast, user]
  );

  const deleteCapturedColor = useCallback(
    (index: number, id?: number) => {
      setCapturedColors((prev) => {
        const next = prev.filter((_, i) => i !== index);
        localStorage.setItem(userKey(STORAGE_KEYS.CAPTURED, user?.id), JSON.stringify(next));
        return next;
      });
      showToast('Color removed');
      if (id) {
        fetch(`${API_BASE}/api/delete_color.php`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id, user_id: user?.id ?? null }),
        }).catch(() => {});
      }
    },
    [showToast, user?.id]
  );

  const deleteUploadedImage = useCallback(
    (id: string) => {
      setUploadedImages((prev) => {
        const next = prev.filter((item) => item.id !== id);
        try {
          localStorage.setItem(userKey(STORAGE_KEYS.UI_IMAGES, user?.id), JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
      showToast('Image removed');
      const numId = Number(id);
      if (Number.isFinite(numId) && numId > 0) {
        fetch(`${API_BASE}/api/delete_ui_image.php`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: numId, user_id: user?.id ?? null }),
        }).catch(() => {});
      }
    },
    [showToast, user?.id]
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
        deleteCapturedColor,
        recentColors,
        addRecentColor,
        uploadedImages,
        saveUploadedImage,
        deleteUploadedImage,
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
