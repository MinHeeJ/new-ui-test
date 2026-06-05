import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Eye, Radio, Save, Trash2, WifiOff } from 'lucide-react';
import { articleApi, type Article } from '@/api';
import { EmptyState, ErrorState, LoadingState } from '@/components/DataState';
import { MarkdownRenderer } from '@/components/MarkdownRenderer';
import { StatusBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

const defaultContent = '# 새 게시글\n\nMarkdown으로 본문을 작성하세요.';

export function ArticleEditPage() {
  const { articleCode } = useParams();
  const navigate = useNavigate();
  const isNew = !articleCode;
  const [article, setArticle] = useState<Article | null>(null);
  const [title, setTitle] = useState('');
  const [contentMd, setContentMd] = useState(defaultContent);
  const [folderCode, setFolderCode] = useState('');
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const canPublish = article?.status === 'DRAFT';
  const canOffline = article?.status === 'PUBLISHED';
  const payload = useMemo(() => ({ title, contentMd, folderCode: folderCode || null }), [title, contentMd, folderCode]);

  useEffect(() => {
    if (isNew || !articleCode) { setLoading(false); return; }
    setLoading(true); setError('');
    articleApi.getDetail(articleCode).then((data) => { setArticle(data); setTitle(data.title); setContentMd(data.contentMd); setFolderCode(data.folderCode ?? ''); }).catch(() => setError('게시글을 불러오지 못했습니다.')).finally(() => setLoading(false));
  }, [articleCode, isNew]);

  const handleSave = async (event: FormEvent) => {
    event.preventDefault(); setSaving(true); setError('');
    try {
      if (isNew) { const created = await articleApi.create(payload); navigate(`/admin/article/${created.articleCode}`); }
      else if (articleCode) { const updated = await articleApi.update(articleCode, payload); setArticle(updated); setTitle(updated.title); setContentMd(updated.contentMd); }
    } catch { setError('저장에 실패했습니다. 제목과 본문을 확인하세요.'); }
    finally { setSaving(false); }
  };
  const handlePublish = async () => { if (!articleCode) return; setSaving(true); setError(''); try { const updated = await articleApi.publish(articleCode); setArticle(updated); } catch { setError('초안 상태의 게시글만 발행할 수 있습니다.'); } finally { setSaving(false); } };
  const handleOffline = async () => { if (!articleCode) return; setSaving(true); setError(''); try { const updated = await articleApi.offline(articleCode); setArticle(updated); } catch { setError('발행 상태의 게시글만 오프라인 처리할 수 있습니다.'); } finally { setSaving(false); } };
  const handleDelete = async () => { if (!articleCode || !window.confirm('게시글을 삭제할까요?')) return; setSaving(true); setError(''); try { await articleApi.delete(articleCode); navigate('/admin'); } catch { setError('삭제에 실패했습니다.'); } finally { setSaving(false); } };

  if (loading) return <LoadingState rows={4} />;
  if (error && !isNew && !article) return <ErrorState message={error} />;
  if (!isNew && !article) return <EmptyState title="게시글이 없습니다" />;

  return <section className="grid gap-6"><header className="flex items-center justify-between"><Button asChild variant="ghost"><Link to="/admin/articles"><ArrowLeft className="h-4 w-4" />게시글 목록</Link></Button>{article ? <StatusBadge status={article.status} /> : null}</header><form onSubmit={handleSave} className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"><Card><CardHeader><CardTitle>{isNew ? '새 게시글 작성' : '게시글 수정'}</CardTitle><CardDescription>저장 시 신규 게시글은 초안으로 생성되고, 발행 게시글 수정 시 초안으로 전환됩니다.</CardDescription></CardHeader><CardContent className="grid gap-4"><section className="grid gap-2"><Label htmlFor="title">제목</Label><Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="게시글 제목" /></section><section className="grid gap-2"><Label htmlFor="folderCode">폴더 코드</Label><Input id="folderCode" value={folderCode} onChange={(e) => setFolderCode(e.target.value)} placeholder="선택 사항" /></section><section className="grid gap-2"><Label htmlFor="contentMd">Markdown 본문</Label><Textarea id="contentMd" className="min-h-[420px] font-mono" value={contentMd} onChange={(e) => setContentMd(e.target.value)} /></section>{error ? <p className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">{error}</p> : null}</CardContent><CardFooter className="flex flex-wrap gap-2"><Button loading={saving} disabled={!title || !contentMd}><Save className="h-4 w-4" />저장</Button>{!isNew ? <Button type="button" variant="secondary" disabled={!canPublish || saving} onClick={handlePublish}><Radio className="h-4 w-4" />발행</Button> : null}{!isNew ? <Button type="button" variant="outline" disabled={!canOffline || saving} onClick={handleOffline}><WifiOff className="h-4 w-4" />오프라인</Button> : null}{!isNew ? <Button type="button" variant="destructive" disabled={saving} onClick={handleDelete}><Trash2 className="h-4 w-4" />삭제</Button> : null}</CardFooter></Card><Card><CardHeader><CardTitle className="flex items-center gap-2"><Eye className="h-5 w-5" />실시간 미리보기</CardTitle><CardDescription>Markdown 렌더링 결과를 즉시 확인합니다.</CardDescription></CardHeader><CardContent><MarkdownRenderer content={contentMd || '본문이 비어 있습니다.'} /></CardContent></Card></form></section>;
}
