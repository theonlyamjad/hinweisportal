import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminGetHint, adminUpdateStatus, adminAddComment, adminRevealIdentity } from '../../api/admin';
import type { HintComment, HintStatus, HintStatusLog } from '../../types';
import Spinner from '../../components/ui/Spinner';
import ErrorMessage from '../../components/ui/ErrorMessage';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Paperclip, MessageSquare, History } from 'lucide-react';

const statuses: HintStatus[] = ['pending', 'in_review', 'ruckfrage', 'resolved', 'rejected'];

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

export default function AdminHintDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [note, setNote] = useState('');
  const [comment, setComment] = useState('');
  const [isInternal, setIsInternal] = useState(true);
  const [identity, setIdentity] = useState<{ name: string; email: string } | null>(null);
  const [revealLoading, setRevealLoading] = useState(false);

  const { data: hint, isLoading, isError } = useQuery({
    queryKey: ['admin-hint', id],
    queryFn: () => adminGetHint(Number(id)),
  });

  // Added Reveal Handler
  const handleReveal = async () => {
    setRevealLoading(true);
    try {
      const data = await adminRevealIdentity(Number(id));
      setIdentity(data);
    } catch {
      // anonymous hint
    } finally {
      setRevealLoading(false);
    }
  };

  const statusMutation = useMutation({
    mutationFn: (status: HintStatus) =>
      adminUpdateStatus(Number(id), { status, note }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-hint', id] });
      queryClient.invalidateQueries({ queryKey: ['admin-hints'] });
      setNote('');
    },
  });

  const commentMutation = useMutation({
    mutationFn: () =>
      adminAddComment(Number(id), { content: comment, is_internal: isInternal }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-hint', id] });
      setComment('');
    },
  });

  if (isLoading) return <Spinner />;
  if (isError || !hint) return <ErrorMessage message="Hinweis nicht gefunden." />;

  return (
    <div className="max-w-3xl space-y-6">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => navigate('/admin/hints')}
        className="text-zinc-500 hover:text-zinc-900 gap-1.5 -ml-2"
      >
        <ArrowLeft className="w-4 h-4" />
        Zurück zu den Hinweisen
      </Button>

      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-2xl font-bold text-zinc-900 tracking-tight">{hint.title}</h1>
          <Badge className={`text-xs border shrink-0 ${statusConfig[hint.status].className}`}>
            {statusConfig[hint.status].label}
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-zinc-400">
            {categoryLabels[hint.category] ?? hint.category}
          </span>
          <span className="text-zinc-300">·</span>
          <span className="text-xs text-zinc-400">
            {new Date(hint.created_at).toLocaleDateString('de-DE')}
          </span>
          {hint.is_anonymous && (
            <>
              <span className="text-zinc-300">·</span>
              <span className="text-xs text-zinc-400">Anonym</span>
            </>
          )}
        </div>
      </div>

      {/* Identity - Added after Header */}
      <Card className="border-zinc-200 shadow-none">
        <CardHeader className="px-6 py-4 border-b border-zinc-100 flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-semibold text-zinc-700">Identität des Hinweisgebers</CardTitle>
          {!identity && !hint.is_anonymous && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleReveal}
              disabled={revealLoading}
              className="text-xs"
            >
              {revealLoading ? 'Lädt...' : 'Identität anzeigen'}
            </Button>
          )}
        </CardHeader>
        <CardContent className="px-6 py-4">
          {hint.is_anonymous ? (
            <p className="text-sm text-zinc-400">Dieser Hinweis wurde anonym eingereicht.</p>
          ) : identity ? (
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-zinc-400">Name</span>
                <span className="text-zinc-900 font-medium">{identity.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">E-Mail</span>
                <span className="text-zinc-900 font-medium">{identity.email}</span>
              </div>
            </div>
          ) : (
            <p className="text-sm text-zinc-400">
              Identität ist geschützt. Klicken Sie auf „Identität anzeigen", um die Daten einzusehen.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Description */}
      <Card className="border-zinc-200 shadow-none">
        <CardHeader className="px-6 py-4 border-b border-zinc-100">
          <CardTitle className="text-sm font-semibold text-zinc-700">Beschreibung</CardTitle>
        </CardHeader>
        <CardContent className="px-6 py-4">
          <p className="text-sm text-zinc-600 whitespace-pre-wrap leading-relaxed">
            {hint.description}
          </p>
        </CardContent>
      </Card>

      {/* Attachments */}
      {hint.attachments && hint.attachments.length > 0 && (
        <Card className="border-zinc-200 shadow-none">
          <CardHeader className="px-6 py-4 border-b border-zinc-100 flex flex-row items-center gap-2">
            <Paperclip className="w-4 h-4 text-zinc-400" />
            <CardTitle className="text-sm font-semibold text-zinc-700">
              Anhänge ({hint.attachments.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ul className="divide-y divide-zinc-100">
              {hint.attachments.map((attachment) => (
                <li key={attachment.id} className="flex items-center justify-between px-6 py-3">
                  <span className="text-sm text-zinc-600 truncate">{attachment.file_name}</span>
                  <a
                    href={`http://localhost:8000/storage/${attachment.file_path}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-blue-600 hover:underline shrink-0 ml-4"
                  >
                    Herunterladen
                  </a>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Update Status */}
      <Card className="border-zinc-200 shadow-none">
        <CardHeader className="px-6 py-4 border-b border-zinc-100">
          <CardTitle className="text-sm font-semibold text-zinc-700">Status aktualisieren</CardTitle>
        </CardHeader>
        <CardContent className="px-6 py-4 space-y-4">
          <div className="flex gap-2 flex-wrap">
            {statuses.map((s) => (
              <button
                key={s}
                onClick={() => statusMutation.mutate(s)}
                disabled={hint.status === s || statusMutation.isPending}
                className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-colors disabled:opacity-40 ${
                  hint.status === s
                    ? 'bg-zinc-900 text-white cursor-default'
                    : 'bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-50'
                }`}
              >
                {statusConfig[s].label}
              </button>
            ))}
          </div>
          <Textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
            placeholder="Optionale Notiz zur Statusänderung..."
            className="resize-none text-sm"
          />
        </CardContent>
      </Card>

      {/* Status History */}
      {hint.statusLogs && hint.statusLogs.length > 0 && (
        <Card className="border-zinc-200 shadow-none">
          <CardHeader className="px-6 py-4 border-b border-zinc-100 flex flex-row items-center gap-2">
            <History className="w-4 h-4 text-zinc-400" />
            <CardTitle className="text-sm font-semibold text-zinc-700">Statusverlauf</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ul className="divide-y divide-zinc-100">
              {hint.statusLogs.map((log: HintStatusLog) => (
                <li key={log.id} className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-zinc-400">
                      {log.old_status ? statusConfig[log.old_status].label : 'Neu'} →
                    </span>
                    <Badge className={`text-xs border ${statusConfig[log.new_status].className}`}>
                      {statusConfig[log.new_status].label}
                    </Badge>
                    <span className="text-xs text-zinc-400 ml-auto">
                      {new Date(log.created_at).toLocaleDateString('de-DE')}
                    </span>
                  </div>
                  {log.note && (
                    <p className="text-xs text-zinc-500 mt-1.5">{log.note}</p>
                  )}
                  {log.changedBy && (
                    <p className="text-xs text-zinc-400 mt-1">von {log.changedBy.name}</p>
                  )}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Comments */}
      {hint.comments && hint.comments.length > 0 && (
        <Card className="border-zinc-200 shadow-none">
          <CardHeader className="px-6 py-4 border-b border-zinc-100 flex flex-row items-center gap-2">
            <MessageSquare className="w-4 h-4 text-zinc-400" />
            <CardTitle className="text-sm font-semibold text-zinc-700">
              Kommentare ({hint.comments.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ul className="divide-y divide-zinc-100">
              {hint.comments.map((c: HintComment) => (
                <li
                  key={c.id}
                  className={`px-6 py-4 ${c.is_internal ? 'bg-amber-50' : ''}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-zinc-700">
                      {c.user?.name ?? 'Admin'}
                    </span>
                    <div className="flex items-center gap-2">
                      {c.is_internal && (
                        <Badge variant="outline" className="text-xs text-amber-600 border-amber-200">
                          Intern
                        </Badge>
                      )}
                      <span className="text-xs text-zinc-400">
                        {new Date(c.created_at).toLocaleDateString('de-DE')}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-zinc-600 leading-relaxed">{c.content}</p>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Add Comment */}
      <Card className="border-zinc-200 shadow-none">
        <CardHeader className="px-6 py-4 border-b border-zinc-100">
          <CardTitle className="text-sm font-semibold text-zinc-700">Kommentar hinzufügen</CardTitle>
        </CardHeader>
        <CardContent className="px-6 py-4 space-y-4">
          <Textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={3}
            placeholder="Kommentar schreiben..."
            className="resize-none text-sm"
          />
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isInternal}
                onChange={(e) => setIsInternal(e.target.checked)}
                className="rounded border-zinc-300"
              />
              <span className="text-sm text-zinc-600">Intern (nur für Admins)</span>
            </label>
            <Button
              onClick={() => commentMutation.mutate()}
              disabled={!comment || commentMutation.isPending}
              className="bg-zinc-900 hover:bg-zinc-700 text-white"
              size="sm"
            >
              {commentMutation.isPending ? 'Wird gepostet...' : 'Kommentar posten'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}