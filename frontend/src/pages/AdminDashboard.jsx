import { useAuth } from '../context/AuthContext';

export default function AdminDashboard() {
  const { user } = useAuth();

  return (
    <main>
      <h1>Admin Dashboard</h1>

      <p>Welcome, {user?.name}</p>

      <p>Role: {user?.role}</p>
    </main>
  );
}