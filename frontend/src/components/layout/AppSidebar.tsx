import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FileText, Home, LayoutDashboard, LogOut, PenLine, Search } from 'lucide-react';
import { folderApi, type Folder } from '@/api';
import { useAuthStore } from '@/store/auth-store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { Sidebar, SidebarContent, SidebarMenu, SidebarMenuItem } from '@/components/ui/sidebar';

function NavButton({ to, icon: Icon, label, active }: { to: string; icon: typeof Home; label: string; active: boolean }) {
  return <Button asChild variant={active ? 'secondary' : 'ghost'} className="w-full justify-start"><Link to={to}><Icon className="h-4 w-4" />{label}</Link></Button>;
}

export function AppSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const logout = useAuthStore((s) => s.logout);
  const isAdmin = location.pathname.startsWith('/admin');
  const [folders, setFolders] = useState<Folder[]>([]);
  const [loading, setLoading] = useState(!isAdmin);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAdmin) return;
    setLoading(true); setError('');
    folderApi.getRoots().then(setFolders).catch(() => setError('폴더 정보를 불러오지 못했습니다.')).finally(() => setLoading(false));
  }, [isAdmin]);

  const handleLogout = () => { logout(); navigate('/login'); };

  return <Sidebar><SidebarContent><Card className="border-0 bg-transparent shadow-none"><CardHeader className="p-2"><CardTitle className="flex items-center gap-2 text-xl"><FileText className="h-6 w-6 text-primary" />CMS</CardTitle></CardHeader></Card><SidebarMenu>{isAdmin ? <><SidebarMenuItem><NavButton to="/admin" icon={LayoutDashboard} label="Dashboard" active={location.pathname === '/admin'} /></SidebarMenuItem><SidebarMenuItem><NavButton to="/admin/articles" icon={Search} label="게시글관리" active={location.pathname.startsWith('/admin/articles')} /></SidebarMenuItem><SidebarMenuItem><NavButton to="/admin/article/new" icon={PenLine} label="새게시글" active={location.pathname === '/admin/article/new'} /></SidebarMenuItem><SidebarMenuItem><Button variant="ghost" className="w-full justify-start" onClick={handleLogout}><LogOut className="h-4 w-4" />로그아웃</Button></SidebarMenuItem></> : <><SidebarMenuItem><NavButton to="/portal" icon={Home} label="Home" active={location.pathname === '/portal'} /></SidebarMenuItem></>}</SidebarMenu>{!isAdmin ? <Card><CardHeader className="pb-2"><CardTitle className="text-sm">폴더</CardTitle></CardHeader><CardContent><ScrollArea className="h-48">{loading ? <section className="grid gap-2"><Skeleton className="h-8" /><Skeleton className="h-8" /></section> : error ? <p className="text-sm text-destructive">{error}</p> : folders.length === 0 ? <p className="text-sm text-muted-foreground">폴더가 없습니다.</p> : <SidebarMenu>{folders.map((folder) => <SidebarMenuItem key={folder.folderCode}><Button variant="ghost" className="w-full justify-start"><FileText className="h-4 w-4" />{folder.name}</Button></SidebarMenuItem>)}</SidebarMenu>}</ScrollArea></CardContent></Card> : null}</SidebarContent></Sidebar>;
}
