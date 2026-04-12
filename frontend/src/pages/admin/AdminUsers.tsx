import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminGetUsers, adminUpdateRole } from '../../api/admin';
import type { Role } from '../../types';
import Spinner from '../../components/ui/Spinner';
import ErrorMessage from '../../components/ui/ErrorMessage';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users } from 'lucide-react';

export default function AdminUsers() {
  const queryClient = useQueryClient();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['admin-users'],
    queryFn: adminGetUsers,
  });

  const roleMutation = useMutation({
    mutationFn: ({ id, role }: { id: number; role: Role }) =>
      adminUpdateRole(id, role),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-users'] }),
  });

  const users = data?.data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 tracking-tight">Benutzer</h1>
        <p className="text-sm text-zinc-500 mt-1">Benutzerrollen und Berechtigungen verwalten.</p>
      </div>

      <Card className="border-zinc-200 shadow-none">
        <CardHeader className="px-6 py-4 border-b border-zinc-100 flex flex-row items-center gap-2">
          <Users className="w-4 h-4 text-zinc-400" />
          <CardTitle className="text-base font-semibold text-zinc-900">
            {isLoading ? 'Benutzer' : `${users.length} ${users.length !== 1 ? 'Benutzer' : 'Benutzer'}`}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <Spinner />
          ) : isError ? (
            <ErrorMessage />
          ) : users.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <p className="text-sm text-zinc-400">Keine Benutzer gefunden.</p>
            </div>
          ) : (
            <ul className="divide-y divide-zinc-100">
              {users.map((user) => (
                <li key={user.id} className="flex items-center justify-between px-6 py-4 hover:bg-zinc-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-9 h-9 rounded-full bg-zinc-100 flex items-center justify-center shrink-0">
                      <span className="text-sm font-semibold text-zinc-600">
                        {user.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-zinc-900">{user.name}</p>
                      <p className="text-xs text-zinc-400">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge
                      className={
                        user.role === 'admin'
                          ? 'bg-zinc-900 text-white border-zinc-900 text-xs'
                          : 'bg-zinc-100 text-zinc-600 border-zinc-200 text-xs'
                      }
                    >
                      {user.role === 'admin' ? 'Administrator' : 'Melder'}
                    </Badge>
                    <select
                      value={user.role}
                      onChange={(e) =>
                        roleMutation.mutate({ id: user.id, role: e.target.value as Role })
                      }
                      className="text-xs border border-zinc-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-zinc-900 bg-white text-zinc-600"
                    >
                      <option value="reporter">Melder</option>
                      <option value="admin">Administrator</option>
                    </select>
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