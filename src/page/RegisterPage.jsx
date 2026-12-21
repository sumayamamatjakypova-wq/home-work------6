import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { registerUser } from '../api/authApi';
import { useAuthStore } from '../store/useAuthStore';

export const RegisterPage = () => {
  const navigate = useNavigate();
  const setToken = useAuthStore((state) => state.setToken);

  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [validationErrors, setValidationErrors] = useState({});

  const mutation = useMutation({
    mutationFn: registerUser,
    onSuccess: (user) => {
      setToken(user.token);
      navigate('/profile');
    },
  });

  const validate = () => {
    const errors = {};
    if (form.username.trim().length < 3) {
      errors.username = 'Имя пользователя должно быть не менее 3 символов';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errors.email = 'Введите корректный email';
    }
    if (form.password.length < 6) {
      errors.password = 'Пароль должен содержать минимум 6 символов';
    }
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    mutation.mutate(form);
  };

  const serverErrors = mutation.error?.response?.data?.errors;

  return (
    <div className="mx-auto mt-10 max-w-md rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
      <h1 className="text-center text-2xl font-bold text-gray-900">Регистрация</h1>
      <p className="mt-2 text-center text-sm text-gray-500">
        Уже есть аккаунт?{' '}
        <Link to="/login" className="text-emerald-600 hover:underline">
          Войти
        </Link>
      </p>

      {serverErrors && (
        <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {Object.entries(serverErrors).map(([field, msgs]) => (
            <div key={field}>
              <strong>{field}:</strong> {Array.isArray(msgs) ? msgs.join(', ') : msgs}
            </div>
          ))}
        </div>
      )}

      {mutation.isError && !serverErrors && (
        <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          Ошибка при регистрации. Попробуйте позже.
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Имя пользователя</label>
          <input
            type="text"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
            placeholder="ivan_ivanov"
          />
          {validationErrors.username && (
            <p className="mt-1 text-xs text-red-600">{validationErrors.username}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Email</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
            placeholder="mail@example.com"
          />
          {validationErrors.email && (
            <p className="mt-1 text-xs text-red-600">{validationErrors.email}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Пароль</label>
          <input
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
            placeholder="••••••••"
          />
          {validationErrors.password && (
            <p className="mt-1 text-xs text-red-600">{validationErrors.password}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={mutation.isPending}
          className="w-full rounded-lg bg-emerald-600 py-2.5 font-medium text-white transition hover:bg-emerald-700 disabled:opacity-50"
        >
          {mutation.isPending ? 'Создание аккаунта...' : 'Зарегистрироваться'}
        </button>
      </form>
    </div>
  );
};
