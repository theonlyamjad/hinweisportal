import { useState } from 'react';
import { trackHint } from '../../api/hints';
import type { Hint, HintStatus } from '../../types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search } from 'lucide-react';

const statusConfig: Record<HintStatus, { label: string; className: string }> = {
  pending: { label: 'Ausstehend', className: 'bg-amber-100 text-amber-700 border-amber-200' },
  in_review: { label: 'In Bearbeitung', className: 'bg-blue-100 text-blue-700 border-blue-200' },
  resolved: { label: 'Gelöst', className: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  rejected: { label: 'Abgelehnt', className: 'bg-red-100 text-red-700 border-red-200' },
  ruckfrage: { label: 'Rückfrage', className: 'bg-purple-100 text-purple-700 border-purple-200' },
};

const categoryLabels: Record<string, string> = {
  corruption: 'Korruption',
  fraud: 'Betrug',
  harassment: 'Belästigung',
  safety_violation: 'Sicherheitsverstoß',
  data_breach: 'Datenschutzverletzung',
  other: 'Sonstiges',
};

export default function TrackHint() {
  const [code, setCode] = useState('');
  const [hint, setHint] = useState<Hint | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleTrack = async () => {
    setError(null);
    setHint(null);
    setLoading(true);
    try {
      const data = await trackHint(code.trim());
      setHint(data);
    } catch {
      setError('Kein Hinweis mit diesem Verfolgungscode gefunden.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 tracking-tight">Hinweis verfolgen</h1>
        <p className="text-sm text-zinc-500 mt-1">
          Geben Sie Ihren Verfolgungscode ein, um den Status Ihres Hinweises zu prüfen.
        </p>
      </div>

      <Card className="border-zinc-200 shadow-none">
        <CardContent className="px-6 py-5 space-y-4">
          <div className="flex gap-2">
            <Input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              onKeyDown={(e) => e.key === 'Enter' && handleTrack()}
              placeholder="z. B. AB12CD34EF"
              className="h-11 font-mono tracking-widest flex-1"
            />
            <Button
              onClick={handleTrack}
              disabled={loading || !code}
              className="h-11 bg-zinc-900 hover:bg-zinc-700 text-white gap-2 shrink-0"
            >
              <Search className="w-4 h-4" />
              {loading ? 'Suche läuft...' : 'Suchen'}
            </Button>
          </div>

          {error && (
            <p className="text-sm text-red-500">{error}</p>
          )}
        </CardContent>
      </Card>

      {hint && (
        <Card className="border-zinc-200 shadow-none">
          <CardHeader className="px-6 py-4 border-b border-zinc-100 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold text-zinc-700 truncate pr-4">
              {hint.title}
            </CardTitle>
            <Badge className={`text-xs border shrink-0 ${statusConfig[hint.status].className}`}>
              {statusConfig[hint.status].label}
            </Badge>
          </CardHeader>
          <CardContent className="px-6 py-4 space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-400">
                {categoryLabels[hint.category] ?? hint.category}
              </span>
              <span className="text-zinc-300">·</span>
              <span className="text-xs text-zinc-400">
                Eingereicht am {new Date(hint.created_at).toLocaleDateString('de-DE')}
              </span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}