import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, User } from 'lucide-react';
import { authApi } from '@/api';
import { useAuthStore } from '@/store/auth-store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function LoginPage() {
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault(); setLoading(true); setError('');
    try { const response = await authApi.login(username, password); login(response.token, response.username); navigate('/admin'); }
    catch { setError('로그인에 실패했습니다. 계정 정보를 확인하세요.'); }
    finally { setLoading(false); }
  };
  return <main className="grid min-h-screen place-items-center bg-muted/30 p-6"><Card className="w-full max-w-md"><CardHeader className="text-center"><CardTitle className="text-3xl">CMS 관리자 로그인</CardTitle><CardDescription>JWT 인증 후 관리자 영역으로 이동합니다.</CardDescription></CardHeader><form onSubmit={handleSubmit}><CardContent className="grid gap-4"><section className="grid gap-2"><Label htmlFor="username" className="flex items-center gap-2"><User className="h-4 w-4" />아이디</Label><Input id="username" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="admin" /></section><section className="grid gap-2"><Label htmlFor="password" className="flex items-center gap-2"><Lock className="h-4 w-4" />비밀번호</Label><Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="비밀번호" /></section>{error ? <p className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">{error}</p> : null}</CardContent><CardFooter><Button className="w-full" loading={loading} disabled={!username || !password}>로그인</Button></CardFooter></form></Card></main>;
}
