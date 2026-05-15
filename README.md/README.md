# ◈ CareerSphere — Job Portal & Professional Network

A modern full-stack job portal and professional networking platform built for college major projects. Features glassmorphism UI, smooth animations, real-time messaging, recruiter dashboard, and more.

---

## 🗂 Project Structure

```
careersphere/
├── frontend/
│   ├── index.html              ← Landing page
│   ├── styles/
│   │   ├── main.css            ← Core styles + glassmorphism
│   │   ├── animations.css      ← All keyframes & animation utilities
│   │   └── dark-mode.css       ← Light/dark theme overrides
│   ├── pages/
│   │   ├── login.html          ← Sign in page
│   │   ├── register.html       ← Sign up page
│   │   ├── dashboard.html      ← User feed & stats
│   │   ├── profile.html        ← User profile
│   │   ├── jobs.html           ← Job search & filters
│   │   ├── recruiter.html      ← Recruiter dashboard
│   │   └── messages.html       ← Real-time messaging UI
│   └── js/
│       ├── main.js             ← Navbar, theme, toast, modal
│       ├── auth.js             ← Login/register logic
│       ├── dashboard.js        ← Feed, stats, posts
│       ├── jobs.js             ← Job listings, filters, apply
│       ├── profile.js          ← Profile editor, skills
│       ├── recruiter.js        ← Recruiter dashboard logic
│       ├── messages.js         ← Chat UI logic
│       └── animations.js       ← Parallax, tilt, cursor glow
│
└── backend/
    ├── server.js               ← Express entry point
    ├── .env                    ← Environment variables (don't commit!)
    ├── package.json            ← Dependencies
    ├── middleware/
    │   └── auth.js             ← JWT verification middleware
    ├── models/
    │   ├── User.js             ← User schema (skills, experience, education)
    │   ├── Job.js              ← Job posting schema
    │   ├── Application.js      ← Job application schema
    │   └── Message.js          ← Chat message schema
    └── routes/
        ├── auth.js             ← /api/auth (register, login, me)
        ├── users.js            ← /api/users (profile, avatar, resume)
        ├── jobs.js             ← /api/jobs (CRUD, apply, applicants)
        └── messages.js         ← /api/messages (conversations, send)
```

---

## 🚀 How to Run in VS Code

### Prerequisites
- [Node.js](https://nodejs.org/) v18 or above
- [MongoDB](https://www.mongodb.com/try/download/community) (local) OR a free [MongoDB Atlas](https://www.mongodb.com/atlas) account
- [VS Code](https://code.visualstudio.com/)

---

### Step 1 — Open in VS Code
```
File → Open Folder → select the careersphere/ folder
```

---

### Step 2 — Install Backend Dependencies
Open the VS Code terminal (`Ctrl + \``) and run:
```bash
cd backend
npm install
```

This installs: `express`, `mongoose`, `bcryptjs`, `jsonwebtoken`, `cors`, `dotenv`, `multer`, `nodemon`

---

### Step 3 — Configure Environment Variables
Open `backend/.env` and set your MongoDB URI:

**Option A — Local MongoDB:**
```
MONGO_URI=mongodb://localhost:27017/careersphere
```

**Option B — MongoDB Atlas (free cloud):**
1. Go to [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a free cluster
3. Click Connect → Drivers → copy the connection string
4. Replace `<username>` and `<password>` with your credentials
```
MONGO_URI=mongodb+srv://youruser:yourpass@cluster0.xxxxx.mongodb.net/careersphere
```

---

### Step 4 — Start the Backend
```bash
cd backend
npm run dev
```
You should see:
```
✅ MongoDB connected
🚀 CareerSphere server running at http://localhost:5000
```

---

### Step 5 — Open the Frontend

**Option A — Simple (just open files):**
Right-click `frontend/index.html` → Open with Live Server
> Install the **Live Server** VS Code extension first

**Option B — Direct browser:**
Open `frontend/index.html` in your browser. All pages work without a backend too (demo mode).

---

### Step 6 — Test the App

| Page | URL |
|------|-----|
| Landing | `frontend/index.html` |
| Sign In | `frontend/pages/login.html` |
| Register | `frontend/pages/register.html` |
| Dashboard | `frontend/pages/dashboard.html` |
| Browse Jobs | `frontend/pages/jobs.html` |
| Profile | `frontend/pages/profile.html` |
| Messages | `frontend/pages/messages.html` |
| Recruiter | `frontend/pages/recruiter.html` |

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET  | `/api/auth/me` | Get current user (auth required) |
| PUT  | `/api/auth/password` | Change password |

### Jobs
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET  | `/api/jobs` | Get all jobs (with filters) |
| GET  | `/api/jobs/:id` | Get single job |
| POST | `/api/jobs` | Post new job (recruiter) |
| PUT  | `/api/jobs/:id` | Update job |
| DELETE | `/api/jobs/:id` | Delete job |
| POST | `/api/jobs/:id/apply` | Apply for job |
| GET  | `/api/jobs/:id/applicants` | Get applicants (recruiter) |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET  | `/api/users/:id` | Get user profile |
| PUT  | `/api/users/profile` | Update profile |
| POST | `/api/users/avatar` | Upload photo |
| POST | `/api/users/resume` | Upload resume |
| POST | `/api/users/:id/connect` | Connect/disconnect |
| POST | `/api/users/:id/endorse` | Endorse a skill |

### Messages
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET  | `/api/messages/conversations` | Get all conversations |
| GET  | `/api/messages/:userId` | Get messages with user |
| POST | `/api/messages` | Send a message |
| DELETE | `/api/messages/:id` | Delete message |

---

## 🎨 Features

### Job Seeker
- ✅ Register / Login with JWT auth
- ✅ Build profile (photo, headline, skills, experience, education)
- ✅ Upload resume (drag & drop)
- ✅ News feed with posts, likes, comments
- ✅ Browse & search jobs with filters
- ✅ One-click apply
- ✅ Save jobs
- ✅ Connect with professionals
- ✅ Real-time messaging UI
- ✅ Skill endorsements
- ✅ Dark / Light mode

### Recruiter
- ✅ Post job openings
- ✅ View applicants table
- ✅ Shortlist / reject / schedule interviews
- ✅ Application funnel analytics
- ✅ Recruiter-only dashboard

### UI/UX
- ✅ Glassmorphism cards
- ✅ Typing animation on hero
- ✅ Scroll-based reveal animations
- ✅ Skeleton loaders
- ✅ Toast notifications
- ✅ Modal dialogs with transitions
- ✅ Counter animations
- ✅ Ripple effect on buttons
- ✅ Dark/light mode toggle
- ✅ Fully responsive (mobile + desktop)

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Animations | CSS Keyframes, IntersectionObserver, requestAnimationFrame |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose ODM |
| Auth | JWT (JSON Web Tokens), bcryptjs |
| File Upload | Multer |

---

## 📦 Recommended VS Code Extensions
- **Live Server** — open HTML files with hot reload
- **Thunder Client** — test API endpoints
- **MongoDB for VS Code** — browse your database
- **ES7+ React/Redux Snippets** — code snippets
- **Prettier** — code formatter
- **GitLens** — git history

---

## 🐛 Troubleshooting

**MongoDB not connecting?**
- Make sure MongoDB is running: `mongod` in terminal
- Or use MongoDB Atlas cloud instead

**Port 5000 already in use?**
- Change `PORT=5001` in `.env`

**CORS errors in browser?**
- Make sure `CLIENT_URL` in `.env` matches your frontend URL

**Pages look broken?**
- Make sure CSS file paths are correct (use `../styles/` for files inside `pages/`)

---

## 📝 For College Presentation

This project demonstrates:
1. **Frontend** — Semantic HTML, CSS Grid/Flexbox, ES6+ JavaScript
2. **Backend** — RESTful API design, MVC architecture
3. **Database** — MongoDB schema design, indexing, relationships
4. **Security** — JWT authentication, password hashing, input validation
5. **UX Design** — Glassmorphism, dark mode, micro-interactions, responsive design

---

*Built with ♥ for CareerSphere — © 2025*