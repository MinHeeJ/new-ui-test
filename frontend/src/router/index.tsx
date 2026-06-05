import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { PrivateRoute } from '@/components/PrivateRoute';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { LoginPage } from '@/pages/LoginPage';
import { AdminHomePage } from '@/pages/admin/AdminHomePage';
import { ArticleEditPage } from '@/pages/admin/ArticleEditPage';
import { ArticleListPage } from '@/pages/admin/ArticleListPage';
import { ArticleReadPage } from '@/pages/portal/ArticleReadPage';
import { PortalHomePage } from '@/pages/portal/PortalHomePage';

export function AppRouter() {
  return <BrowserRouter><Routes><Route path="/" element={<Navigate to="/portal" replace />} /><Route path="/login" element={<LoginPage />} /><Route path="/portal" element={<PortalLayout />}><Route index element={<PortalHomePage />} /><Route path="article/:articleCode" element={<ArticleReadPage />} /></Route><Route element={<PrivateRoute />}><Route path="/admin" element={<AdminLayout />}><Route index element={<AdminHomePage />} /><Route path="articles" element={<ArticleListPage />} /><Route path="article/new" element={<ArticleEditPage />} /><Route path="article/:articleCode" element={<ArticleEditPage />} /></Route></Route></Routes></BrowserRouter>;
}
