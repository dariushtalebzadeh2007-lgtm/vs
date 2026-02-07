# Study Planner - Stage 1: Technical Foundation

## Project Structure

```
├── backend/
│   ├── src/
│   │   ├── db.js              # SQLite database connection
│   │   ├── server.js          # Express server entry point
│   │   ├── routes/
│   │   │   └── auth.js        # Login/Register routes
│   │   ├── models/
│   │   │   └── User.js        # User database functions
│   │   └── middleware/        # For future middleware
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── App.jsx            # Main app component
    │   ├── main.jsx           # React entry point
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   └── Dashboard.jsx
    │   ├── api/
    │   │   └── auth.js        # API client functions
    │   └── styles/
    │       └── form.css       # Basic styling
    ├── index.html
    └── package.json
```

## Features Implemented

✅ User registration with password hashing (bcrypt)
✅ User login with validation
✅ SQLite database with users table
✅ React + Vite frontend with routing
✅ API integration between frontend and backend
✅ Dashboard page with logout functionality

## Setup Instructions

### Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file (copy from `.env.example`):
```
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

Start the server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

```bash
cd frontend
npm install
```

Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## Testing the Flow

1. **Register**: Go to http://localhost:5173/register
   - Enter email and password (twice)
   - Click Register

2. **Login**: Redirected to http://localhost:5173/login
   - Enter the same email and password
   - Click Login

3. **Dashboard**: Redirected to http://localhost:5173/dashboard
   - See welcome message with your email
   - Click Logout to return to login

## Database Schema

The SQLite database automatically creates a `users` table with:
- `id` (INTEGER PRIMARY KEY AUTOINCREMENT)
- `email` (TEXT UNIQUE NOT NULL)
- `password` (TEXT NOT NULL - bcrypt hashed)
- `createdAt` (DATETIME DEFAULT CURRENT_TIMESTAMP)

Database file is created at `backend/data.db`

## API Endpoints

### POST /api/auth/register
```json
{
  "email": "user@example.com",
  "password": "password123",
  "passwordConfirm": "password123"
}
```

### POST /api/auth/login
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

Response:
```json
{
  "message": "Login successful",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "createdAt": "2026-01-19T10:00:00.000Z"
  }
}
```

## Next Steps (Stage 2+)

- [ ] JWT token authentication (replace localStorage)
- [ ] Protected routes on frontend
- [ ] User profile page
- [ ] Study session/course models
- [ ] Calendar component
- [ ] Teacher/admin roles
- [ ] PostgreSQL migration
- [ ] AI features integration

## Notes on Modularity

The codebase is structured to allow:
- **Database swap**: Replace SQLite calls in `models/` with PostgreSQL
- **Auth upgrade**: Extend `routes/auth.js` with JWT tokens
- **Frontend scaling**: Add more pages to `pages/` directory
- **API growth**: Create new model files and routes as needed
