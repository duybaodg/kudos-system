# Kudos System Specification

## Functional Requirements

### User Stories

1. As a **user**, I can register with a username and password to access the Kudos system
2. As a **user**, I can log in with my credentials to access the system
3. As a **user**, I can view a feed of the 10 most recent visible kudos on the dashboard
4. As a **user**, I can select another user from a dropdown list
5. As a **user**, I can write a message of appreciation (max 500 characters)
6. As a **user**, I can submit the kudos which gets stored in the database
7. As a **user**, I cannot send kudos to myself
8. As an **administrator**, I can hide inappropriate kudos messages (soft delete)
9. As an **administrator**, I can restore previously hidden kudos
10. As an **administrator**, I can view a panel of all hidden kudos

### Acceptance Criteria

**User Registration & Login:**
- Users must provide a unique username and password
- Passwords are hashed using bcrypt before storage
- Successful auth returns a JWT token stored in localStorage
- Invalid credentials return appropriate error message

**Kudos Submission:**
- User must be logged in to submit kudos
- Message must be 1-500 characters
- Recipient must be a valid user (not self)
- Successful submission clears form and refreshes feed
- New kudos appears at top of feed

**Kudos Feed:**
- Displays exactly 10 most recent kudos
- Only shows kudos where `is_visible = true`
- Shows sender name, recipient name, message, and timestamp
- Refreshes automatically after actions

**Admin Moderation:**
- Admins identified by `is_admin = 1` in users table
- Only admins see moderation controls
- "Hide" button immediately removes kudos from feed
- Hidden kudos appear in Admin Panel
- "Restore" button makes kudos visible again

## Technical Design

### Technology Stack

- **Frontend**: React with hooks (useState, useEffect), Vite build tool
- **Backend**: Node.js with Express
- **Database**: SQLite with sqlite3 driver
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcrypt
- **Routing**: React Router DOM
- **HTTP Client**: Axios

### Database Schema

```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  is_admin BOOLEAN DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE kudos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sender_id INTEGER NOT NULL,
  recipient_id INTEGER NOT NULL,
  message TEXT NOT NULL,
  is_visible BOOLEAN DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (sender_id) REFERENCES users(id),
  FOREIGN KEY (recipient_id) REFERENCES users(id)
);

CREATE INDEX idx_kudos_created ON kudos(created_at DESC);
CREATE INDEX idx_kudos_visible ON kudos(is_visible);
```

**Key Design Decisions:**
- `is_visible` (default 1) - Used for soft-delete moderation
- No separate moderation audit table for MVP simplicity
- Passwords stored as bcrypt hashes
- Index on `created_at DESC` optimizes the "recent kudos" query
- Self-kudos prevention at application level

### API Endpoints

**Authentication:**

| Method | Endpoint | Description | Response |
|--------|----------|-------------|----------|
| POST | `/api/auth/register` | Create user | `{user, token}` |
| POST | `/api/auth/login` | Authenticate | `{user, token}` |
| GET | `/api/auth/me` | Get current user | `{user}` |

**Kudos:**

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/kudos` | Get recent visible kudos | Authenticated |
| POST | `/api/kudos` | Create kudos | Authenticated |
| GET | `/api/kudos/users` | List all users | Authenticated |
| GET | `/api/kudos/admin/hidden` | Get hidden kudos | Admin only |
| PATCH | `/api/kudos/:id/hide` | Hide kudos | Admin only |
| PATCH | `/api/kudos/:id/restore` | Restore kudos | Admin only |
| GET | `/api/health` | Health check | Public |

### Frontend Components

1. **App** - Router setup, AuthProvider wrapper
2. **Login** - Login form with demo credentials
3. **Register** - Registration form with password confirmation
4. **Dashboard** - Main layout with header, form, and feed
5. **KudosFeed** - Display 10 recent kudos
6. **KudosForm** - Submission form with user dropdown and message input
7. **KudosCard** - Individual kudos display with admin controls
8. **AdminPanel** - Hidden kudos management for admins
9. **ProtectedRoute** - Auth guard component

### Security Considerations

- Passwords hashed with bcrypt (10 rounds)
- JWT secret in environment variable
- Parameterized SQL queries (prevent injection)
- Basic rate limiting recommended for production
- CORS restricted to frontend origin
- Token stored in localStorage with automatic header injection

### Error Handling

- **400 Bad Request**: Validation failures (inline on forms)
- **401 Unauthorized**: Missing or invalid token (redirect to login)
- **403 Forbidden**: Admin-only endpoints accessed by non-admin
- **404 Not Found**: Resource doesn't exist
- **500 Server Error**: Unexpected errors

### Test Data

Seeded users for testing:
- admin / admin123 (administrator)
- alice, bob, charlie, diana, eve / user123 (regular users)

Seeded kudos: 12 sample kudos between various users

## Project Structure

```
kudos-system/
├── backend/
│   ├── db.js              # Database setup and seeding
│   ├── server.js          # Express app entry point
│   ├── middleware/
│   │   ├── auth.js        # JWT authentication middleware
│   │   └── admin.js       # Admin role check middleware
│   ├── routes/
│   │   ├── auth.js        # Authentication endpoints
│   │   └── kudos.js       # Kudos CRUD endpoints
│   ├── package.json
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   ├── api.js     # Axios configuration
│   │   │   ├── auth.js    # Auth service
│   │   │   └── kudos.js   # Kudos service
│   │   ├── components/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── KudosFeed.jsx
│   │   │   ├── KudosForm.jsx
│   │   │   ├── KudosCard.jsx
│   │   │   ├── AdminPanel.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── .env
├── SPECIFICATION.md
└── .gitignore
```

## Running the Application

**Backend:**
```bash
cd backend
npm install
npm start
# Runs on http://localhost:3001
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

## Verification Checklist

- [x] User can register and login
- [x] User can send kudos to another user
- [x] User cannot send kudos to themselves
- [x] Feed shows 10 most recent kudos
- [x] Admin sees "Hide" button on kudos
- [x] Hidden kudos don't appear in main feed
- [x] Admin can restore hidden kudos
- [x] Logout works and protected routes redirect
- [x] Content moderation via soft delete (is_visible field)
