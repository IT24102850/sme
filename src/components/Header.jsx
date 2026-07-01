import React from 'react';
import { useNavigate } from 'react-router-dom';
import { logout } from '../api';

export default function Header() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      // After successful logout, the API service will clear local storage.
      // Redirect to the auth page.
      navigate('/auth');
    } catch (error) {
      console.error('Logout failed:', error);
      // Optionally, show an error message to the user
    }
  };

  return (
    <header className="bg-white shadow-sm p-4">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <h1 className="text-xl font-bold text-emerald-700">Kadey</h1>
        <button
          onClick={handleLogout}
          className="px-4 py-2 rounded-lg text-sm font-medium text-stone-600 hover:bg-stone-100 transition-colors"
        >
          Log out
        </button>
      </div>
    </header>
  );
}
