import { AlertCircle, Inbox } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
export function LoadingState({ rows = 3 }: { rows?: number }) { return <section className="grid gap-3">{Array.from({ length: rows }).map((_, idx) => <Skeleton key={idx} className="h-20 w-full" />)}</section>; }
export function EmptyState({ title, description }: { title: string; description?: string }) { return <Card><CardContent className="flex flex-col items-center gap-2 p-10 text-center"><Inbox className="h-10 w-10 text-muted-foreground" /><h3 className="text-lg font-semibold">{title}</h3>{description ? <p className="text-sm text-muted-foreground">{description}</p> : null}</CardContent></Card>; }
export function ErrorState({ message }: { message: string }) { return <Card className="border-destructive/50"><CardContent className="flex items-center gap-3 p-6 text-destructive"><AlertCircle className="h-5 w-5" /><p className="text-sm font-medium">{message}</p></CardContent></Card>; }
