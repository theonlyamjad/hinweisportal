import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getHint, addComment } from '../../api/hints';
import type { HintStatus } from '../../types';
import Spinner from '../../components/ui/Spinner';
import ErrorMessage from '../../components/ui/ErrorMessage';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Paperclip, MessageSquare } from 'lucide-react';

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

export default function HintDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [comment, setComment] = useState('');

  const { data: hint, isLoading, isError } = useQuery({
    queryKey: ['hint', id],
    queryFn: () => getHint(Number(id)),
  });

  const commentMutation = useMutation({
    mutationFn: () => addComment(Number(id), comment),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hint', id] });
      setComment('');
    },
  });

  if (isLoading) return <Spinner />;
  if (isError || !hint) return <ErrorMessage message="Hinweis nicht gefunden." />;

  return (
    <div className="max-w-2xl space-y-6">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => navigate('/my-hints')}
        className="text-zinc-500 hover:text-zinc-900 gap-1.5 -ml-2"
      >
        <ArrowLeft className="w-4 h-4" />
        Zurück zu meinen Hinweisen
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
        </div>
      </div>

      {/* Tracking code */}
      <Card className="border-zinc-200 shadow-none">
        <CardContent className="px-6 py-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-zinc-400 mb-1">Verfolgungscode</p>
            <p className="font-mono font-bold text-zinc-900 tracking-widest text-lg">
              {hint.tracking_code}
            </p>
          </div>
          <Badge variant="outline" className="text-xs text-zinc-400">
            Code speichern
          </Badge>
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

      {/* Conversation */}
      <Card className="border-zinc-200 shadow-none">
        <CardHeader className="px-6 py-4 border-b border-zinc-100 flex flex-row items-center gap-2">
          <MessageSquare className="w-4 h-4 text-zinc-400" />
          <CardTitle className="text-sm font-semibold text-zinc-700">
            Kommunikation {hint.comments && hint.comments.length > 0 && `(${hint.comments.length})`}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {hint.comments && hint.comments.length > 0 ? (
            <ul className="divide-y divide-zinc-100">
              {hint.comments.map((c) => {
                const isAdmin = c.user?.name !== 'Anonym' && c.is_internal === false;
                return (
                  <li key={c.id} className={`px-6 py-4 ${!isAdmin ? 'bg-zinc-50' : ''}`}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium text-zinc-700">
                        {isAdmin ? 'Ihre Nachricht' : 'Bearbeiter'}
                      </span>
                      <span className="text-xs text-zinc-400">
                        {new Date(c.created_at).toLocaleDateString('de-DE')}
                      </span>
                    </div>
                    <p className="text-sm text-zinc-600 leading-relaxed">{c.content}</p>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="px-6 py-8 text-center">
              <p className="text-sm text-zinc-400">Noch keine Nachrichten.</p>
              <p className="text-xs text-zinc-400 mt-1">
                Sie können hier Rückfragen stellen oder zusätzliche Informationen bereitstellen.
              </p>
            </div>
          )}

          {/* Reply box */}
          <div className="px-6 py-4 border-t border-zinc-100 space-y-3">
            <Textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              placeholder="Nachricht schreiben..."
              className="resize-none text-sm"
            />
            <div className="flex justify-end">
              <Button
                onClick={() => commentMutation.mutate()}
                disabled={!comment || commentMutation.isPending}
                size="sm"
                className="bg-zinc-900 hover:bg-zinc-700 text-white"
              >
                {commentMutation.isPending ? 'Wird gesendet...' : 'Nachricht senden'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}