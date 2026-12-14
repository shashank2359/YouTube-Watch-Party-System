
import crypto from 'node:crypto';
import { Room } from './Room.js';
import { RoomError } from '../utils/errors.js';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export class RoomManager {
  constructor({ maxRooms = 500 } = {}) {
    this.maxRooms = maxRooms;
    this.rooms = new Map();
    this.socketIndex = new Map();
  }

  #generateId() {
    let id = '';

    for (let i = 0; i < 8; i += 1) {
      id += ALPHABET[crypto.randomInt(ALPHABET.length)];
    }

    return id;
  }

  createRoom(name) {
    if (this.rooms.size >= this.maxRooms) {
      throw new RoomError(
        'SERVER_BUSY',
        'The server is at capacity. Please try again later.'
      );
    }

    let id = this.#generateId();

    while (this.rooms.has(id)) {
      id = this.#generateId();
    }

    const room = new Room({ id, name });
    this.rooms.set(id, room);

    return room;
  }

  restoreRoom(record) {
    if (this.rooms.has(record.roomId)) {
      return this.rooms.get(record.roomId);
    }

    if (this.rooms.size >= this.maxRooms) {
      throw new RoomError(
        'SERVER_BUSY',
        'The server is at capacity.'
      );
    }

    const restoredTime =
      record.playState === 'playing'
        ? record.baseTime + (Date.now() - record.updatedAt) / 1000
        : record.baseTime;

    const room = new Room({
      id: record.roomId,
      name: record.name,
      createdAt: record.createdAt,
      videoId: record.videoId,
      playState: 'paused',
      baseTime: restoredTime,
      updatedAt: Date.now(),
      version: record.version,
    });

    this.rooms.set(room.id, room);

    return room;
  }

  getRoom(roomId) {
    return this.rooms.get(roomId) ?? null;
  }

  deleteRoom(roomId) {
    const room = this.rooms.get(roomId);

    if (!room) return;

    room.dispose();
    this.rooms.delete(roomId);
  }

  attachSocket(socketId, roomId, userId) {
    this.socketIndex.set(socketId, { roomId, userId });
  }

  detachSocket(socketId) {
    this.socketIndex.delete(socketId);
  }

  context(socketId) {
    const ref = this.socketIndex.get(socketId);
    const room = ref ? this.getRoom(ref.roomId) : null;
    const me = room ? room.getParticipant(ref.userId) : null;

    if (!room || !me || me.socketId !== socketId) {
      throw new RoomError('NOT_IN_ROOM', 'You are not in a room.');
    }

    return { room, me };
  }
}
