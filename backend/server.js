import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { User, Post } from './models.js';

const { MONGO_URI, JWT_SECRET, CLIENT_URL, PORT = 5000 } = process.env;
if (!MONGO_URI || !JWT_SECRET) throw new Error('Set MONGO_URI and JWT_SECRET');

const app = express();
app.use(cors({ origin: CLIENT_URL || '*' }));
app.use(express.json({ limit: '3mb' }));

// Forwards async errors to the error handler
const wrap = fn => (req, res, next) => fn(req, res, next).catch(next);
const str = v => (typeof v === 'string' ? v.trim() : '');
const fail = (res, message, code = 400) => res.status(code).json({ message });

const session = user => ({
  token: jwt.sign({ id: user._id, username: user.username }, JWT_SECRET, { expiresIn: '7d' }),
  username: user.username,
});

const auth = (req, res, next) => {
  try {
    req.user = jwt.verify((req.headers.authorization || '').replace('Bearer ', ''), JWT_SECRET);
    next();
  } catch {
    fail(res, 'Please log in again', 401);
  }
};

app.post('/api/signup', wrap(async (req, res) => {
  const username = str(req.body.username), email = str(req.body.email).toLowerCase();
  const password = str(req.body.password);
  if (!username || !/^\S+@\S+\.\S+$/.test(email) || password.length < 6)
    return fail(res, 'Enter a username, valid email and 6+ character password');
  if (await User.exists({ $or: [{ email }, { username }] })) return fail(res, 'Email or username already taken');
  const user = await User.create({ username, email, password: await bcrypt.hash(password, 10) });
  res.status(201).json(session(user));
}));

app.post('/api/login', wrap(async (req, res) => {
  const user = await User.findOne({ email: str(req.body.email).toLowerCase() });
  if (!user || !(await bcrypt.compare(str(req.body.password), user.password)))
    return fail(res, 'Wrong email or password');
  res.json(session(user));
}));

// Public feed with cursor pagination (no skip, no duplicates when new posts arrive)
app.get('/api/posts', wrap(async (req, res) => {
  const { before } = req.query;
  const filter = mongoose.isValidObjectId(before) ? { _id: { $lt: before } } : {};
  const limit = 5;
  const found = await Post.find(filter).sort({ _id: -1 }).limit(limit + 1).lean();
  res.json({ posts: found.slice(0, limit), hasMore: found.length > limit });
}));

app.post('/api/posts', auth, wrap(async (req, res) => {
  const text = str(req.body.text), image = str(req.body.image);
  if (!text && !image) return fail(res, 'Add some text or an image');
  if (image && !image.startsWith('data:image/')) return fail(res, 'Invalid image');
  res.status(201).json(await Post.create({ author: req.user.id, username: req.user.username, text, image }));
}));

// Atomic like / unlike toggle
app.post('/api/posts/:id/like', auth, wrap(async (req, res) => {
  const me = req.user.username;
  const post =
    (await Post.findOneAndUpdate({ _id: req.params.id, likes: me }, { $pull: { likes: me } }, { new: true })) ||
    (await Post.findByIdAndUpdate(req.params.id, { $addToSet: { likes: me } }, { new: true }));
  post ? res.json(post) : fail(res, 'Post not found', 404);
}));

app.post('/api/posts/:id/comments', auth, wrap(async (req, res) => {
  const text = str(req.body.text).slice(0, 500);
  if (!text) return fail(res, 'Comment is empty');
  const post = await Post.findByIdAndUpdate(req.params.id,
    { $push: { comments: { username: req.user.username, text } } }, { new: true });
  post ? res.json(post) : fail(res, 'Post not found', 404);
}));

app.use((err, req, res, next) => {
  console.error(err);
  if (err.code === 11000) return fail(res, 'Email or username already taken');
  fail(res, 'Something went wrong', err.status || (err.name === 'CastError' ? 400 : 500));
});

await mongoose.connect(MONGO_URI);
app.listen(PORT, () => console.log(`API running on ${PORT}`));
