import { useState, useEffect } from 'react';
import { kudosService } from '../api/kudos';
import KudosCard from './KudosCard';
import './KudosFeed.css';

const KudosFeed = () => {
  const [kudos, setKudos] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadKudos = async () => {
    setLoading(true);
    try {
      const data = await kudosService.getKudos();
      setKudos(data);
    } catch (err) {
      console.error('Failed to load kudos:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadKudos();
  }, []);

  if (loading) {
    return <div className="loading-feed">Loading kudos...</div>;
  }

  if (kudos.length === 0) {
    return (
      <div className="empty-feed">
        <p>No kudos yet. Be the first to send some appreciation!</p>
      </div>
    );
  }

  return (
    <div className="kudos-feed">
      <h3>Recent Kudos</h3>
      {kudos.map((k) => (
        <KudosCard key={k.id} kudos={k} onHide={loadKudos} />
      ))}
    </div>
  );
};

export default KudosFeed;
