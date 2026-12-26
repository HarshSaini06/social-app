import { useRef, useState } from 'react';
import { api } from './api.js';

// Resize to max 1000px and convert to JPEG so it stays small in MongoDB
async function compress(file) {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, 1000 / Math.max(img.width, img.height));
  const canvas = Object.assign(document.createElement('canvas'), { width: img.width * scale, height: img.height * scale });
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.75);
}

export default function CreatePost({ onCreated }) {
  const [text, setText] = useState('');
  const [image, setImage] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const fileInput = useRef();

  async function pick(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try { setImage(await compress(file)); setError(''); }
    catch { setError('Could not read that image. Try a JPG or PNG.'); }
  }

  async function submit() {
    setBusy(true);
    setError('');
    try {
      onCreated(await api('/posts', { text, image }));
      setText('');
      setImage('');
    } catch (e) {
      setError(e.message);
    }
    setBusy(false);
  }

  return (
    <section className="card">
      <h2>Create post</h2>
      <textarea value={text} onChange={e => setText(e.target.value)} placeholder="What's on your mind?" maxLength={1000} />
      {image && <><img src={image} alt="Selected" /><button className="link" onClick={() => setImage('')}>Remove image</button></>}
      {error && <p className="error">{error}</p>}
      <div className="row between">
        <input ref={fileInput} type="file" accept="image/*" hidden onChange={pick} />
        <button onClick={() => fileInput.current.click()}>📷 Add photo</button>
        <button className="primary" disabled={busy || (!text.trim() && !image)} onClick={submit}>{busy ? 'Posting…' : 'Post'}</button>
      </div>
    </section>
  );
}
