import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ArticleEditPage } from './ArticleEditPage';

const mocks = vi.hoisted(() => ({
  getDetail: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  publish: vi.fn(),
  offline: vi.fn(),
  deleteArticle: vi.fn(),
}));
const { getDetail, create, update, publish, offline, deleteArticle } = mocks;

vi.mock('@/api', () => ({
  articleApi: {
    getDetail: mocks.getDetail,
    create: mocks.create,
    update: mocks.update,
    publish: mocks.publish,
    offline: mocks.offline,
    delete: mocks.deleteArticle,
  },
}));

function renderEditor(initialEntry: string, routePath: string) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path={routePath} element={<ArticleEditPage />} />
        <Route path="/admin/article/:articleCode" element={<div>저장 후 수정 화면</div>} />
        <Route path="/admin" element={<div>관리자 홈</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('ArticleEditPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('생성 화면을 렌더링하고 저장 시 POST 생성 API 호출 후 생성된 게시글로 이동한다', async () => {
    const user = userEvent.setup();
    create.mockResolvedValueOnce({ articleCode: 'NEW1' });
    renderEditor('/admin/article/new', '/admin/article/new');

    expect(screen.getByRole('heading', { name: '새 게시글 작성' })).toBeInTheDocument();
    await user.type(screen.getByLabelText('제목'), '신규 게시글');
    await user.clear(screen.getByLabelText('Markdown 본문'));
    await user.type(screen.getByLabelText('Markdown 본문'), '# 본문');
    await user.type(screen.getByLabelText('폴더 코드'), 'F001');
    await user.click(screen.getByRole('button', { name: /저장/i }));

    await waitFor(() => expect(create).toHaveBeenCalledWith({ title: '신규 게시글', contentMd: '# 본문', folderCode: 'F001' }));
    expect(await screen.findByText('저장 후 수정 화면')).toBeInTheDocument();
  });

  it('수정 화면을 렌더링하고 저장, 발행, 삭제 인터랙션을 처리한다', async () => {
    const user = userEvent.setup();
    getDetail.mockResolvedValueOnce({ articleCode: 'A1', title: '기존 제목', contentMd: '# 기존', folderCode: null, status: 'DRAFT' });
    update.mockResolvedValueOnce({ articleCode: 'A1', title: '수정 제목', contentMd: '# 기존', folderCode: null, status: 'DRAFT' });
    publish.mockResolvedValueOnce({ articleCode: 'A1', title: '수정 제목', contentMd: '# 기존', folderCode: null, status: 'PUBLISHED' });
    deleteArticle.mockResolvedValueOnce(undefined);
    vi.spyOn(window, 'confirm').mockReturnValueOnce(true);

    renderEditor('/admin/article/A1', '/admin/article/:articleCode');

    expect(await screen.findByRole('heading', { name: '게시글 수정' })).toBeInTheDocument();
    expect(screen.getByText('초안')).toBeInTheDocument();

    await user.clear(screen.getByLabelText('제목'));
    await user.type(screen.getByLabelText('제목'), '수정 제목');
    await user.click(screen.getByRole('button', { name: /저장/i }));
    await waitFor(() => expect(update).toHaveBeenCalledWith('A1', { title: '수정 제목', contentMd: '# 기존', folderCode: null }));

    await user.click(screen.getByRole('button', { name: /발행/i }));
    await waitFor(() => expect(publish).toHaveBeenCalledWith('A1'));
    expect((await screen.findAllByText('발행')).length).toBeGreaterThan(0);

    await user.click(screen.getByRole('button', { name: /삭제/i }));
    await waitFor(() => expect(deleteArticle).toHaveBeenCalledWith('A1'));
    expect(await screen.findByText('관리자 홈')).toBeInTheDocument();
  });

  it('상세 API 실패 시 에러 상태를 렌더링한다', async () => {
    getDetail.mockRejectedValueOnce(new Error('not found'));
    renderEditor('/admin/article/MISSING', '/admin/article/:articleCode');

    expect(await screen.findByText('게시글을 불러오지 못했습니다.')).toBeInTheDocument();
  });
});
