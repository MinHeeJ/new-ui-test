import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AdminLayout } from './AdminLayout';

vi.mock('./AppSidebar', () => ({
  AppSidebar: () => <aside>관리자 사이드바</aside>,
}));

describe('AdminLayout', () => {
  it('상단 헤더, 관리자 사이드바, Outlet 콘텐츠를 렌더링하고 검색창 입력을 허용한다', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<div>대시보드 본문</div>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('관리자 사이드바')).toBeInTheDocument();
    expect(screen.getByText('관리자')).toBeInTheDocument();
    expect(screen.getByText('대시보드 본문')).toBeInTheDocument();
    expect(screen.getByText('AD')).toBeInTheDocument();

    const search = screen.getByPlaceholderText('게시글 검색');
    await user.type(search, '공지');
    expect(search).toHaveValue('공지');
  });
});
