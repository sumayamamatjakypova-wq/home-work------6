import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getCurrentUser, updateUserProfile } from '../api/authApi';
import { useAuthStore } from '../store/useAuthStore';

export const ProfilePage = () => {
  const queryClient = useQueryClient();
  const setToken = useAuthStore((state) => state.setToken);

  const [form, setForm] = useState({
    username: '',
    email: '',
    bio: '',
    image: '',
    password: '',
  });
  const [successMsg, setSuccessMsg] = useState('');
  const [validationError, setValidationError] = useState('');

  const {
    data: user,
    isPending,
    isError,
  } = useQuery({
    queryKey: ['currentUser'],
    queryFn: getCurrentUser,
  });

  useEffect(() => {
    if (user) {
      setForm({
        username: user.username || '',
        email: user.email || '',
        bio: user.bio || '',
        image: user.image || '',
        password: '',
      });
    }
  }, [user]);

  const updateMutation = useMutation({
    mutationFn: updateUserProfile,
    onSuccess: (updatedUser) => {
      if (updatedUser.token) {
        setToken(updatedUser.token); // обновляем токен, если сервер прислал новый
      }
      queryClient.setQueryData(['currentUser'], updatedUser);
      setForm((prev) => ({ ...prev, password: '' }));
      setSuccessMsg('Профиль успешно обновлен!');
      setTimeout(() => setSuccessMsg(''), 3000);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setSuccessMsg('');
    setValidationError('');

    if (form.username.trim().length < 3) {
      setValidationError('Имя пользователя должно содержать минимум 3 символа');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setValidationError('Некорректный формат email');
      return;
    }

    const payload = {
      username: form.username.trim(),
      email: form.email.trim(),
      bio: form.bio.trim(),
      image: form.image.trim(),
    };
    if (form.password.trim()) {
      payload.password = form.password.trim();
    }

    updateMutation.mutate(payload);
  };

  if (isPending) {
    return (
      <div className="py-20 text-center font-medium text-gray-600">
        Загрузка профиля...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto mt-10 max-w-md rounded-xl bg-red-50 p-6 text-center text-red-600">
        Не удалось загрузить данные профиля.
      </div>
    );
  }

  return (
    <div className="mx-auto mt-8 max-w-xl rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
      {/* Шапка карточки профиля */}
      <div className="flex items-center gap-4 border-b border-gray-100 pb-6">
        <img
          src={user.image || 'https://realworld.show'}
          alt={user.username}
          className="h-16 w-16 rounded-full border border-gray-200 object-cover"
        />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{user.username}</h1>
          <p className="text-sm text-gray-500">{user.email}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <h2 className="text-lg font-semibold text-gray-800">Редактировать профиль</h2>

        {successMsg && (
          <div className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">
            {successMsg}
          </div>
        )}

        {validationError && (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {validationError}
          </div>
        )}

        {updateMutation.isError && (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
            Ошибка при обновлении профиля (возможно, имя или email уже заняты).
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700">Ссылка на аватар (URL)</label>
          <input
            type="text"
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
            placeholder="https://..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Имя пользователя</label>
          <input
            type="text"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">О себе (Bio)</label>
          <textarea
            rows="3"
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
            placeholder="Расскажите о себе..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Email</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Новый пароль (оставьте пустым, чтобы не менять)
          </label>
          <input
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
            placeholder="••••••••"
          />
        </div>

        <button
          type="submit"
          disabled={updateMutation.isPending}
          className="w-full rounded-lg bg-emerald-600 py-2.5 font-medium text-white transition hover:bg-emerald-700 disabled:opacity-50"
        >
          {updateMutation.isPending ? 'Сохранение...' : 'Сохранить изменения'}
        </button>
      </form>
    </div>
  );
};
