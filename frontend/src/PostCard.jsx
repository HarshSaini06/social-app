import { useState } from 'react';
import { api } from './api.js';

export default function PostCard({ post, user, onChange }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const liked = post.likes.includes(user);

  async function like() {
    if (busy) return;
    setBusy(true);
    setError('');
    // Optimistic update: show the change before the server replies
    onChange({ ...post, likes: liked ? post.likes.filter(n => n !== user) : [...post.likes, user] });
    try { onChange(await api(`/posts/${post._id}/like`, {})); }
    catch (e) { onChange(post); setError(e.message); }
    setBusy(false);
  }

  async function comment(e) {
    e.preventDefault();
    if (!text.trim() || busy) return;
    setBusy(true);
    setError('');
    try {
      onChange(await api(`/posts/${post._id}/comments`, { text }));
      setText('');
    } catch (err) { setError(err.message); }
    setBusy(false);
  }

  return (
    <article className="card">
      <div className="row">
        <span className="avatar">{post.username[0].toUpperCase()}</span>
        <div><strong>{post.username}</strong><div className="muted">{new Date(post.createdAt).toLocaleString()}</div></div>
      </div>
      {post.text && <p className="text">{post.text}</p>}
      {post.image && <img src={post.image} alt={`Post by ${post.username}`} loading="lazy" />}
      <div className="row between">
        <button className={liked ? 'liked' : ''} onClick={like}>{liked ? '♥' : '♡'} {post.likes.length} Likes</button>
        <button onClick={() => setOpen(!open)}>💬 {post.comments.length} Comments</button>
      </div>
      {post.likes.length > 0 && <p className="muted">Liked by {post.likes.join(', ')}</p>}
      {error && <p className="error">{error}</p>}
      {open && (
        <>
          {post.comments.map(c => <p key={c._id}><strong>{c.username}</strong> {c.text}</p>)}
          <form className="row" onSubmit={comment}>
            <input value={text} onChange={e => setText(e.target.value)} placeholder="Write a comment" maxLength={500} />
            <button className="primary" disabled={busy}>Send</button>
          </form>
        </>
      )}
    </article>
  );
}
