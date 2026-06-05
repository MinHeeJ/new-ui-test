import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AdminHomePage } from './AdminHomePage';

const mocks = vi.hoisted(() => ({ search: vi.fn() }));
const { search } = mocks;

vi.mock('@/api', () => ({
  searchApi: { search: mocks.search },
}));

describe('AdminHomePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('대시보드 통계와 최근 게시글을 렌더링하고 새 게시글 링크로 이동한다', async () => {
    const user = userEvent.setup();
    search.mockResolvedValueOnce([
      { articleCode: 'A1', title: '첫 게시글', status: 'DRAFT', updatedAt: '2026-06-01T10:00:00Z' },
      { articleCode: 'A2', title: '발행 게시글', status: 'PUBLISHED', updatedAt: '2026-06-02T10:00:00Z' },
    ]);

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route path="/admin" element={<AdminHomePage />} />
          <Route path="/admin/article/new" element={<div>새 게시글 화면</div>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText('첫 게시글')).toBeInTheDocument();
    expect(search).toHaveBeenCalledWith({ keyword: '', portalMode: false });
    expect(screen.getByText('발행 게시글')).toBeInTheDocument();
    expect(screen.getAllByText('초안').length).toBeGreaterThan(0);

    await user.click(screen.getByRole('link', { name: /새 게시글/i }));
    expect(screen.getByText('새 게시글 화면')).toBeInTheDocument();
  });

  it('빈 결과 상태를 렌더링한다', async () => {
    search.mockResolvedValueOnce([]);
    render(<MemoryRouter><AdminHomePage /></MemoryRouter>);

    expect(await screen.findByText('최근 게시글이 없습니다')).toBeInTheDocument();
  });

  it('API 실패 시 에러 상태를 렌더링한다', async () => {
    search.mockRejectedValueOnce(new Error('network'));
    render(<MemoryRouter><AdminHomePage /></MemoryRouter>);

    expect(await screen.findByText('대시보드 데이터를 불러오지 못했습니다.')).toBeInTheDocument();
  });
});
