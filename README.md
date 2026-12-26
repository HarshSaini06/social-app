# Mini Social Post App (3W Full Stack Assignment)
React (Vite) + Node/Express + MongoDB. Styling: plain CSS.

## Features
Signup/login (JWT, bcrypt), text and/or image posts, public feed, likes and comments with usernames,
instant UI updates, cursor pagination, responsive layout.

## Run locally (Node 20+)
    cd backend && cp .env.example .env   # fill MONGO_URI and JWT_SECRET
    npm install && npm run dev

    cd frontend && cp .env.example .env
    npm install && npm run dev           # http://localhost:5173

## Deploy
1. **MongoDB Atlas:** create a free cluster and DB user; under Network Access allow 0.0.0.0/0; copy the connection string.
2. **Render:** New Web Service, root directory `backend`, build `npm install`, start `npm start`.
   Env vars: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your Vercel URL, no trailing slash).
3. **Vercel:** import the repo, root directory `frontend`, env var `VITE_API_URL` = Render URL (no trailing slash). Deploy.
4. Put the Vercel URL into Render's `CLIENT_URL` and redeploy.

## Notes
Images are compressed in the browser and stored in MongoDB, keeping to two collections.
"Most liked" and "Most commented" sort the posts loaded so far.
