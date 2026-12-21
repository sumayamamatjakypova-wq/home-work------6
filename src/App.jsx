import { Routes, Route, Navigate } from 'react-router-dom';
import { Header } from './components/Header';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LoginPage } from "./page/LoginPage";
import { RegisterPage } from "./page/RegisterPage";
import { ProfilePage } from "./page/ProfilePage";
import { useAuthStore } from './store/useAuthStore';

export default function App() {
  const token = useAuthStore((state) => state.token);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <Header />
      <main className="mx-auto max-w-4xl px-4 pb-12">
        <Routes>
          <Route
            path="/login"
            element={token ? <Navigate to="/profile" replace /> : <LoginPage />}
          />
          <Route
            path="/register"
            element={token ? <Navigate to="/profile" replace /> : <RegisterPage />}
          />

          <Route element={<ProtectedRoute />}>
            <Route path="/profile" element={<ProfilePage />} />
          </Route>

          <Route
            path="*"
            element={<Navigate to={token ? '/profile' : '/login'} replace />}
          />
        </Routes>
      </main>
    </div>
  );
}
