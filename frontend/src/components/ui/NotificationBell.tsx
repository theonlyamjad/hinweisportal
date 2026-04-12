import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getNotifications, markAllRead, type Notification } from '../../api/notifications';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Bell } from 'lucide-react';

export default function NotificationBell() {
  const queryClient = useQueryClient();

  const { data: notifications = [] } = useQuery({
    queryKey: ['notifications'],
    queryFn: getNotifications,
    refetchInterval: 30000,
  });

  const unread = notifications.filter((n) => !n.read_at).length;

  const markAllMutation = useMutation({
    mutationFn: markAllRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100"
        >
          <Bell className="w-4 h-4" />
          {unread > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent align="end" className="w-80 p-0 shadow-lg border-zinc-200">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-100">
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-semibold text-zinc-900">Benachrichtigungen</h4>
            {unread > 0 && (
              <span className="text-xs bg-zinc-900 text-white px-1.5 py-0.5 rounded-full">
                {unread}
              </span>
            )}
          </div>
          {unread > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => markAllMutation.mutate()}
              className="text-xs text-zinc-400 hover:text-zinc-900 h-auto py-1 px-2"
            >
              Alle als gelesen markieren
            </Button>
          )}
        </div>

        {/* List */}
        <ul className="max-h-80 overflow-y-auto divide-y divide-zinc-100">
          {notifications.length === 0 ? (
            <li className="flex flex-col items-center justify-center py-10 text-center">
              <div className="w-9 h-9 rounded-full bg-zinc-100 flex items-center justify-center mb-2">
                <Bell className="w-4 h-4 text-zinc-400" />
              </div>
              <p className="text-sm text-zinc-400">Noch keine Benachrichtigungen</p>
            </li>
          ) : (
            notifications.map((n: Notification) => (
              <li
                key={n.id}
                className={`px-4 py-3 transition-colors ${
                  !n.read_at ? 'bg-zinc-50' : 'hover:bg-zinc-50'
                }`}
              >
                <div className="flex items-start gap-3">
                  {!n.read_at && (
                    <div className="w-1.5 h-1.5 rounded-full bg-zinc-900 mt-1.5 shrink-0" />
                  )}
                  <div className={!n.read_at ? '' : 'pl-4'}>
                    <p className="text-sm font-medium text-zinc-900">{n.title}</p>
                    <p className="text-xs text-zinc-500 mt-0.5 leading-relaxed">{n.message}</p>
                    <p className="text-xs text-zinc-400 mt-1">
                      {new Date(n.created_at).toLocaleDateString('de-DE')}
                    </p>
                  </div>
                </div>
              </li>
            ))
          )}
        </ul>
      </PopoverContent>
    </Popover>
  );
}