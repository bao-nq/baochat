import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RegisterPage } from '../pages/RegisterPage';
import { useAuthStore } from '../stores/authStore';

describe('RegisterPage', () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: null,
      token: null,
      isInitialized: true,
      isLoading: false,
    });
  });

  it('kiểm tra validation các trường đăng ký', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText(/tên đăng nhập/i), 'ab');
    await user.type(screen.getByLabelText(/email/i), 'not-an-email');
    await user.type(screen.getByLabelText(/mật khẩu/i), '123');
    await user.click(screen.getByRole('button', { name: /đăng ký/i }));

    expect(screen.getByText('Tên đăng nhập phải từ 3 đến 50 ký tự.')).toBeInTheDocument();
    expect(screen.getByText('Tên hiển thị phải từ 2 ký tự trở lên.')).toBeInTheDocument();
    expect(screen.getByText('Định dạng email không hợp lệ.')).toBeInTheDocument();
    expect(screen.getByText('Mật khẩu phải có ít nhất 6 ký tự.')).toBeInTheDocument();
  });

  it('gọi register thành công khi dữ liệu hợp lệ', async () => {
    const user = userEvent.setup();
    const registerMock = vi.fn().mockResolvedValue(undefined);
    useAuthStore.setState({ register: registerMock });

    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText(/tên đăng nhập/i), 'baonguyen');
    await user.type(screen.getByLabelText(/tên hiển thị/i), 'Bảo Nguyễn');
    await user.type(screen.getByLabelText(/email/i), 'bao@example.com');
    await user.type(screen.getByLabelText(/mật khẩu/i), 'Password123');
    await user.click(screen.getByRole('button', { name: /đăng ký/i }));

    await waitFor(() => {
      expect(registerMock).toHaveBeenCalledWith({
        username: 'baonguyen',
        displayName: 'Bảo Nguyễn',
        email: 'bao@example.com',
        password: 'Password123',
      });
    });
  });
});
