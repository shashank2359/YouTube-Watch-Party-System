
import { RoomRecord } from '../models/RoomRecord.js';
import { ChatMessage } from '../models/ChatMessage.js';

export async function saveRoom(room) {
  return RoomRecord.findOneAndUpdate(
    { roomId: room.id },
    {
      $set: {
        name: room.name,
        videoId: room.videoId,
        playState: room.playState,
        baseTime: room.baseTime,
        updatedAt: room.updatedAt,
        version: room.version,
      },
      $setOnInsert: {
        createdAt: room.createdAt,
      },
    },
    {
      upsert: true,
      returnDocument: 'after',
      runValidators: true,
    }
  );
}

export async function saveChatMessage(roomId, message) {
  return ChatMessage.create({
    messageId: message.id,
    roomId,
    userId: message.userId,
    username: message.username,
    text: message.text,
    createdAt: message.createdAt,
  });
}

export async function getChatMessages(roomId) {
  const messages = await ChatMessage.find({ roomId })
    .sort({ createdAt: -1 })
    .limit(80)
    .lean();

  return messages.reverse().map((message) => ({
    id: message.messageId,
    userId: message.userId,
    username: message.username,
    text: message.text,
    createdAt: message.createdAt,
  }));
}

export async function getSavedRooms() {
  return RoomRecord.find({})
    .sort({ createdAt: 1 })
    .lean();
}

export async function deleteRoomData(roomId) {
  await Promise.all([
    RoomRecord.deleteOne({ roomId }),
    ChatMessage.deleteMany({ roomId }),
  ]);
}
