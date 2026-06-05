import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PrivateRoute } from './PrivateRoute';

let isAuthenticated = false;

vi.mock('@/store/auth-store', () => ({
  useAuthStore: (selector: (state: { isAuthenticated: boolean }) => unknown) => selector({ isAuthenticated }),
}));

function renderRoute() {
  return render(
    <MemoryRouter initialEntries={['/admin']}>
      <Routes>
        <Route element={<PrivateRoute />}>
          <Route path="/admin" element={<div>보호된 관리자 페이지</div>} />
        </Route>
        <Route path="/login" element={<div>로그인 페이지</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('PrivateRoute', () => {
  beforeEach(() => {
    isAuthenticated = false;
  });

  it('인증된 사용자는 보호된 Outlet을 렌더링한다', () => {
    isAuthenticated = true;
    renderRoute();

    expect(screen.getByText('보호된 관리자 페이지')).toBeInTheDocument();
  });

  it('인증되지 않은 사용자는 /login으로 이동한다', () => {
    renderRoute();

    expect(screen.getByText('로그인 페이지')).toBeInTheDocument();
  });
});
