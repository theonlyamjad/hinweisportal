import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { getHints } from '../../api/hints';
import type { HintStatus } from '../../types';
import Spinner from '../../components/ui/Spinner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FileText, Clock, CheckCircle, XCircle, Plus, ArrowRight } from 'lucide-react';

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

export default function ReporterDashboard() {
  const user = useAuthStore((s) => s.user);
  const { data: hints, isLoading } = useQuery({
    queryKey: ['hints'],
    queryFn: getHints,
  });

  const stats = [
    {
      label: 'Hinweise gesamt',
      value: hints?.length ?? 0,
      icon: FileText,
      color: 'text-zinc-600',
      bg: 'bg-zinc-100',
    },
    {
      label: 'Ausstehend',
      value: hints?.filter((h) => h.status === 'pending').length ?? 0,
      icon: Clock,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
    },
    {
      label: 'Gelöst',
      value: hints?.filter((h) => h.status === 'resolved').length ?? 0,
      icon: CheckCircle,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
    },
    {
      label: 'Abgelehnt',
      value: hints?.filter((h) => h.status === 'rejected').length ?? 0,
      icon: XCircle,
      color: 'text-red-600',
      bg: 'bg-red-50',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 tracking-tight">
            Willkommen, {user?.name?.split(' ')[0]}
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            Hier ist eine Übersicht Ihrer eingereichten Hinweise.
          </p>
        </div>
        <Button asChild className="bg-zinc-900 hover:bg-zinc-700 text-white gap-2">
          <Link to="/submit">
            <Plus className="w-4 h-4" />
            Hinweis einreichen
          </Link>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="border-zinc-200 shadow-none">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-zinc-500">{stat.label}</span>
                <div className={`w-8 h-8 rounded-lg ${stat.bg} flex items-center justify-center`}>
                  <stat.icon className={`w-4 h-4 ${stat.color}`} />
                </div>
              </div>
              <p className="text-3xl font-bold text-zinc-900">
                {isLoading ? '—' : stat.value}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent hints */}
      <Card className="border-zinc-200 shadow-none">
        <CardHeader className="px-6 py-4 border-b border-zinc-100 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-semibold text-zinc-900">Neueste Hinweise</CardTitle>
          <Button variant="ghost" size="sm" asChild className="text-zinc-500 hover:text-zinc-900 gap-1">
            <Link to="/my-hints">
              Alle anzeigen <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <Spinner />
          ) : hints?.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-12 h-12 rounded-full bg-zinc-100 flex items-center justify-center mb-3">
                <FileText className="w-5 h-5 text-zinc-400" />
              </div>
              <p className="text-sm font-medium text-zinc-900">Noch keine Hinweise</p>
              <p className="text-xs text-zinc-400 mt-1">Reichen Sie Ihren ersten Hinweis ein.</p>
            </div>
          ) : (
            <ul className="divide-y divide-zinc-100">
              {hints?.slice(0, 6).map((hint) => (
                <li key={hint.id} className="flex items-center justify-between px-6 py-4 hover:bg-zinc-50 transition-colors">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-zinc-900 truncate">{hint.title}</p>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      {categoryLabels[hint.category] ?? hint.category} · {new Date(hint.created_at).toLocaleDateString('de-DE')}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 ml-4">
                    <Badge className={`text-xs border ${statusConfig[hint.status].className}`}>
                      {statusConfig[hint.status].label}
                    </Badge>
                    <Button variant="ghost" size="sm" asChild className="text-xs text-zinc-400 hover:text-zinc-900 h-auto p-0">
                      <Link to={`/hints/${hint.id}`}>Anzeigen</Link>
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