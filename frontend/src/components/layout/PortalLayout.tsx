import { Link, Outlet } from 'react-router-dom';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from './AppSidebar';

export function PortalLayout() {
  return <SidebarProvider><AppSidebar /><SidebarInset><header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/95 px-6 backdrop-blur"><SidebarTrigger /><Separator orientation="vertical" className="h-6" /><Breadcrumb><BreadcrumbList><BreadcrumbItem><BreadcrumbPage>포털</BreadcrumbPage></BreadcrumbItem></BreadcrumbList></Breadcrumb><Input className="ml-auto max-w-xs" placeholder="콘텐츠 검색" /><Button asChild variant="outline"><Link to="/login">관리자</Link></Button><Avatar><AvatarFallback>CM</AvatarFallback></Avatar></header><main className="p-6"><Outlet /></main></SidebarInset></SidebarProvider>;
}
