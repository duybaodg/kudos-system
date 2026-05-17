import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import KudosForm from './KudosForm';
import KudosFeed from './KudosFeed';
import AdminPanel from './AdminPanel';
import './Dashboard.css';

const Dashboard = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [refreshKey, setRefreshKey] = useState(0);

  const handleKudosCreated = () => {
    setRefreshKey((prev) => prev + 1);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-left">
          <h1>Kudos</h1>
          <span className="welcome-msg">Welcome, {user?.username}!</span>
        </div>
        <div className="header-right">
          {isAdmin && <span className="admin-badge">Admin</span>}
          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </header>

      <main className="dashboard-main">
        <div className="dashboard-content">
          <KudosForm onKudosCreated={handleKudosCreated} />
          <KudosFeed key={refreshKey} />
          {isAdmin && <AdminPanel />}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
