
import { createWatchServer } from './server.js';
import { connectDB } from './config/database.js';
import { getSavedRooms } from './services/persistenceService.js';

await connectDB();

const { config, httpServer, manager } = createWatchServer();

const savedRooms = await getSavedRooms();

for (const record of savedRooms) {
  manager.restoreRoom(record);
}

console.log(`Restored ${manager.rooms.size} saved room(s)`);

httpServer.listen(config.port, () => {
  console.log(`WatchTogether server listening on port ${config.port}`);
  console.log(`Allowed origins: ${config.clientOrigins.join(', ')}`);
});
