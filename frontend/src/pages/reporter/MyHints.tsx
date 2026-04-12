import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getHints } from '../../api/hints';
import type { HintStatus } from '../../types';
import Spinner from '../../components/ui/Spinner';
import ErrorMessage from '../../components/ui/ErrorMessage';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FileText, Plus, ArrowRight } from 'lucide-react';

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

export default function MyHints() {
  const { data: hints, isLoading, isError } = useQuery({
    queryKey: ['hints'],
    queryFn: getHints,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 tracking-tight">Meine Hinweise</h1>
          <p className="text-sm text-zinc-500 mt-1">Alle von Ihnen eingereichten Hinweise.</p>
        </div>
        <Button asChild className="bg-zinc-900 hover:bg-zinc-700 text-white gap-2">
          <Link to="/submit">
            <Plus className="w-4 h-4" />
            Hinweis einreichen
          </Link>
        </Button>
      </div>

      <Card className="border-zinc-200 shadow-none">
        <CardHeader className="px-6 py-4 border-b border-zinc-100">
          <CardTitle className="text-base font-semibold text-zinc-900">
            {hints ? `${hints.length} ${hints.length !== 1 ? 'Hinweise' : 'Hinweis'}` : 'Hinweise'}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <Spinner />
          ) : isError ? (
            <ErrorMessage />
          ) : hints?.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-12 h-12 rounded-full bg-zinc-100 flex items-center justify-center mb-3">
                <FileText className="w-5 h-5 text-zinc-400" />
              </div>
              <p className="text-sm font-medium text-zinc-900">Noch keine Hinweise</p>
              <p className="text-xs text-zinc-400 mt-1 mb-4">Reichen Sie Ihren ersten Hinweis ein.</p>
              <Button asChild size="sm" className="bg-zinc-900 hover:bg-zinc-700 text-white">
                <Link to="/submit">Hinweis einreichen</Link>
              </Button>
            </div>
          ) : (
            <ul className="divide-y divide-zinc-100">
              {hints?.map((hint) => (
                <li key={hint.id} className="flex items-center justify-between px-6 py-4 hover:bg-zinc-50 transition-colors">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-zinc-900 truncate">{hint.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-zinc-400">
                        {categoryLabels[hint.category] ?? hint.category}
                      </span>
                      <span className="text-zinc-300">·</span>
                      <span className="text-xs text-zinc-400">
                        {new Date(hint.created_at).toLocaleDateString('de-DE')}
                      </span>
                      <span className="text-zinc-300">·</span>
                      <span className="text-xs font-mono text-zinc-400">
                        {hint.tracking_code}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 ml-4">
                    <Badge className={`text-xs border ${statusConfig[hint.status].className}`}>
                      {statusConfig[hint.status].label}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      asChild
                      className="text-zinc-400 hover:text-zinc-900 gap-1 h-auto py-1"
                    >
                      <Link to={`/hints/${hint.id}`}>
                        Anzeigen <ArrowRight className="w-3 h-3" />
                      </Link>
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}