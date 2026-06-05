import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Search } from 'lucide-react';
import { searchApi, type Article } from '@/api';
import { EmptyState, ErrorState, LoadingState } from '@/components/DataState';
import { MarkdownRenderer } from '@/components/MarkdownRenderer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

export function PortalHomePage() {
  const [keyword, setKeyword] = useState('');
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const loadArticles = async (query = keyword) => { setLoading(true); setError(''); try { setArticles(await searchApi.search({ keyword: query, portalMode: true })); } catch { setError('게시글 목록을 불러오지 못했습니다.'); } finally { setLoading(false); } };
  useEffect(() => { void loadArticles(''); }, []);
  const handleSearch = (event: FormEvent) => { event.preventDefault(); void loadArticles(keyword); };
  return <section className="grid gap-6"><Card><CardHeader><CardTitle className="text-4xl">CMS 포털</CardTitle><CardDescription>발행된 콘텐츠만 탐색하고 Markdown 문서를 읽을 수 있습니다.</CardDescription></CardHeader><CardContent><form onSubmit={handleSearch} className="flex gap-2"><Input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="2자 이상 검색어를 입력하세요" /><Button><Search className="h-4 w-4" />검색</Button></form></CardContent></Card>{loading ? <LoadingState rows={3} /> : error ? <ErrorState message={error} /> : articles.length === 0 ? <EmptyState title="발행된 게시글이 없습니다" description="검색어를 입력하거나 관리자가 게시글을 발행하면 이곳에 표시됩니다." /> : <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{articles.map((article) => <Card key={article.articleCode} className="transition hover:border-primary"><CardHeader><CardTitle className="line-clamp-2"><Link to={`/portal/article/${article.articleCode}`}>{article.title}</Link></CardTitle><CardDescription className="flex items-center gap-2"><CalendarDays className="h-4 w-4" />{article.publishedAt ? new Date(article.publishedAt).toLocaleString() : '발행일 없음'}</CardDescription></CardHeader><CardContent><p className="line-clamp-3 text-sm text-muted-foreground">{article.contentMd}</p></CardContent></Card>)}</section>}</section>;
}
