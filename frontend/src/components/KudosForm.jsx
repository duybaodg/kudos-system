import { useState, useEffect } from 'react';
import { kudosService } from '../api/kudos';
import './KudosForm.css';

const KudosForm = ({ onKudosCreated }) => {
  const [users, setUsers] = useState([]);
  const [recipientId, setRecipientId] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const data = await kudosService.getUsers();
      setUsers(data);
    } catch (err) {
      console.error('Failed to load users:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!recipientId) {
      setError('Please select a recipient');
      return;
    }

    if (message.length < 1 || message.length > 500) {
      setError('Message must be between 1 and 500 characters');
      return;
    }

    setLoading(true);

    try {
      await kudosService.createKudos(recipientId, message);
      setMessage('');
      setRecipientId('');
      if (onKudosCreated) {
        onKudosCreated();
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send kudos');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="kudos-form-container">
      <h3>Send Kudos</h3>
      {error && <div className="error-message">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="recipient">To:</label>
          <select
            id="recipient"
            value={recipientId}
            onChange={(e) => setRecipientId(e.target.value)}
            required
          >
            <option value="">Select a colleague...</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.username}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="message">Message:</label>
          <textarea
            id="message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write a short message of appreciation..."
            maxLength={500}
            required
          />
          <div className="char-count">{message.length}/500</div>
        </div>
        <button type="submit" disabled={loading}>
          {loading ? 'Sending...' : 'Send Kudos'}
        </button>
      </form>
    </div>
  );
};

export default KudosForm;
