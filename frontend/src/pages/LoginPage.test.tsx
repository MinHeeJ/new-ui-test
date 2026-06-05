import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LoginPage } from './LoginPage';

const mocks = vi.hoisted(() => ({
  loginApi: vi.fn(),
  loginStore: vi.fn(),
}));
const { loginApi, loginStore } = mocks;

vi.mock('@/api', () => ({
  authApi: { login: mocks.loginApi },
}));

vi.mock('@/store/auth-store', () => ({
  useAuthStore: (selector: (state: { login: typeof loginStore }) => unknown) => selector({ login: mocks.loginStore }),
}));

function renderLogin() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin" element={<div>관리자 홈</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('LoginPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('로그인 폼을 렌더링하고 성공 시 JWT 저장 액션 호출 후 /admin으로 이동한다', async () => {
    const user = userEvent.setup();
    loginApi.mockResolvedValueOnce({ token: 'jwt-token', username: 'admin' });
    renderLogin();

    expect(screen.getByRole('heading', { name: 'CMS 관리자 로그인' })).toBeInTheDocument();
    await user.type(screen.getByLabelText('비밀번호'), 'secret');
    await user.click(screen.getByRole('button', { name: '로그인' }));

    await waitFor(() => expect(loginApi).toHaveBeenCalledWith('admin', 'secret'));
    expect(loginStore).toHaveBeenCalledWith('jwt-token', 'admin');
    expect(await screen.findByText('관리자 홈')).toBeInTheDocument();
  });

  it('로그인 실패 시 에러 메시지를 표시한다', async () => {
    const user = userEvent.setup();
    loginApi.mockRejectedValueOnce(new Error('bad credentials'));
    renderLogin();

    await user.type(screen.getByLabelText('비밀번호'), 'wrong');
    await user.click(screen.getByRole('button', { name: '로그인' }));

    expect(await screen.findByText('로그인에 실패했습니다. 계정 정보를 확인하세요.')).toBeInTheDocument();
  });
});
