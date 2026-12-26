import { useEffect, useState } from 'react';
import { api } from './api.js';
import Auth from './Auth.jsx';
import CreatePost from './CreatePost.jsx';
import PostCard from './PostCard.jsx';

const TABS = { all: 'All posts', liked: 'Most liked', commented: 'Most commented' };

export default function App() {
  const [user, setUser] = useState(localStorage.getItem('username'));
  const [posts, setPosts] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('all');

  async function load(before) {
    setLoading(true);
    setError('');
    try {
      const data = await api(`/posts${before ? `?before=${before}` : ''}`);
      setPosts(old => (before ? [...old, ...data.posts] : data.posts));
      setHasMore(data.hasMore);
    } catch (e) {
      setError(e.message);
    }
    setLoading(false);
  }

  useEffect(() => { if (user) load(); }, [user]);

  if (!user) return <Auth onLogin={setUser} />;

  const update = post => setPosts(all => all.map(p => (p._id === post._id ? post : p)));
  // Tabs sort only the posts loaded so far
  const key = tab === 'liked' ? 'likes' : 'comments';
  const shown = tab === 'all' ? posts : [...posts].sort((a, b) => b[key].length - a[key].length);

  return (
    <>
      <header>
        <h1>Social</h1>
        <button onClick={() => { localStorage.clear(); setPosts([]); setUser(null); }}>Log out @{user}</button>
      </header>
      <main>
        <CreatePost onCreated={post => setPosts(all => [post, ...all])} />
        <nav>
          {Object.entries(TABS).map(([id, label]) => (
            <button key={id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>{label}</button>
          ))}
        </nav>
        {shown.map(p => <PostCard key={p._id} post={p} user={user} onChange={update} />)}
        {error && <p className="error">{error} <button onClick={() => load()}>Retry</button></p>}
        {loading && <p className="muted">Loading posts…</p>}
        {!loading && !error && !posts.length && <p className="muted">No posts yet. Create the first one.</p>}
        {hasMore && !loading && <button className="primary" onClick={() => load(posts.at(-1)._id)}>Load more</button>}
      </main>
    </>
  );
}
