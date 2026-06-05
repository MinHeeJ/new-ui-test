import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays } from 'lucide-react';
import { articleApi, type Article } from '@/api';
import { EmptyState, ErrorState, LoadingState } from '@/components/DataState';
import { MarkdownRenderer } from '@/components/MarkdownRenderer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function ArticleReadPage() {
  const { articleCode } = useParams();
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => { if (!articleCode) return; setLoading(true); setError(''); articleApi.getDetail(articleCode).then(setArticle).catch(() => setError('게시글을 불러오지 못했습니다. Draft 또는 Offline 게시글일 수 있습니다.')).finally(() => setLoading(false)); }, [articleCode]);
  return <section className="grid gap-6"><Button asChild variant="ghost" className="w-fit"><Link to="/portal"><ArrowLeft className="h-4 w-4" />목록으로</Link></Button>{loading ? <LoadingState rows={2} /> : error ? <ErrorState message={error} /> : !article ? <EmptyState title="게시글이 없습니다" /> : <><Card><CardHeader><CardTitle className="text-4xl">{article.title}</CardTitle><CardDescription className="flex items-center gap-2"><CalendarDays className="h-4 w-4" />{article.publishedAt ? new Date(article.publishedAt).toLocaleString() : '발행일 없음'}</CardDescription></CardHeader><CardContent><p className="text-sm text-muted-foreground">articleCode: {article.articleCode}</p></CardContent></Card><MarkdownRenderer content={article.contentMd} /></>}</section>;
}
