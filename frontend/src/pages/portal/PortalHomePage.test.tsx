import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PortalHomePage } from './PortalHomePage';

const mocks = vi.hoisted(() => ({ search: vi.fn() }));
const { search } = mocks;

vi.mock('@/api', () => ({
  searchApi: { search: mocks.search },
}));

describe('PortalHomePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('포털 최근 게시글 목록을 렌더링하고 검색 및 게시글 이동을 처리한다', async () => {
    const user = userEvent.setup();
    search
      .mockResolvedValueOnce([{ articleCode: 'P1', title: '포털 공지', contentMd: '본문 요약', publishedAt: '2026-06-01T10:00:00Z' }])
      .mockResolvedValueOnce([{ articleCode: 'P2', title: '검색 결과', contentMd: '검색 본문', publishedAt: null }]);

    render(
      <MemoryRouter initialEntries={['/portal']}>
        <Routes>
          <Route path="/portal" element={<PortalHomePage />} />
          <Route path="/portal/article/:articleCode" element={<div>게시글 읽기 화면</div>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText('포털 공지')).toBeInTheDocument();
    expect(search).toHaveBeenCalledWith({ keyword: '', portalMode: true });

    await user.type(screen.getByPlaceholderText('2자 이상 검색어를 입력하세요'), '검색어');
    await user.click(screen.getByRole('button', { name: /검색/i }));

    await waitFor(() => expect(search).toHaveBeenLastCalledWith({ keyword: '검색어', portalMode: true }));
    expect(await screen.findByText('검색 결과')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: '검색 결과' }));
    expect(screen.getByText('게시글 읽기 화면')).toBeInTheDocument();
  });

  it('빈 결과와 API 오류 상태를 렌더링한다', async () => {
    search.mockResolvedValueOnce([]);
    const { unmount } = render(<MemoryRouter><PortalHomePage /></MemoryRouter>);
    expect(await screen.findByText('발행된 게시글이 없습니다')).toBeInTheDocument();
    unmount();

    search.mockRejectedValueOnce(new Error('network'));
    render(<MemoryRouter><PortalHomePage /></MemoryRouter>);
    expect(await screen.findByText('게시글 목록을 불러오지 못했습니다.')).toBeInTheDocument();
  });
});
