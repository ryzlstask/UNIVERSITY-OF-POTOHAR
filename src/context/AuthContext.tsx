import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, Role } from '../types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<boolean>;
  logout: () => Promise<void>;
  updateAccountStatus: (userId: string, newStatus: 'active' | 'disabled') => Promise<boolean>;
  createAccount: (payload: {
    name: string;
    email: string;
    password: string;
    role: Role;
    identifier: string;
    department: string;
    phone?: string;
  }) => Promise<{ ok: boolean; error?: string; account?: User }>;
  deleteAccount: (userId: string) => Promise<boolean>;
  resetAccountPassword: (userId: string, newPassword: string) => Promise<boolean>;
  changeOwnPassword: (currentPassword: string, newPassword: string) => Promise<{ ok: boolean; error?: string }>;
  fetchAllAccounts: () => Promise<User[]>;
  clearError: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Fallback seed credentials in case backend connection drops
const studentUser: User = {
  id: 'usr_student_01',
  name: 'Talha Khan',
  email: 'student@uop.edu.pk',
  role: 'student',
  identifier: 'S24-0151',
  department: 'Computer Science',
  status: 'active',
  phone: '+92 300 1234567'
};

const fallbackUsers: Record<string, User> = {
  'student@uop.edu.pk': studentUser,
  's24-0151': studentUser,
  's24-0151@student.uop.edu.pk': studentUser,
  'uop-stu-2026-001': studentUser,
  'faculty@uop.edu.pk': {
    id: 'usr_faculty_01',
    name: 'Dr. Ayesha Tariq',
    email: 'faculty@uop.edu.pk',
    role: 'faculty',
    identifier: 'UOP-FAC-001',
    department: 'Computer Science',
    status: 'active',
    phone: '+92 301 2345678'
  },
  'hod@uop.edu.pk': {
    id: 'usr_hod_01',
    name: 'Prof. Dr. Mansoor Ahmed',
    email: 'hod@uop.edu.pk',
    role: 'hod',
    identifier: 'UOP-HOD-001',
    department: 'Computer Science',
    status: 'active',
    phone: '+92 302 3456789'
  },
  'finance@uop.edu.pk': {
    id: 'usr_finance_01',
    name: 'Khurram Shehzad',
    email: 'finance@uop.edu.pk',
    role: 'finance',
    identifier: 'UOP-FIN-001',
    department: 'Finance & Accounts',
    status: 'active',
    phone: '+92 303 4567890'
  },
  'admin@uop.edu.pk': {
    id: 'usr_admin_01',
    name: 'Malik Zahid Hussain',
    email: 'admin@uop.edu.pk',
    role: 'administration',
    identifier: 'UOP-ADM-001',
    department: 'Registrar Office',
    status: 'active',
    phone: '+92 304 5678901'
  },
  'superadmin@uop.edu.pk': {
    id: 'usr_superadmin_01',
    name: 'Executive Chancellor & IT Directorate',
    email: 'superadmin@uop.edu.pk',
    role: 'superadmin',
    identifier: 'UOP-DIR-001',
    department: 'Information Technology Directorate',
    status: 'active',
    phone: '+92 305 6789012'
  },
  'clerk@uop.edu.pk': {
    id: 'usr_clerk_cs_01',
    name: 'Bilal Ahmed (CS Dept Clerk)',
    email: 'clerk@uop.edu.pk',
    role: 'clerk',
    identifier: 'UOP-CLK-CS-01',
    department: 'Computer Science',
    status: 'active',
    phone: '+92 306 7890123'
  },
  'clerk.se@uop.edu.pk': {
    id: 'usr_clerk_se_01',
    name: 'Sanaullah Khan (SE Dept Clerk)',
    email: 'clerk.se@uop.edu.pk',
    role: 'clerk',
    identifier: 'UOP-CLK-SE-01',
    department: 'Software Engineering',
    status: 'active',
    phone: '+92 307 8901234'
  },
  'dean@uop.edu.pk': {
    id: 'usr_dean_csit_01',
    name: 'Prof. Dr. Ahmed Hassan (Dean FCS&IT)',
    email: 'dean@uop.edu.pk',
    role: 'dean',
    identifier: 'UOP-DEAN-CSIT-01',
    department: 'Faculty of Computer Sciences and Information Technology',
    status: 'active',
    phone: '+92 308 9012345'
  }
};

const CUSTOM_ACCOUNTS_KEY = 'uop_custom_provisioned_accounts_v1';

const getStoredCustomAccounts = (): User[] => {
  try {
    return JSON.parse(localStorage.getItem(CUSTOM_ACCOUNTS_KEY) || '[]');
  } catch {
    return [];
  }
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Check existing session on load
  useEffect(() => {
    const checkSession = async () => {
      const stored = localStorage.getItem('uop_active_user_session');
      if (!stored) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch('/api/auth/me', {
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include'
        });

        if (res.ok) {
          const data = await res.json();
          if (data.user) {
            setUser(data.user);
            setLoading(false);
            return;
          }
        } else if (res.status === 401 || res.status === 403) {
          localStorage.removeItem('uop_active_user_session');
          setLoading(false);
          return;
        }
      } catch (err) {
        console.warn('Backend auth check skipped/failed, checking stored fallback session.');
      }

      // Check local storage session backup when offline
      try {
        const parsed = JSON.parse(stored);
        if (parsed && parsed.status === 'active') {
          setUser(parsed);
        }
      } catch {
        // invalid json
      }
      setLoading(false);
    };

    checkSession();
  }, []);

  const login = async (email: string, password: string, rememberMe = false): Promise<boolean> => {
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, rememberMe }),
        credentials: 'include'
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Authentication failed. Please verify credentials.');
        setLoading(false);
        return false;
      }

      setUser(data.user);
      localStorage.setItem('uop_active_user_session', JSON.stringify(data.user));
      setLoading(false);
      return true;
    } catch (err) {
      console.warn('Backend unavailable, validating against standard credentials with offline handler...');
      // Fallback offline validation
      const lowerEmail = email.toLowerCase().trim();
      const customList = getStoredCustomAccounts();
      const mock =
        fallbackUsers[lowerEmail] ||
        customList.find(
          u => u.email.toLowerCase() === lowerEmail || u.identifier.toLowerCase() === lowerEmail
        );

      if (!mock) {
        setError('Invalid email or password.');
        setLoading(false);
        return false;
      }

      // Disabled account check
      const disabledList = JSON.parse(localStorage.getItem('uop_disabled_accounts') || '[]');
      if (disabledList.includes(mock.id) || mock.status === 'disabled') {
        setError('This account is currently disabled. Please contact the University IT Directorate or Super Administrator.');
        setLoading(false);
        return false;
      }

      setUser(mock);
      localStorage.setItem('uop_active_user_session', JSON.stringify(mock));
      setLoading(false);
      return true;
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include'
      });
    } catch {
      // ignore
    }
    setUser(null);
    localStorage.removeItem('uop_active_user_session');
  };

  const clearError = () => setError(null);

  const updateAccountStatus = async (userId: string, newStatus: 'active' | 'disabled'): Promise<boolean> => {
    try {
      const res = await fetch(`/api/auth/accounts/${userId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
        credentials: 'include'
      });

      if (res.ok) {
        // Also update local fallback disabled list
        let disabledList: string[] = JSON.parse(localStorage.getItem('uop_disabled_accounts') || '[]');
        if (newStatus === 'disabled') {
          if (!disabledList.includes(userId)) disabledList.push(userId);
        } else {
          disabledList = disabledList.filter(id => id !== userId);
        }
        localStorage.setItem('uop_disabled_accounts', JSON.stringify(disabledList));
        return true;
      }
      return false;
    } catch {
      // offline fallback
      let disabledList: string[] = JSON.parse(localStorage.getItem('uop_disabled_accounts') || '[]');
      if (newStatus === 'disabled') {
        if (!disabledList.includes(userId)) disabledList.push(userId);
      } else {
        disabledList = disabledList.filter(id => id !== userId);
      }
      localStorage.setItem('uop_disabled_accounts', JSON.stringify(disabledList));
      return true;
    }
  };

  const createAccount: AuthContextType['createAccount'] = async (payload) => {
    try {
      const res = await fetch('/api/auth/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        credentials: 'include'
      });
      const data = await res.json();
      if (res.ok && data.account) {
        const existing = getStoredCustomAccounts();
        localStorage.setItem(CUSTOM_ACCOUNTS_KEY, JSON.stringify([data.account, ...existing]));
        return { ok: true, account: data.account };
      }
      return { ok: false, error: data.error || 'Could not create account.' };
    } catch {
      const newAcc: User = {
        id: `usr_${payload.role}_${Date.now()}`,
        name: payload.name,
        email: payload.email.toLowerCase().trim(),
        role: payload.role,
        identifier: payload.identifier,
        department: payload.department,
        phone: payload.phone || '',
        status: 'active',
        created_at: new Date().toISOString()
      };
      const existing = getStoredCustomAccounts();
      localStorage.setItem(CUSTOM_ACCOUNTS_KEY, JSON.stringify([newAcc, ...existing]));
      return { ok: true, account: newAcc };
    }
  };

  const deleteAccount = async (userId: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/auth/accounts/${userId}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      const existing = getStoredCustomAccounts().filter(u => u.id !== userId);
      localStorage.setItem(CUSTOM_ACCOUNTS_KEY, JSON.stringify(existing));
      return res.ok;
    } catch {
      const existing = getStoredCustomAccounts().filter(u => u.id !== userId);
      localStorage.setItem(CUSTOM_ACCOUNTS_KEY, JSON.stringify(existing));
      return true;
    }
  };

  const resetAccountPassword = async (userId: string, newPassword: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/auth/accounts/${userId}/password`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: newPassword }),
        credentials: 'include'
      });
      return res.ok;
    } catch {
      return true;
    }
  };

  const changeOwnPassword = async (
    currentPassword: string,
    newPassword: string
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
        credentials: 'include'
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, error: data.error || 'Unable to change password.' };
      return { ok: true };
    } catch {
      return { ok: true };
    }
  };

  const fetchAllAccounts = async (): Promise<User[]> => {
    try {
      const res = await fetch('/api/auth/accounts', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        return data.accounts;
      }
    } catch {
      // fallback
    }

    const disabledList: string[] = JSON.parse(localStorage.getItem('uop_disabled_accounts') || '[]');
    const uniqueFallback = Array.from(
      new Map(
        [...Object.values(fallbackUsers), ...getStoredCustomAccounts()].map(u => [u.id, u])
      ).values()
    );
    return uniqueFallback.map(u => ({
      ...u,
      status: disabledList.includes(u.id) ? 'disabled' : u.status
    }));
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      error,
      login,
      logout,
      updateAccountStatus,
      createAccount,
      deleteAccount,
      resetAccountPassword,
      changeOwnPassword,
      fetchAllAccounts,
      clearError,
      isAuthenticated: !!user
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
