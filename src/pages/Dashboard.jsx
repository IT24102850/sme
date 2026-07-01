import React from 'react';
import Header from '../components/Header';

export default function Dashboard() {
  // You can fetch and display dashboard-specific data here
  const user = JSON.parse(localStorage.getItem('kadey_user'));

  return (
    <div>
      <Header />
      <main className="p-8">
        <h2 className="text-3xl font-bold">Welcome to your Dashboard</h2>
        {user && <p className="mt-2 text-lg">You are logged in as {user.email}.</p>}
      </main>
    </div>
  );
}