
import crypto from 'node:crypto';
import { ROLES } from './roles.js';
import { RoomError } from '../utils/errors.js';

const MAX_PENDING_PER_USER = 3;
const MAX_PENDING_PER_ROOM = 20;

export class Room {
  constructor({
    id,
    name,
    createdAt = Date.now(),
    videoId = null,
    playState = 'paused',
    baseTime = 0,
    updatedAt = Date.now(),
    version = 0,
  }) {
    this.id = id;
    this.name = name;
    this.createdAt = createdAt;

    this.participants = new Map();
    this.tokenIndex = new Map();
    this.hostId = null;

    this.videoId = videoId;
    this.playState = playState;
    this.baseTime = baseTime;
    this.updatedAt = updatedAt;
    this.version = version;

    this.requests = new Map();
    this.chatMessages = [];
  }

  addParticipant({ username, socketId, role }) {
    const participant = {
      id: crypto.randomBytes(8).toString('hex'),
      username,
      role,
      socketId,
      connected: true,
      joinedAt: Date.now(),
      sessionToken: crypto.randomBytes(24).toString('base64url'),
      disconnectTimer: null,
    };

    this.participants.set(participant.id, participant);
    this.tokenIndex.set(participant.sessionToken, participant.id);

    if (role === ROLES.HOST) this.hostId = participant.id;

    return participant;
  }

  getParticipant(userId) {
    return this.participants.get(userId) ?? null;
  }

  findByToken(token) {
    if (typeof token !== 'string' || token.length > 100) return null;

    const userId = this.tokenIndex.get(token);
    return userId ? this.participants.get(userId) ?? null : null;
  }

  isUsernameTaken(username, exceptUserId = null) {
    const lower = username.toLowerCase();

    for (const participant of this.participants.values()) {
      if (
        participant.id !== exceptUserId &&
        participant.username.toLowerCase() === lower
      ) {
        return true;
      }
    }

    return false;
  }

  removeParticipant(userId) {
    const participant = this.participants.get(userId);
    if (!participant) return null;

    clearTimeout(participant.disconnectTimer);
    this.participants.delete(userId);
    this.tokenIndex.delete(participant.sessionToken);

    for (const [requestId, request] of this.requests) {
      if (request.userId === userId) this.requests.delete(requestId);
    }

    return participant;
  }

  publicParticipants() {
    return [...this.participants.values()]
      .sort((a, b) => a.joinedAt - b.joinedAt)
      .map(({ id, username, role, connected }) => ({
        userId: id,
        username,
        role,
        connected,
      }));
  }

  pickSuccessor(excludeUserId) {
    const candidates = [...this.participants.values()]
      .filter((participant) => participant.id !== excludeUserId)
      .sort((a, b) => a.joinedAt - b.joinedAt);

    return (
      candidates.find(
        (participant) =>
          participant.connected && participant.role === ROLES.MODERATOR
      ) ??
      candidates.find((participant) => participant.connected) ??
      null
    );
  }

  setRole(userId, role) {
    this.participants.get(userId).role = role;
  }

  transferHost(toUserId) {
    const previous = this.participants.get(this.hostId);

    if (previous) previous.role = ROLES.MODERATOR;

    this.participants.get(toUserId).role = ROLES.HOST;
    this.hostId = toUserId;
  }

  currentTime(now = Date.now()) {
    if (this.playState === 'playing') {
      return this.baseTime + (now - this.updatedAt) / 1000;
    }

    return this.baseTime;
  }

  #commit(playState, time) {
    this.baseTime = time;
    this.playState = playState;
    this.updatedAt = Date.now();
    this.version += 1;
  }

  #requireVideo() {
    if (!this.videoId) {
      throw new RoomError('NO_VIDEO', 'No video is loaded yet.');
    }
  }

  play() {
    this.#requireVideo();
    this.#commit('playing', this.currentTime());
  }

  pause() {
    this.#requireVideo();
    this.#commit('paused', this.currentTime());
  }

  seek(time) {
    this.#requireVideo();
    this.#commit(this.playState, time);
  }

  changeVideo(videoId) {
    this.videoId = videoId;
    this.#commit('paused', 0);
  }

  state() {
    const now = Date.now();

    return {
      videoId: this.videoId,
      playState: this.playState,
      currentTime: this.currentTime(now),
      version: this.version,
      serverTime: now,
    };
  }

  addChatMessage(participant, text) {
    const message = {
      id: crypto.randomBytes(8).toString('hex'),
      userId: participant.id,
      username: participant.username,
      text,
      createdAt: Date.now(),
    };

    this.chatMessages.push(message);

    if (this.chatMessages.length > 80) {
      this.chatMessages.splice(0, this.chatMessages.length - 80);
    }

    return message;
  }

  addRequest(participant, { action, time = null, videoId = null }) {
    if (this.requests.size >= MAX_PENDING_PER_ROOM) {
      throw new RoomError(
        'TOO_MANY_REQUESTS',
        'Too many pending requests in this room.'
      );
    }

    const mine = [...this.requests.values()].filter(
      (request) => request.userId === participant.id
    ).length;

    if (mine >= MAX_PENDING_PER_USER) {
      throw new RoomError(
        'TOO_MANY_REQUESTS',
        'You already have 3 pending requests.'
      );
    }

    const request = {
      id: crypto.randomBytes(6).toString('hex'),
      userId: participant.id,
      username: participant.username,
      action,
      time,
      videoId,
      createdAt: Date.now(),
    };

    this.requests.set(request.id, request);
    return request;
  }

  takeRequest(requestId) {
    const request =
      typeof requestId === 'string'
        ? this.requests.get(requestId)
        : undefined;

    if (!request) {
      throw new RoomError(
        'REQUEST_NOT_FOUND',
        'That request no longer exists.'
      );
    }

    this.requests.delete(requestId);
    return request;
  }

  pendingRequests() {
    return [...this.requests.values()];
  }

  dispose() {
    for (const participant of this.participants.values()) {
      clearTimeout(participant.disconnectTimer);
    }
  }
}