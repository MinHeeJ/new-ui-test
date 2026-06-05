import * as React from 'react';
import { Menu } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from './button';
const SidebarContext = React.createContext({ open: true, setOpen: (_: boolean) => {} });
function SidebarProvider({ children }: { children: React.ReactNode }) { const [open, setOpen] = React.useState(true); return <SidebarContext.Provider value={{ open, setOpen }}><div className="min-h-screen bg-background text-foreground md:grid md:grid-cols-[18rem_1fr]">{children}</div></SidebarContext.Provider>; }
function Sidebar({ className, ...props }: React.HTMLAttributes<HTMLElement>) { const { open } = React.useContext(SidebarContext); return <aside className={cn('border-r border-border bg-sidebar text-sidebar-foreground', open ? 'block' : 'hidden md:block', className)} {...props} />; }
function SidebarContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) { return <div className={cn('flex h-full flex-col gap-4 p-4', className)} {...props} />; }
function SidebarMenu({ className, ...props }: React.HTMLAttributes<HTMLUListElement>) { return <ul className={cn('grid gap-1', className)} {...props} />; }
function SidebarMenuItem({ className, ...props }: React.LiHTMLAttributes<HTMLLIElement>) { return <li className={cn('list-none', className)} {...props} />; }
function SidebarInset({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) { return <div className={cn('min-w-0', className)} {...props} />; }
function SidebarTrigger() { const { open, setOpen } = React.useContext(SidebarContext); return <Button variant="ghost" size="icon" onClick={() => setOpen(!open)} aria-label="사이드바 토글"><Menu className="h-5 w-5" /></Button>; }
export { SidebarProvider, Sidebar, SidebarContent, SidebarMenu, SidebarMenuItem, SidebarInset, SidebarTrigger };
