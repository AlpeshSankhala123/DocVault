import { useState, FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import api from '../api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const user = JSON.parse(localStorage.getItem('dv_user') || 'null');
  if (user) return <Navigate to="/" replace />;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/login', { email, password });
      localStorage.setItem('dv_token', data.token);
      localStorage.setItem('dv_user', JSON.stringify(data.user));
      window.location.href = '/';
    } catch {
      setError('Invalid credentials');
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="dv-auth-panel">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 39px, rgba(255,255,255,0.05) 39px, rgba(255,255,255,0.05) 40px), repeating-linear-gradient(90deg, transparent, transparent 39px, rgba(255,255,255,0.05) 39px, rgba(255,255,255,0.05) 40px)' }} />
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-11 h-11 rounded-lg bg-vault-600 flex items-center justify-center">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" /></svg>
            </div>
            <span className="font-serif text-2xl font-bold">DocVault</span>
          </div>
          <h2 className="font-serif text-3xl font-bold leading-tight mb-4">Compliance made<br /><span className="text-vault-400">simple & secure</span></h2>
          <p className="text-slate-400 max-w-sm">Manage KYC, licenses, registrations and compliance workflows in one enterprise platform.</p>
        </div>
        <div className="relative z-10 space-y-3">
          {['KYC Validation', 'License Tracking', 'Document Approval', 'Expiry Alerts'].map((f) => (
            <div key={f} className="flex items-center gap-3 text-sm text-slate-300">
              <span className="w-5 h-5 rounded-full bg-vault-600/30 text-vault-400 flex items-center justify-center text-xs">✓</span>
              {f}
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 bg-stone-50">
        <div className="w-full max-w-md">
          <div className="lg:hidden text-center mb-8">
            <span className="font-serif text-2xl font-bold text-navy-900">DocVault</span>
          </div>

          <div className="dv-card p-8">
            <h1 className="font-serif text-2xl font-bold text-navy-900 mb-1">Sign in</h1>
            <p className="text-stone-500 text-sm mb-6">Access your compliance portal</p>

            {error && <div className="bg-red-50 border border-red-100 text-red-600 text-sm p-3 rounded-lg mb-5">{error}</div>}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-stone-600 mb-1.5 block uppercase tracking-wide">Email</label>
                <input className="dv-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <div>
                <label className="text-xs font-semibold text-stone-600 mb-1.5 block uppercase tracking-wide">Password</label>
                <div className="relative">
                  <input className="dv-input pr-16" type={showPassword ? 'text' : 'password'} value={password}
                    onChange={(e) => setPassword(e.target.value)} required />
                  <button type="button" onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-stone-400 hover:text-vault-600">
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>
              <button type="submit" className="dv-btn w-full mt-2">Enter Portal</button>
            </form>

            <div className="mt-6 p-4 bg-stone-50 rounded-lg border border-stone-100 text-xs text-stone-500 space-y-1">
              <p className="font-semibold text-navy-800 mb-2">Demo accounts</p>
              <p>Admin: admin@docvault.com / admin123</p>
              <p>Officer: officer@docvault.com / officer123</p>
              <p>Client: client@acmecorp.com / client123</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
