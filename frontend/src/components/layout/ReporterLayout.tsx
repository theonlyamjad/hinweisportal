import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { logout } from '../../api/auth';
import {Sidebar,SidebarContent,SidebarFooter,SidebarGroup,SidebarGroupContent,SidebarHeader,SidebarMenu,SidebarMenuButton,SidebarMenuItem,SidebarProvider,SidebarTrigger,} from '@/components/ui/sidebar';
import { LayoutDashboard, Send, List, Search, LogOut } from 'lucide-react';
import NotificationBell from '../ui/NotificationBell';

const navItems = [
  { to: '/dashboard', label: 'Übersicht', icon: LayoutDashboard },
  { to: '/submit', label: 'Hinweis einreichen', icon: Send },
  { to: '/my-hints', label: 'Meine Hinweise', icon: List },
  { to: '/track', label: 'Hinweis verfolgen', icon: Search },
];

export default function ReporterLayout() {
  const { user, clearAuth } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    clearAuth();
    navigate('/login');
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-zinc-50">
        <Sidebar className="border-r border-zinc-200 bg-white">
          <SidebarHeader className="px-6 py-5 border-b border-zinc-100">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-zinc-900 flex items-center justify-center">
                <div className="w-2.5 h-2.5 rounded-full bg-white" />
              </div>
              <span className="font-semibold text-zinc-900 tracking-tight">Hinweisportal</span>
            </div>
          </SidebarHeader>

          <SidebarContent className="px-3 py-4">
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu>
                  {navItems.map((item) => (
                    <SidebarMenuItem key={item.to}>
                      <SidebarMenuButton asChild>
                        <NavLink
                          to={item.to}
                          className={({ isActive }) =>
                            `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                              isActive
                                ? 'bg-zinc-900 text-white'
                                : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                            }`
                          }
                        >
                          <item.icon className="w-4 h-4" />
                          {item.label}
                        </NavLink>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter className="px-4 py-4 border-t border-zinc-100">
            <div className="flex items-center justify-between mb-3 px-2">
              <div>
                <p className="text-sm font-medium text-zinc-900">{user?.name}</p>
                <p className="text-xs text-zinc-400">{user?.email}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-500 hover:bg-red-50 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Abmelden
            </button>
          </SidebarFooter>
        </Sidebar>

        <div className="flex-1 flex flex-col min-w-0">
          {/* Topbar */}
          <header className="h-14 border-b border-zinc-200 bg-white flex items-center justify-between px-6">
            <SidebarTrigger className="text-zinc-500 hover:text-zinc-900" />
            <NotificationBell />
          </header>

          {/* Page content */}
          <main className="flex-1 p-8">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}