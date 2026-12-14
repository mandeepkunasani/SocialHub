# SocialHub

**Connect. Share. Belong.** SocialHub is a full-stack social network built on the MERN stack (MongoDB, Express, React, Node).

> Designed & developed by **Kunasani Mandeep**
> Customer support: 📧 mandeepkunasani@gmail.com · 📞 +91 95734 62444

---

## Features

**Accounts**
- Sign up and log in with your email or username
- Passwords hashed with bcrypt; JWT sessions that last 7 days
- Rate limiting on the auth routes to stop brute-force attempts

**Posts**
- Text and photo posts (JPG, PNG, WEBP or GIF, up to 5 MB)
- Edit and delete your own posts (only the owner can)
- One like per user, toggled on and off
- Comments, deletable by the commenter or the post owner
- Share button (uses native share on phones, copies the link on desktop)
- "For you" and "Following" feeds, with Load more paging

**People**
- Profiles with name, bio, profile photo, join date and post/follower/following counts
- Follow and unfollow
- Explore page with live search by name or username
- "People you may know" suggestions

**Support & legal**
- Help Center with email, phone and WhatsApp contacts
- Support tickets saved in MongoDB, each with a ticket ID (`SH-XXXXXX`)
- FAQ, Privacy Policy and Terms of Use

**UI**
- Responsive design for mobile, tablet and desktop
- Automatic dark mode
- Toasts, loading skeletons, and empty and error states

---

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 19, Vite, React Router 7, Axios |
| Backend | Node.js, Express 5, Helmet, express-rate-limit |
| Database | MongoDB Atlas + Mongoose |
| Auth | JWT, bcryptjs |
| Uploads | Multer |

---

## Getting Started

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env     # fill in MONGO_URI and JWT_SECRET
npm run dev              # http://localhost:8000
npm run seed             # optional: demo users aarav / diya / rahul (password demo1234)
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev              # http://localhost:5173
```

In development, Vite forwards `/api` and `/uploads` to the backend, so no extra setup is needed.

### Production (single server)

```bash
cd frontend && npm run build
cd ../backend && npm start
```

When `frontend/dist` exists, the backend serves the built app as well, so the whole site runs on one URL.
If you host the frontend separately (Vercel or Netlify, for example), set `VITE_API_URL` in `frontend/.env`. Then set `CLIENT_URL` and `PUBLIC_URL` in `backend/.env`.

---

## API

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | – | Create account |
| POST | `/api/auth/login` | – | Log in (email or username) |
| GET | `/api/auth/me` | ✔ | Current user |
| GET | `/api/users?q=` | – | List / search users |
| GET | `/api/users/:idOrUsername` | – | Profile + post count |
| PUT | `/api/users/me` | ✔ | Update name, bio, photo |
| PUT | `/api/users/:id/follow` | ✔ | Follow / unfollow (toggle) |
| GET | `/api/posts?feed=all\|following&author=&page=` | – | Feed |
| POST | `/api/posts` | ✔ | Create post |
| PUT | `/api/posts/:id` | ✔ owner | Edit post |
| DELETE | `/api/posts/:id` | ✔ owner | Delete post |
| PUT | `/api/posts/:id/like` | ✔ | Like / unlike (toggle) |
| POST | `/api/posts/:id/comments` | ✔ | Add comment |
| DELETE | `/api/posts/:id/comments/:commentId` | ✔ | Delete comment |
| POST | `/api/upload` | ✔ | Upload image (`image` field) |
| GET | `/api/support` | – | Support contact details |
| POST | `/api/support/tickets` | – | Raise a support ticket |
| GET | `/api/health` | – | Health check |

---

## Project Structure

```
SocialHub/
├── backend/
│   ├── config/site.js          # brand + support details
│   ├── middleware/             # auth, upload
│   ├── models/                 # User, Post, SupportTicket
│   ├── routes/                 # auth, users, posts, upload, support
│   ├── uploads/
│   ├── seed.js
│   └── server.js
└── frontend/
    └── src/
        ├── api/client.js       # axios + token handling
        ├── components/         # Navbar, Footer, PostCard, Composer, …
        ├── context/            # Auth, Toast
        ├── pages/              # Landing, Home, Profile, Explore, Support, Legal, …
        ├── config.js           # brand + support details
        └── styles.css
```

---

## Author & Support

**Kunasani Mandeep**
B.Tech CSE, SRM Institute of Science and Technology, Chennai
GitHub: [@mandeepkunasani](https://github.com/mandeepkunasani)

For help, bug reports or feedback:
- 📧 **mandeepkunasani@gmail.com**
- 📞 **+91 95734 62444** (Mon–Sat, 10 AM – 7 PM IST)

© 2026 SocialHub. Made with ❤️ by Kunasani Mandeep.
