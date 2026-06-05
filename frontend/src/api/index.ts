import axios from 'axios';

export interface Result<T> { code: number; message: string; data: T }
export type ArticleStatus = 'DRAFT' | 'PUBLISHED' | 'OFFLINE';
export interface Article { id?: number; articleCode: string; folderCode?: string | null; title: string; contentMd: string; status: ArticleStatus; publishedAt?: string | null; updatedAt?: string | null; createdAt?: string | null }
export interface Folder { id?: number; folderCode: string; parentCode?: string | null; name: string }
export interface LoginResponse { token: string; username: string; role: string }
export interface ArticlePayload { title: string; contentMd: string; folderCode?: string | null }

const api = axios.create({ baseURL: '/api' });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cms_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use((response) => response, (error) => {
  if (error.response?.status === 401 && window.location.pathname !== '/login') {
    localStorage.removeItem('cms_token');
    localStorage.removeItem('cms_username');
    window.location.href = '/login';
  }
  return Promise.reject(error);
});

const unwrap = async <T>(promise: Promise<{ data: Result<T> }>) => (await promise).data.data;
export const authApi = { login: (username: string, password: string) => unwrap<LoginResponse>(api.post('/auth/login', { username, password })), logout: () => unwrap<string>(api.post('/auth/logout')) };
export const folderApi = { getRoots: () => unwrap<Folder[]>(api.get('/folders')), getChildren: (folderCode: string) => unwrap<Folder[]>(api.get(`/folders/${folderCode}/children`)) };
export const articleApi = { getDetail: (articleCode: string) => unwrap<Article>(api.get(`/articles/${articleCode}`)), create: (payload: ArticlePayload) => unwrap<Article>(api.post('/articles', payload)), update: (articleCode: string, payload: ArticlePayload) => unwrap<Article>(api.put(`/articles/${articleCode}`, payload)), delete: (articleCode: string) => unwrap<string>(api.delete(`/articles/${articleCode}`)), publish: (articleCode: string) => unwrap<Article>(api.put(`/articles/${articleCode}/publish`)), offline: (articleCode: string) => unwrap<Article>(api.put(`/articles/${articleCode}/offline`)) };
export const searchApi = { search: (params: { keyword?: string; portalMode?: boolean }) => unwrap<Article[]>(api.get('/search', { params })) };
export default api;
