import { Badge } from '@/components/ui/badge';
import type { ArticleStatus } from '@/api';
const labels: Record<ArticleStatus, string> = { PUBLISHED: '발행', DRAFT: '초안', OFFLINE: '오프라인' };
const variants: Record<ArticleStatus, 'default' | 'secondary' | 'destructive'> = { PUBLISHED: 'default', DRAFT: 'secondary', OFFLINE: 'destructive' };
export function StatusBadge({ status }: { status: ArticleStatus }) { return <Badge variant={variants[status]}>{labels[status]}</Badge>; }
