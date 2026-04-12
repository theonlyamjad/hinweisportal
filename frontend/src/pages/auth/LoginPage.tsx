import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { login } from '../../api/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function LoginPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError(null);
    setLoading(true);
    try {
      const data = await login(form);
      setAuth(data.user, data.token);
      navigate(data.user.role === 'admin' ? '/admin/dashboard' : '/dashboard');
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Anmeldung fehlgeschlagen.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex w-1/2 bg-zinc-950 flex-col justify-between p-12">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-white" />
          <span className="text-white font-semibold tracking-tight text-lg">Hinweisportal</span>
        </div>
        <div>
          <blockquote className="text-zinc-300 text-2xl font-light leading-relaxed mb-6">
            „Transparenz und Verantwortung beginnen mit dem Mut, Missstände anzusprechen."
          </blockquote>
          <p className="text-zinc-500 text-sm">Sicher. Vertraulich. Vertrauenswürdig.</p>
        </div>
        <p className="text-zinc-600 text-xs">© 2026 Hinweisportal. Alle Rechte vorbehalten.</p>
      </div>

      <div className="flex-1 flex items-center justify-center bg-white px-8">
        <div className="w-full max-w-sm">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-zinc-900 tracking-tight mb-1">
              Willkommen zurück
            </h1>
            <p className="text-zinc-500 text-sm">Melden Sie sich an, um fortzufahren</p>
          </div>

          {error && (
            <div className="mb-6 px-4 py-3 rounded-lg bg-red-50 border border-red-100 text-red-600 text-sm">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-zinc-700">E-Mail</Label>
              <Input
                id="email"
                type="email"
                placeholder="ihre@email.de"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="h-11"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-zinc-700">Passwort</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                className="h-11"
              />
            </div>

            <Button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full h-11 bg-zinc-900 hover:bg-zinc-700 text-white font-medium"
            >
              {loading ? 'Anmelden...' : 'Anmelden'}
            </Button>
          </div>

          <p className="mt-6 text-center text-sm text-zinc-500">
            Noch kein Konto?{' '}
            <Link to="/register" className="text-zinc-900 font-medium hover:underline">
              Registrieren
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}