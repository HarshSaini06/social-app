import mongoose from 'mongoose';
const { Schema, model } = mongoose;

// Only two collections: users and posts
export const User = model('User', new Schema({
  username: { type: String, required: true, unique: true, trim: true, maxlength: 30 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
}, { timestamps: true }));

export const Post = model('Post', new Schema({
  author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  username: { type: String, required: true },
  text: { type: String, default: '', maxlength: 1000 },
  image: { type: String, default: '' }, // compressed data URL
  likes: [String], // usernames
  comments: [{ username: String, text: String, createdAt: { type: Date, default: Date.now } }],
}, { timestamps: true }));
