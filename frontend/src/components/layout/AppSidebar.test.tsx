import { MemoryRouter, useLocation } from 'react-router-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppSidebar } from './AppSidebar';

const mocks = vi.hoisted(() => ({
  getRoots: vi.fn(),
  logout: vi.fn(),
}));
const { getRoots, logout } = mocks;

vi.mock('@/api', () => ({
  folderApi: { getRoots: mocks.getRoots },
}));

vi.mock('@/store/auth-store', () => ({
  useAuthStore: (selector: (state: { logout: typeof logout }) => unknown) => selector({ logout: mocks.logout }),
}));

function LocationProbe() {
  const location = useLocation();
  return <div data-testid="current-path">{location.pathname}</div>;
}

function renderSidebar(path: string) {
  window.history.pushState({}, '', path);
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppSidebar />
      <LocationProbe />
    </MemoryRouter>,
  );
}

describe('AppSidebar', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getRoots.mockResolvedValue([]);
  });

  it('관리자 경로에서 관리자 메뉴를 렌더링하고 로그아웃하면 로그인 화면으로 이동한다', async () => {
    const user = userEvent.setup();
    renderSidebar('/admin/articles');

    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('게시글관리')).toBeInTheDocument();
    expect(screen.getByText('새게시글')).toBeInTheDocument();
    expect(getRoots).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: /로그아웃/i }));

    expect(logout).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('current-path')).toHaveTextContent('/login');
  });

  it('포털 경로에서 Home과 루트 폴더 트리를 렌더링한다', async () => {
    getRoots.mockResolvedValueOnce([
      { folderCode: 'F001', name: '공지사항' },
      { folderCode: 'F002', name: '가이드' },
    ]);

    renderSidebar('/portal');

    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(getRoots).toHaveBeenCalledTimes(1);
    expect(await screen.findByText('공지사항')).toBeInTheDocument();
    expect(screen.getByText('가이드')).toBeInTheDocument();
  });

  it('포털 폴더 API 실패 시 오류 메시지를 보여준다', async () => {
    getRoots.mockRejectedValueOnce(new Error('network'));

    renderSidebar('/portal');

    await waitFor(() => expect(screen.getByText('폴더 정보를 불러오지 못했습니다.')).toBeInTheDocument());
  });
});
