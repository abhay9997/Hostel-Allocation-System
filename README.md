# Smart Hostel Room Allocation System

A web application that manages hostel rooms and allocates rooms to students based on capacity and facility requirements (AC, attached washroom).

## Features

- **Add Room** – Add new rooms with room number, capacity, AC (yes/no), and attached washroom (yes/no).
- **View All Rooms** – List all rooms with their details.
- **Search Rooms** – Filter by minimum capacity, AC required, and attached washroom required.
- **Allocate Room** – `AllocateRoom(students, needsAC, needsWashroom)` allocates the **smallest** room that satisfies all conditions. Shows "No room available" if none match.

## Data Model

| Field               | Description                    |
|---------------------|--------------------------------|
| `roomNo`            | Unique room number             |
| `capacity`          | Maximum number of students     |
| `hasAC`             | true/false                     |
| `hasAttachedWashroom` | true/false                  |

## Tech Stack

- **React 18** + **Vite 5**
- **CSS Modules** for styling
- **localStorage** for persistence (no backend)

## Run Locally

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Build

```bash
npm run build
npm run preview   # preview production build
```

## Deploy

- **Vercel**: Connect the repo to Vercel; build command: `npm run build`, output: `dist`.
- **Netlify**: Build command: `npm run build`, publish directory: `dist`.
- **GitHub Pages**: Use `vite build` and deploy the `dist` folder (e.g. with `gh-pages` or Actions).

## Deploy to Render

### 1. Deploy Backend (Express + MongoDB)
- Push the `server` folder to your repository.
- On Render, create a new Web Service:
  - **Build Command:** `npm install`
  - **Start Command:** `npm run start`
  - **Root Directory:** `server`
  - **Environment Variables:**
    - `MONGODB_URI` (your MongoDB connection string)
    - `PORT` (optional, default 5000)
- Use a free MongoDB service like [MongoDB Atlas](https://www.mongodb.com/atlas) and paste the connection string.

### 2. Deploy Frontend (Vite React)
- On Render, create a new Static Site:
  - **Build Command:** `npm run build`
  - **Publish Directory:** `dist`
  - **Root Directory:** (leave blank or `/`)
  - **Environment Variable:**
    - `VITE_API_URL` (set to your backend Render URL + `/api`)

### 3. Update API URL
- In your frontend `.env` file, set:
  ```
  VITE_API_URL=https://your-backend-service.onrender.com/api
  ```

### 4. Test
- Open your frontend Render URL and test room management.

---

*For local development, run both frontend and backend locally. For production, both must be deployed and the frontend must point to the backend's public URL.*

## Repository & Demo

- **GitHub**: [Your repo URL]
- **Live URL**: [Your deployment URL]

## License

MIT

## Project Structure

```
root/
  ├── src/           # React frontend (Vite)
  │    ├── App.jsx   # Main React app
  │    ├── api.js    # API calls to backend
  │    └── ...
  ├── server/        # Node.js + Express backend
  │    ├── index.js  # Express server and MongoDB logic
  │    └── ...
  ├── package.json   # Frontend dependencies
  └── README.md      # Project documentation
```

## Backend Details

- **Framework:** Node.js with Express
- **Database:** MongoDB (Atlas or local)
- **ODM:** Mongoose
- **API Endpoints:**
  - `GET /api/rooms` – List all rooms
  - `POST /api/rooms` – Add a new room
- **Environment Variables:**
  - `MONGODB_URI` – MongoDB connection string
  - `PORT` – Port for backend server (default: 5000)
- **How it works:**
  - The backend exposes RESTful endpoints for room management.
  - Data is stored in MongoDB using a schema with fields: `roomNo`, `capacity`, `hasAC`, `hasAttachedWashroom`.
  - The backend is deployed as a Render Web Service and can be connected to any MongoDB instance (Atlas recommended).

## Frontend Details

- **Framework:** React (Vite)
- **API Integration:** Uses `src/api.js` to communicate with backend endpoints.
- **Environment Variable:**
  - `VITE_API_URL` – URL of the backend API (e.g., `https://your-backend.onrender.com/api`)
- **How it works:**
  - Users can add, view, search, and allocate rooms via a modern UI.
  - All room data is fetched from and saved to the backend API.

---
