# Architecture

## 1. System Overview

WatchTogether is a MERN-based real-time YouTube watch-party application.

The system uses React for the frontend, Node.js and Express for the backend, Socket.IO for real-time communication, and MongoDB Atlas for persistent storage.

```text
React Frontend
      |
      | Socket.IO
      |
Node.js + Express Backend
      |
      +---- Room Manager
      |
      +---- Socket Event Handlers
      |
      +---- Playback & Permission Logic
      |
      +---- Persistence Service
                  |
                  v
             MongoDB Atlas
             /          \
        RoomRecord   ChatMessage
```

The backend maintains authoritative room and playback state. Clients send requests to the server, which validates permissions and data before broadcasting updates to connected participants.

## 2. Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Real-time communication | Socket.IO |
| Video player | YouTube IFrame Player API |
| Deployment | Render |

## 3. Backend Architecture

The backend is organized into separate modules.

- `app.js`: Configures the Express application and HTTP routes.
- `server.js`: Initializes HTTP, Socket.IO, room management and socket handlers.
- `index.js`: Connects to MongoDB, restores saved rooms and starts the server.
- `config/database.js`: Establishes the MongoDB connection.
- `models/RoomRecord.js`: Defines the room persistence schema.
- `models/ChatMessage.js`: Defines the chat message schema.
- `services/persistenceService.js`: Handles database operations for rooms and messages.
- `rooms/Room.js`: Manages individual room state, participants, roles and playback.
- `rooms/RoomManager.js`: Creates, restores and manages rooms.
- `sockets/socketHandler.js`: Handles real-time events, validation, authorization and broadcasting.
- `utils/`: Contains validation, YouTube URL parsing, rate limiting and error handling.

## 4. Frontend Architecture

The frontend is organized around reusable React components and hooks.

- `hooks/useWatchRoom.js`: Maintains room state and exposes room actions.
- `services/socket.js`: Manages the Socket.IO client connection.
- `components/YouTubePlayer.jsx`: Integrates the YouTube IFrame Player API.
- `pages/Home`: Provides room creation and joining.
- `pages/WatchRoom`: Provides the shared viewing experience.

## 5. Database Design

MongoDB Atlas stores persistent application data using Mongoose models.

### RoomRecord

Stores:
- Unique room ID
- Room name
- Current YouTube video ID
- Playback state
- Base playback position
- Last updated timestamp
- Room version
- Creation timestamp

### ChatMessage

Stores:
- Unique message ID
- Associated room ID
- Sender user ID
- Sender username
- Message text
- Creation timestamp

Chat history is retrieved for room participants, with the latest 80 messages loaded in chronological order.

## 6. Room and Playback Synchronization

The server maintains the authoritative playback state.

Playback position is calculated using the stored base position and timestamp:

`Current Position = Base Time + (Current Time - Updated Time)`

When a host or authorized moderator changes playback, the server validates the request, updates the room state and broadcasts the new state through Socket.IO.

New participants receive the current video and playback position.

## 7. Roles and Permissions

The application supports three roles:

- Host: Controls playback and manages participants.
- Moderator: Controls playback and handles permitted room actions.
- Participant: Watches videos and can submit playback requests.

The backend identifies users through socket membership rather than trusting user IDs or roles supplied in client payloads.

## 8. Persistence and Recovery

Room information and chat messages are stored in MongoDB Atlas.

When the backend starts:
1. The application connects to MongoDB.
2. Previously saved rooms are retrieved.
3. Room state is restored into the Room Manager.
4. Previously playing videos are restored at their calculated position but remain paused.
5. The first participant to rejoin a restored room becomes its host.

Chat history is loaded when participants join a room.

## 9. Security and Validation

The backend implements:
- Server-side role authorization.
- Socket-to-user membership verification.
- Input validation.
- Room and username validation.
- Rate limiting.
- Reconnection session tokens.
- Server-authenticated chat sender information.
- CORS restrictions for configured frontend origins.

## 10. Deployment Architecture

The application is deployed using Render and MongoDB Atlas.

- Frontend: Render
- Backend: Render
- Database: MongoDB Atlas
- Communication: HTTPS and secure WebSocket connections

Environment variables are used to configure database credentials and frontend origins. Secrets are not stored in the public repository.

## 11. Current Limitations

- The application currently uses a single backend process.
- Horizontal scaling would require shared room-state coordination and a Socket.IO adapter such as Redis.
- The application does not currently implement full user account authentication.
- Further load testing is required for production-scale usage.