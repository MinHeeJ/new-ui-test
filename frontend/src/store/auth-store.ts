import { create } from 'zustand';

interface AuthState { token: string | null; username: string | null; isAuthenticated: boolean; login: (token: string, username: string) => void; logout: () => void }
const initialToken = localStorage.getItem('cms_token');
const initialUsername = localStorage.getItem('cms_username');
export const useAuthStore = create<AuthState>((set) => ({
  token: initialToken,
  username: initialUsername,
  isAuthenticated: Boolean(initialToken),
  login: (token, username) => { localStorage.setItem('cms_token', token); localStorage.setItem('cms_username', username); set({ token, username, isAuthenticated: true }); },
  logout: () => { localStorage.removeItem('cms_token'); localStorage.removeItem('cms_username'); set({ token: null, username: null, isAuthenticated: false }); },
}));
