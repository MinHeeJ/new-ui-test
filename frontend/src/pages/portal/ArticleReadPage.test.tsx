import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ArticleReadPage } from './ArticleReadPage';

const mocks = vi.hoisted(() => ({ getDetail: vi.fn() }));
const { getDetail } = mocks;

vi.mock('@/api', () => ({
  articleApi: { getDetail: mocks.getDetail },
}));

describe('ArticleReadPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('게시글 상세를 불러와 MarkdownRenderer로 본문을 렌더링하고 목록 링크를 제공한다', async () => {
    const user = userEvent.setup();
    getDetail.mockResolvedValueOnce({
      articleCode: 'P1',
      title: '포털 상세',
      contentMd: '# 마크다운 제목\n\n**강조 본문**',
      publishedAt: '2026-06-01T10:00:00Z',
    });

    render(
      <MemoryRouter initialEntries={['/portal/article/P1']}>
        <Routes>
          <Route path="/portal/article/:articleCode" element={<ArticleReadPage />} />
          <Route path="/portal" element={<div>포털 목록</div>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByRole('heading', { name: '포털 상세' })).toBeInTheDocument();
    expect(getDetail).toHaveBeenCalledWith('P1');
    expect(screen.getByRole('heading', { name: '마크다운 제목' })).toBeInTheDocument();
    expect(screen.getByText('강조 본문')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /목록으로/i }));
    expect(screen.getByText('포털 목록')).toBeInTheDocument();
  });

  it('API 실패 시 에러 상태를 렌더링한다', async () => {
    getDetail.mockRejectedValueOnce(new Error('private'));
    render(
      <MemoryRouter initialEntries={['/portal/article/P1']}>
        <Routes>
          <Route path="/portal/article/:articleCode" element={<ArticleReadPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText('게시글을 불러오지 못했습니다. Draft 또는 Offline 게시글일 수 있습니다.')).toBeInTheDocument();
  });
});
