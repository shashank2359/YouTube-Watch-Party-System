# Testing and Verification

## 1. Backend Automated Tests

The backend uses the Node.js built-in test runner with Socket.IO clients to verify application behavior.

**Command:**

```powershell
cd backend
node --test --test-reporter=spec --test-timeout=10000 "test/*.test.js"
```

**Latest verified result:**

- Total tests: 22
- Passed: 22
- Failed: 0

## 2. Backend Test Coverage

| Test Area | Verification |
|---|---|
| YouTube URL parsing | Valid and invalid YouTube URLs |
| Room creation | Room creation and unique room IDs |
| Join validation | Invalid room codes and usernames |
| Room roles | Host, Moderator and Participant permissions |
| Playback | Play, pause, seek and video changes |
| Chat | Message validation, sender authentication and broadcasting |
| Authorization | Unauthorized actions are rejected |
| Playback requests | Request, approve and reject workflow |
| Synchronization | Late joiner playback synchronization |
| Reconnection | Session token and participant recovery |
| Lifecycle | Disconnect handling and host succession |
| Invalid payloads | Malformed requests are rejected |

## 3. Frontend Production Build

**Command:**

```powershell
cd frontend
npm run build
```

**Result:** Successful.

Vite completed the production build without errors.

## 4. Database Verification

MongoDB Atlas persistence was manually verified.

| Test | Result |
|---|---|
| Connect backend to MongoDB Atlas | Pass |
| Save room information | Pass |
| Restore saved rooms after backend restart | Pass |
| Restore chat history | Pass |
| Preserve room and chat data across refresh | Pass |

## 5. Live Application Verification

The deployed application was tested using separate browser sessions.

| Test | Expected Result | Status |
|---|---|---|
| Create a room | A unique room is created | Pass |
| Join using room code | Second participant joins | Pass |
| Send chat message | Message appears in the shared room | Pass |
| Refresh the application | Room and chat history remain available | Pass |
| Playback synchronization | Participants receive synchronized playback updates | Pass |

## 6. Production Deployment

**Frontend:**

https://youtube-watch-party-system-ettz.onrender.com

**Backend:**

https://youtube-watch-party-system-backend.onrender.com

**Health Check:**

https://youtube-watch-party-system-backend.onrender.com/health

**Database:** MongoDB Atlas

The production backend logs confirmed:
- Successful MongoDB connection.
- Restoration of two saved rooms.
- Successful server startup.
- Correct frontend origin configuration.

## 7. Test Summary

The project has passed its latest backend automated test suite and frontend production build.

MongoDB persistence and the main live application workflows were also manually verified.

Further testing, including load testing and broader browser compatibility testing, remains future work.