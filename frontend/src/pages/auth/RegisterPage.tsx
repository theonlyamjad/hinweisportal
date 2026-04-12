import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { register } from '../../api/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function RegisterPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError(null);
    setLoading(true);
    try {
      const data = await register(form);
      setAuth(data.user, data.token);
      navigate('/dashboard');
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Registrierung fehlgeschlagen.');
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
            „Jeder Hinweis zählt. Jede Stimme verdient es, sicher gehört zu werden."
          </blockquote>
          <p className="text-zinc-500 text-sm">Ende-zu-Ende verschlüsselt. Immer vertraulich.</p>
        </div>
        <p className="text-zinc-600 text-xs">© 2026 Hinweisportal. Alle Rechte vorbehalten.</p>
      </div>

      <div className="flex-1 flex items-center justify-center bg-white px-8">
        <div className="w-full max-w-sm">
          <div className="mb-8">
            <h1 className="text-2xl font-bold  tracking-tight mb-1">
              Konto erstellen
            </h1>
            <p className="text-zinc-500 text-sm">Melden Sie Missstände sicher und vertraulich</p>
          </div>

          {error && (
            <div className="mb-6 px-4 py-3 rounded-lg bg-red-50 border border-red-100 text-red-600 text-sm">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name" className="text-zinc-700">Vollständiger Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="Ihr Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="h-11"
              />
            </div>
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
                className="h-11"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="confirm" className="text-zinc-700">Passwort bestätigen</Label>
              <Input
                id="confirm"
                type="password"
                placeholder="••••••••"
                value={form.password_confirmation}
                onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })}
                onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                className="h-11"
              />
            </div>

            <Button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full h-11 bg-zinc-900 hover:bg-zinc-700 text-white font-medium"
            >
              {loading ? 'Konto wird erstellt...' : 'Konto erstellen'}
            </Button>
          </div>

          <p className="mt-6 text-center text-sm text-zinc-500">
            Bereits ein Konto?{' '}
            <Link to="/login" className="text-zinc-900 font-medium hover:underline">
              Anmelden
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}