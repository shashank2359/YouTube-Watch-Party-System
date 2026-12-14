
import mongoose from 'mongoose';

const roomRecordSchema = new mongoose.Schema({
  roomId: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  name: {
    type: String,
    required: true,
  },
  videoId: {
    type: String,
    default: null,
  },
  playState: {
    type: String,
    enum: ['playing', 'paused'],
    default: 'paused',
  },
  baseTime: {
    type: Number,
    default: 0,
  },
  updatedAt: {
    type: Number,
    required: true,
  },
  version: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Number,
    required: true,
  },
});

export const RoomRecord = mongoose.model('RoomRecord', roomRecordSchema);
