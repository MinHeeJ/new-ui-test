import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { PortalLayout } from './PortalLayout';

vi.mock('./AppSidebar', () => ({
  AppSidebar: () => <aside>포털 사이드바</aside>,
}));

describe('PortalLayout', () => {
  it('포털 헤더, 사이드바, Outlet 콘텐츠를 렌더링하고 검색창 입력 및 관리자 링크를 제공한다', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/portal']}>
        <Routes>
          <Route element={<PortalLayout />}>
            <Route path="/portal" element={<div>포털 본문</div>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('포털 사이드바')).toBeInTheDocument();
    expect(screen.getByText('포털')).toBeInTheDocument();
    expect(screen.getByText('포털 본문')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '관리자' })).toHaveAttribute('href', '/login');

    const search = screen.getByPlaceholderText('콘텐츠 검색');
    await user.type(search, '가이드');
    expect(search).toHaveValue('가이드');
  });
});
