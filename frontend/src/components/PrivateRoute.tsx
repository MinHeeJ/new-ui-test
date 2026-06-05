import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/auth-store';
export function PrivateRoute() { const location = useLocation(); const isAuthenticated = useAuthStore((s) => s.isAuthenticated); return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace state={{ from: location }} />; }
