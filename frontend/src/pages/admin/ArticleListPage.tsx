import { FormEvent, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { searchApi, type Article, type ArticleStatus } from '@/api';
import { EmptyState, ErrorState, LoadingState } from '@/components/DataState';
import { StatusBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

type Filter = 'ALL' | ArticleStatus;
export function ArticleListPage() {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const [filter, setFilter] = useState<Filter>('ALL');
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = async (query = keyword) => { setLoading(true); setError(''); try { setArticles(await searchApi.search({ keyword: query, portalMode: false })); } catch { setError('게시글 목록을 불러오지 못했습니다.'); } finally { setLoading(false); } };
  useEffect(() => { void load(''); }, []);
  const filtered = useMemo(() => filter === 'ALL' ? articles : articles.filter((article) => article.status === filter), [articles, filter]);
  const handleSearch = (event: FormEvent) => { event.preventDefault(); void load(keyword); };
  return <section className="grid gap-6"><Card><CardHeader><CardTitle className="text-3xl">게시글 관리</CardTitle><CardDescription>상태 탭과 키워드로 게시글을 필터링합니다.</CardDescription></CardHeader><CardContent className="grid gap-4"><form onSubmit={handleSearch} className="flex gap-2"><Input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="2자 이상 검색" /><Button><Search className="h-4 w-4" />검색</Button></form><Tabs value={filter} onValueChange={(value) => setFilter(value as Filter)}><TabsList><TabsTrigger value="ALL">전체</TabsTrigger><TabsTrigger value="DRAFT">초안</TabsTrigger><TabsTrigger value="PUBLISHED">발행</TabsTrigger><TabsTrigger value="OFFLINE">오프라인</TabsTrigger></TabsList></Tabs></CardContent></Card>{loading ? <LoadingState rows={4} /> : error ? <ErrorState message={error} /> : filtered.length === 0 ? <EmptyState title="조건에 맞는 게시글이 없습니다" description="검색어 또는 상태 필터를 변경하세요." /> : <Card><CardContent className="p-0"><Table><TableHeader><TableRow><TableHead>번호</TableHead><TableHead>제목</TableHead><TableHead>상태</TableHead><TableHead>수정일</TableHead></TableRow></TableHeader><TableBody>{filtered.map((article, index) => <TableRow key={article.articleCode} className="cursor-pointer" onClick={() => navigate(`/admin/article/${article.articleCode}`)}><TableCell>{index + 1}</TableCell><TableCell className="font-medium">{article.title}</TableCell><TableCell><StatusBadge status={article.status} /></TableCell><TableCell>{article.updatedAt ? new Date(article.updatedAt).toLocaleString() : '-'}</TableCell></TableRow>)}</TableBody></Table></CardContent></Card>}</section>;
}
