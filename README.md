# WatchTogether - YouTube Watch Party

WatchTogether is a real-time YouTube watch-party application that allows multiple users to watch videos together in shared rooms. It synchronizes video playback, provides role-based room management, supports playback approval requests, and includes real-time chat with MongoDB persistence.

## Live Demo

- **Frontend:** https://youtube-watch-party-system-ettz.onrender.com
- **Backend Health:** https://youtube-watch-party-system-backend.onrender.com/health
- **GitHub:** https://github.com/shashank2359/YouTube-Watch-Party-System

## Features

- Create and join rooms using unique room codes.
- Synchronize YouTube video playback, pause, and seeking.
- Host, Moderator, and Participant roles.
- Playback permission requests and approval workflow.
- Participant management and host transfer.
- Real-time room chat.
- MongoDB persistence for room information and chat history.
- Restore saved rooms after backend restarts.
- Reconnection support for disconnected participants.
- Input validation, rate limiting, and server-side authorization.
- Responsive user interface.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite |
| Styling | Tailwind CSS 4 |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Real-time communication | Socket.IO |
| Video integration | YouTube IFrame Player API |
| Security | CORS, rate limiting, server-side validation |
| Deployment | Render |
| Version control | Git, GitHub |

## Project Structure

```text
YouTube-Watch-Party-System/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── models/
│   │   ├── rooms/
│   │   ├── services/
│   │   ├── sockets/
│   │   ├── utils/
│   │   ├── app.js
│   │   ├── index.js
│   │   └── server.js
│   ├── test/
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   ├── .env.example
│   └── package.json
├── ARCHITECTURE.md
├── TESTING.md
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 20 or later
- npm
- Git
- MongoDB Atlas account and database connection string

### 1. Clone the repository

```bash
git clone https://github.com/shashank2359/YouTube-Watch-Party-System.git
cd YouTube-Watch-Party-System
```

### 2. Configure the backend

```bash
cd backend
npm install
```

Create your environment file:

**Windows PowerShell:**
```powershell
Copy-Item .env.example .env
```

Configure the required backend environment variables in `backend/.env`:

```env
PORT=4000
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:5173
MONGODB_URI=your_mongodb_atlas_connection_string
```

Replace the MongoDB placeholder with your own Atlas connection string. Never commit your actual `.env` file.

Start the backend:

```bash
npm run dev
```

Backend URL: `http://localhost:4000`

Health check: `http://localhost:4000/health`

### 3. Configure the frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create the frontend environment file:

**Windows PowerShell:**
```powershell
Copy-Item .env.example .env
```

Set the backend URL in `frontend/.env`:

```env
VITE_SERVER_URL=http://localhost:4000
```

Start the frontend:

```bash
npm run dev
```

Open `http://localhost:5173`.

## Database Design

The application uses MongoDB Atlas with Mongoose.

**RoomRecord**
- Room ID
- Room name
- Current video ID
- Playback state and position
- Version and timestamps

**ChatMessage**
- Message ID
- Room ID
- User ID
- Username
- Message text
- Creation timestamp

Room information and chat history are saved in MongoDB. On backend startup, saved rooms are restored. Chat history is retrieved when participants join.

## Testing

Backend automated tests:

```powershell
cd backend
node --test --test-reporter=spec --test-timeout=10000 "test/*.test.js"
```

Latest verified result: **22 tests passed, 0 failed.**

Frontend production build:

```powershell
cd frontend
npm run build
```

The frontend production build completed successfully.

See [TESTING.md](TESTING.md) for more details.

## Deployment

The application is deployed on Render.

- Frontend: Render web service
- Backend: Render web service
- Database: MongoDB Atlas
- Real-time communication: Socket.IO

Required production environment variables:

**Backend**
- `MONGODB_URI`
- `CLIENT_ORIGIN`
- `NODE_ENV`

**Frontend**
- `VITE_SERVER_URL`

## Application Screenshots

### 1. Home Screen
![WatchTogether Home Screen](screenshots/Screenshot 2026-12-14 220912.png)

### 2. Active Watch Room
![Active Watch Room](screenshots/Screenshot 2026-12-14 220624.png)

### 3. Chat and Playback Synchronization
![Chat and Playback](screenshots/Screenshot 2026-12-14 220337.png)

## Author

**Shashank Singh Sengar**

GitHub: https://github.com/shashank2359