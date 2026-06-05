import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ArticleListPage } from './ArticleListPage';

const mocks = vi.hoisted(() => ({ search: vi.fn() }));
const { search } = mocks;

vi.mock('@/api', () => ({
  searchApi: { search: mocks.search },
}));

describe('ArticleListPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('게시글 테이블을 렌더링하고 상태 필터, 검색, 행 클릭 이동을 처리한다', async () => {
    const user = userEvent.setup();
    search
      .mockResolvedValueOnce([
        { articleCode: 'A1', title: '초안 글', status: 'DRAFT', updatedAt: '2026-06-01T10:00:00Z' },
        { articleCode: 'A2', title: '발행 글', status: 'PUBLISHED', updatedAt: '2026-06-02T10:00:00Z' },
      ])
      .mockResolvedValueOnce([{ articleCode: 'A3', title: '검색 글', status: 'OFFLINE', updatedAt: null }]);

    render(
      <MemoryRouter initialEntries={['/admin/articles']}>
        <Routes>
          <Route path="/admin/articles" element={<ArticleListPage />} />
          <Route path="/admin/article/:articleCode" element={<div>수정 화면</div>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText('초안 글')).toBeInTheDocument();
    expect(screen.getByText('발행 글')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: '초안' }));
    expect(screen.getByText('초안 글')).toBeInTheDocument();
    expect(screen.queryByText('발행 글')).not.toBeInTheDocument();

    await user.type(screen.getByPlaceholderText('2자 이상 검색'), '검색');
    await user.click(screen.getByRole('button', { name: /검색/i }));
    await waitFor(() => expect(search).toHaveBeenLastCalledWith({ keyword: '검색', portalMode: false }));

    await user.click(screen.getByRole('tab', { name: '전체' }));
    expect(await screen.findByText('검색 글')).toBeInTheDocument();
    await user.click(screen.getByText('검색 글'));
    expect(screen.getByText('수정 화면')).toBeInTheDocument();
  });

  it('빈 결과와 API 오류 상태를 렌더링한다', async () => {
    search.mockResolvedValueOnce([]);
    const { unmount } = render(<MemoryRouter><ArticleListPage /></MemoryRouter>);
    expect(await screen.findByText('조건에 맞는 게시글이 없습니다')).toBeInTheDocument();
    unmount();

    search.mockRejectedValueOnce(new Error('network'));
    render(<MemoryRouter><ArticleListPage /></MemoryRouter>);
    expect(await screen.findByText('게시글 목록을 불러오지 못했습니다.')).toBeInTheDocument();
  });
});
