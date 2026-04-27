import { createContext, useContext, useState, useEffect } from 'react';
import { USERS } from '../data/mockData';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('hr_user');
    if (stored) {
      try { setCurrentUser(JSON.parse(stored)); } catch { localStorage.removeItem('hr_user'); }
    }
    setLoading(false);
  }, []);

  const login = (email, password) => {
    const user = USERS.find(u => u.email === email && u.password === password);
    if (!user) throw new Error('Invalid email or password');
    if (user.status === 'inactive') throw new Error('Account is inactive. Contact your administrator.');
    const { password: _, ...safe } = user;
    localStorage.setItem('hr_user', JSON.stringify(safe));
    setCurrentUser(safe);
    return safe;
  };

  const logout = () => {
    localStorage.removeItem('hr_user');
    setCurrentUser(null);
  };

  return (
    <AuthContext.Provider value={{ currentUser, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
