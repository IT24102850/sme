import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/Auth';
import DashboardPage from './pages/Dashboard';
import { me } from './api';

const ProtectedRoute = ({ user }) => {
  if (!user) {
    return <Navigate to="/auth" replace />;
  }
  return <Outlet />;
};

export default function App() {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('kadey_user')));

  // This effect can be expanded to create a full auth context
  useEffect(() => {
    const checkUser = async () => {
      try {
        const { user: apiUser } = await me();
        localStorage.setItem('kadey_user', JSON.stringify(apiUser));
        setUser(apiUser);
      } catch (error) {
        localStorage.clear();
        setUser(null);
      }
    };
    checkUser();
  }, []);

  return (
    <Routes>
      <Route path="/" element={<LandingPage onAuthed={() => {}} />} />
      <Route path="/auth" element={<AuthPage onAuthed={() => {}} />} />
      <Route element={<ProtectedRoute user={user} />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        {/* Add other protected routes here, e.g., for specific business types */}
        <Route path="/dashboard/retail" element={<DashboardPage />} />
      </Route>
    </Routes>
  );
}