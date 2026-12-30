# ZavršiMi

ZavršiMi is a full-stack task marketplace built to help students and anyone looking to earn extra money find local jobs quickly and easily. It connects task creators who need help with everyday jobs to workers looking for flexible income. Users can create and manage tasks, browse nearby opportunities on an interactive map, submit offers, complete work, and earn badges.


![Početna stranica](docs/screenshots/homepage.png)

### Key Views
<table>
  <tr>
    <td width="50%">
      <strong>Interactive Map &amp; Filters</strong><br />
      <img src="docs/screenshots/map-tasks.png" alt="Mapbox task discovery view" />
    </td>
    <td width="50%">
      <strong>Task Details &amp; Offers</strong><br />
      <img src="docs/screenshots/task-details.png" alt="Task details and offer workflow" />
    </td>
  </tr>
  <tr>
    <td width="50%">
      <strong>User Profile &amp; Badges</strong><br />
      <img src="docs/screenshots/profile-badges.png" alt="User profile and earned badges" />
    </td>
    <td width="50%">
      <strong>Mobile View</strong><br />
      <img src="docs/screenshots/mobile-view.png" alt="Responsive mobile layout" />
    </td>
  </tr>
</table>
## Features

- Clerk authentication and automatic user synchronization
- Task creation, editing, deletion, and completion
- Categories, budgets, deadlines, and location coordinates
- Search, category filtering, sorting, and distance-based filtering
- Interactive Mapbox map for discovering tasks nearby
- Worker offers with accept/reject workflows
- User profiles and task history
- Badge management for assigning and removing achievements
- Responsive UI built with React, Vite, Tailwind CSS, and DaisyUI

## Tech Stack

### Frontend

- React 19
- Vite
- React Router
- TanStack Query
- Axios
- Clerk React
- Tailwind CSS 4 and DaisyUI
- Mapbox GL / React Map GL
- Supabase JavaScript client

### Backend

- Node.js
- Express 5
- TypeScript
- Clerk Express authentication
- PostgreSQL
- Drizzle ORM
- Drizzle Kit

## Project Structure

```text
.
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── lib/
│   │   └── pages/
│   └── public/
└── backend/
    ├── src/
    │   ├── config/
    │   ├── controllers/
    │   ├── db/
    │   └── routes/
    └── drizzle/
```

## Prerequisites

- Node.js 20 or newer
- npm
- A PostgreSQL database
- A Clerk application
- A Mapbox access token

## Installation

Clone the repository and install dependencies in the frontend and backend separately:

```bash
git clone https://github.com/Fejzara/ZavrsiMi.git
cd ZavrsiMi

cd frontend
npm install

cd ../backend
npm install
```

## Environment Variables

Create `backend/.env`:

```dotenv
PORT=3000
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
```

Create `frontend/.env`:

```dotenv
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
VITE_API_BASE_URL=http://localhost:3000/api
VITE_MAPBOX_ACCESS_TOKEN=pk...

# Optional if you use the configured Supabase client
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

Keep secret keys out of the frontend and Git history. Only variables prefixed with `VITE_` are exposed to the browser.

## Database Setup

Configure `DATABASE_URL`, then push the Drizzle schema:

```bash
cd backend
npm run db:push
```

The database schema includes users, tasks, offers, reviews, messages, badges, and user badges.

## Running the Project

Start the backend from the `backend` directory:

```bash
cd backend
npm run dev
```

The API runs on `http://localhost:3000` by default.

Start the frontend from the `frontend` directory in a second terminal:

```bash
cd frontend
npm run dev
```

Open the Vite URL shown in the terminal, usually `http://localhost:5173`.

## Available Scripts

### Frontend

```bash
npm run dev      # Start the Vite development server
npm run build    # Create a production build
npm run lint     # Run ESLint
npm run preview  # Preview the production build
```

### Backend

```bash
npm run dev      # Start the API with Nodemon and ts-node
npm run build    # Compile TypeScript to backend/dist
npm run db:push  # Push the Drizzle schema to PostgreSQL
```

## API Overview

| Resource | Base path | Purpose |
| --- | --- | --- |
| Users | `/api/users` | Clerk user synchronization and current-user data |
| Tasks | `/api/tasks` | Task listing, details, creation, updates, deletion, and completion |
| Offers | `/api/ponude` | Offer creation and accept/reject actions |
| Reviews | `/api/recenzije` | Review API route |
| Badges | `/api/userbadges` | Badge listing and user badge assignment/removal |
| Payments | `/api/payments` | Payment API route |

The public root endpoint is available at `http://localhost:3000/`.

## Production Notes

- Set `FRONTEND_URL` to the deployed frontend origin.
- Set `VITE_API_BASE_URL` to the deployed backend `/api` URL.
- Configure the Clerk allowed origins and domains for the deployed environment.
- Serve the frontend with the backend origin included in CORS configuration.
- Do not commit real environment variables or credentials.
