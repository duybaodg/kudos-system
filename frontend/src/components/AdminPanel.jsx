import { useState, useEffect } from 'react';
import { kudosService } from '../api/kudos';
import KudosCard from './KudosCard';
import './AdminPanel.css';

const AdminPanel = () => {
  const [hiddenKudos, setHiddenKudos] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadHiddenKudos = async () => {
    setLoading(true);
    try {
      const data = await kudosService.getHiddenKudos();
      setHiddenKudos(data);
    } catch (err) {
      console.error('Failed to load hidden kudos:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHiddenKudos();
  }, []);

  if (loading) {
    return <div className="loading-panel">Loading admin panel...</div>;
  }

  return (
    <div className="admin-panel">
      <h3>Hidden Kudos (Admin Panel)</h3>
      {hiddenKudos.length === 0 ? (
        <div className="empty-hidden">
          <p>No hidden kudos. All clear!</p>
        </div>
      ) : (
        <div className="hidden-list">
          {hiddenKudos.map((k) => (
            <KudosCard key={k.id} kudos={k} hidden onHide={loadHiddenKudos} />
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
