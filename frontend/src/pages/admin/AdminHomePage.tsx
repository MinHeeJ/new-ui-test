import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, PenLine, Radio, ScrollText } from 'lucide-react';
import { searchApi, type Article } from '@/api';
import { EmptyState, ErrorState, LoadingState } from '@/components/DataState';
import { StatusBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export function AdminHomePage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => { setLoading(true); setError(''); searchApi.search({ keyword: '', portalMode: false }).then(setArticles).catch(() => setError('대시보드 데이터를 불러오지 못했습니다.')).finally(() => setLoading(false)); }, []);
  const draftCount = useMemo(() => articles.filter((a) => a.status === 'DRAFT').length, [articles]);
  const publishedCount = useMemo(() => articles.filter((a) => a.status === 'PUBLISHED').length, [articles]);
  return <section className="grid gap-6"><Card><CardHeader className="flex flex-row items-center justify-between"><section><CardTitle className="text-3xl">관리자 Dashboard</CardTitle><CardDescription>게시글 상태와 최근 콘텐츠를 확인합니다.</CardDescription></section><Button asChild><Link to="/admin/article/new"><PenLine className="h-4 w-4" />새 게시글</Link></Button></CardHeader></Card>{loading ? <LoadingState rows={4} /> : error ? <ErrorState message={error} /> : <><section className="grid gap-4 md:grid-cols-3"><Card><CardHeader><CardTitle className="flex items-center gap-2"><FileText className="h-5 w-5" />전체</CardTitle></CardHeader><CardContent className="text-3xl font-bold">{articles.length}</CardContent></Card><Card><CardHeader><CardTitle className="flex items-center gap-2"><ScrollText className="h-5 w-5" />초안</CardTitle></CardHeader><CardContent className="text-3xl font-bold">{draftCount}</CardContent></Card><Card><CardHeader><CardTitle className="flex items-center gap-2"><Radio className="h-5 w-5" />발행</CardTitle></CardHeader><CardContent className="text-3xl font-bold">{publishedCount}</CardContent></Card></section>{articles.length === 0 ? <EmptyState title="최근 게시글이 없습니다" description="검색 정책상 빈 검색 결과가 반환될 수 있습니다. 새 게시글을 작성하거나 게시글 관리에서 검색하세요." /> : <Card><CardHeader><CardTitle>최근 게시글</CardTitle></CardHeader><CardContent><Table><TableHeader><TableRow><TableHead>제목</TableHead><TableHead>상태</TableHead><TableHead>수정일</TableHead></TableRow></TableHeader><TableBody>{articles.slice(0, 5).map((article) => <TableRow key={article.articleCode}><TableCell><Link className="font-medium hover:underline" to={`/admin/article/${article.articleCode}`}>{article.title}</Link></TableCell><TableCell><StatusBadge status={article.status} /></TableCell><TableCell>{article.updatedAt ? new Date(article.updatedAt).toLocaleString() : '-'}</TableCell></TableRow>)}</TableBody></Table></CardContent></Card>}</>}</section>;
}
