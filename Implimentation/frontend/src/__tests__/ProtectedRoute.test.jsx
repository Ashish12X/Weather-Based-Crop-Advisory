import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { ProtectedRoute } from '../components/common/ProtectedRoute.jsx';

jest.mock('../context/AuthContext.jsx', () => ({
  useAuth: jest.fn(),
}));

import { useAuth } from '../context/AuthContext.jsx';

describe('ProtectedRoute', () => {
  test('redirects unauthenticated users to login page', () => {
    useAuth.mockReturnValue({ loading: false, isAuthenticated: false, user: null });

    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={['farmer']}>
                <div>Secret Dashboard</div>
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<div>Login Page</div>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });

  test('redirects farmer away from admin-only routes', () => {
    useAuth.mockReturnValue({
      loading: false,
      isAuthenticated: true,
      user: { role: 'farmer', name: 'Farmer' },
    });

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <div>Admin Console</div>
              </ProtectedRoute>
            }
          />
          <Route path="/dashboard" element={<div>Farmer Home</div>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Farmer Home')).toBeInTheDocument();
  });

  test('renders protected children for authorized role', () => {
    useAuth.mockReturnValue({
      loading: false,
      isAuthenticated: true,
      user: { role: 'admin', name: 'Admin' },
    });

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <div>Admin Console</div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Admin Console')).toBeInTheDocument();
  });
});
