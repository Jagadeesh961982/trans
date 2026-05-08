import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Shield01, Eye, EyeOff, AlertCircle } from '@untitledui/icons';
import { HighradiusButton } from '../ui/HighradiusButton';
import { HighradiusInput } from '../ui/HighradiusInput';

const DEMO = [
  { role: 'Admin',         email: 'admin@aviva.com',    password: 'admin123', cls: 'border-purple-200 bg-purple-50 text-purple-700' },
  { role: 'Banking User',  email: 'banker@aviva.com',   password: 'bank123',  cls: 'border-brand-200 bg-brand-50 text-brand-700' },
  { role: 'Business User', email: 'business@aviva.com', password: 'biz123',   cls: 'border-emerald-200 bg-emerald-50 text-emerald-700' },
];

export default function Login() {
  const { login, currentUser } = useAuth();
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd]   = useState(false);
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  if (currentUser) return <Navigate to="/" replace />;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try { login(email.trim(), password); }
    catch (err: any) { setError(err.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-brand-600 rounded-2xl mb-4 shadow-lg">
            <Shield01 className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Bankflow Central</h1>
          <p className="text-slate-400 text-sm mt-1">Bank Transaction Management Platform</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Sign in to your account</h2>

          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3 mb-4 text-red-700 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />{error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <HighradiusInput
              label="Email address"
              type="email"
              value={email}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
              isRequired
              placeholder="you@aviva.com"
            />

            <div className="relative">
              <HighradiusInput
                label="Password"
                type={showPwd ? 'text' : 'password'}
                value={password}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                isRequired
                placeholder="••••••••"
                inputClassName="pr-10"
              />
              <HighradiusButton
                type="button"
                onPress={() => setShowPwd(v => !v)}
                variant="ghost"
                className="absolute right-3 bottom-2.5 p-0 border-0 text-gray-400 hover:text-gray-600"
              >
                {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </HighradiusButton>
            </div>

            <HighradiusButton type="submit" variant="primary" isDisabled={loading} className="w-full justify-center py-2.5 mt-1">
              {loading ? 'Signing in…' : 'Sign in'}
            </HighradiusButton>
          </form>

          {/* Demo creds */}
          <div className="mt-6 pt-5 border-t border-gray-100">
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-3">Demo credentials — click to fill</p>
            <div className="space-y-2">
              {DEMO.map(d => (
                <HighradiusButton
                  key={d.role}
                  type="button"
                  onPress={() => { setEmail(d.email); setPassword(d.password); setError(''); }}
                  variant="ghost"
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border text-sm font-medium transition-opacity hover:opacity-80 ${d.cls}`}
                >
                  <span>{d.role}</span>
                  <span className="font-mono text-xs opacity-70">{d.email}</span>
                </HighradiusButton>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
