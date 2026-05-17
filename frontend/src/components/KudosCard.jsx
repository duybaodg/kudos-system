import { kudosService } from '../api/kudos';
import { useAuth } from '../context/AuthContext';
import './KudosCard.css';

const KudosCard = ({ kudos, onHide, hidden = false }) => {
  const { isAdmin } = useAuth();

  const handleHide = async () => {
    try {
      await kudosService.hideKudos(kudos.id);
      if (onHide) {
        onHide();
      }
    } catch (err) {
      console.error('Failed to hide kudos:', err);
    }
  };

  const handleRestore = async () => {
    try {
      await kudosService.restoreKudos(kudos.id);
      if (onHide) {
        onHide();
      }
    } catch (err) {
      console.error('Failed to restore kudos:', err);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className={`kudos-card ${hidden ? 'hidden' : ''}`}>
      <div className="kudos-header">
        <span className="kudos-from">From: {kudos.sender_name}</span>
        <span className="kudos-to">To: {kudos.recipient_name}</span>
      </div>
      <div className="kudos-message">{kudos.message}</div>
      <div className="kudos-footer">
        <span className="kudos-time">{formatDate(kudos.created_at)}</span>
        {isAdmin && !hidden && (
          <button className="hide-btn" onClick={handleHide}>
            Hide
          </button>
        )}
        {isAdmin && hidden && (
          <button className="restore-btn" onClick={handleRestore}>
            Restore
          </button>
        )}
      </div>
    </div>
  );
};

export default KudosCard;
