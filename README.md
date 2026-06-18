# CausalFunnel Analytics

A full-stack user behavior analytics platform built for the CausalFunnel Full Stack Engineer assignment.

This application tracks page views and clicks from any webpage, ingests the data efficiently, and surfaces it in a React dashboard featuring a **Sessions View** (chronological user journeys) and a **Click Heatmap**.

---

## 🛠️ Tech Stack

| Layer          | Technology                                                                 |
|----------------|----------------------------------------------------------------------------|
| **Backend** | Node.js 18+, Express 4, Mongoose 8                                         |
| **Database** | MongoDB                                                                    |
| **Frontend** | React 18, Vite 5, React Router DOM 6, Tailwind CSS v4                      |
| **Tracker** | Vanilla JavaScript (IIFE, zero external dependencies)                      |
| **Monorepo** | npm workspaces (`concurrently` for unified local dev)                      |

---

## 📂 Project Architecture

```text
causalfunnel-analytics/ 
├── package.json              ← Workspace root + unified 'npm run dev' script
│
├── backend/                  ← Node.js / Express API
│   ├── src/
│   │   ├── models/event.js   ← Mongoose schema with compound indexes
│   │   ├── routes/events.js  ← API routes + In-Memory Batching logic
│   │   └── middleware/       ← Global error handling & express-validator
│   └── .env.example
│
├── tracker/                  ← Drop-in browser script
│   ├── tracker.js            ← Navigator.sendBeacon() payload dispatcher
│   └── demo.html             ← Mock e-commerce page to generate traffic
│
└── frontend/                 ← React Dashboard
    ├── src/
    │   ├── api/              ← Typed API client
    │   ├── components/       ← UI Widgets, Canvas Heatmap, Session Tables
    │   └── pages/            ← Heatmap & Sessions views (with 5-min polling)
    └── postcss.config.js     ← Tailwind v4 configuration
````

## 🚀 Quick Start (Local Setup)

The repository is configured as an npm workspace. You can install and boot the entire stack (Database connection, API, Dashboard, and Demo page) with just two commands.

### Prerequisites

- **Node.js** (v18 or higher)
    
- A running **MongoDB** instance (local `mongodb://localhost:27017` or an Atlas URI)
    

### 1. Installation & Configuration

Clone the repository and install dependencies for all workspaces simultaneously:

Bash

```
npm install
```

Configure your environment variables for the backend:

Bash

```
cd backend
cp .env.example .env
# Edit the .env file if your MongoDB URI differs from the default localhost
cd ..
```

### 2. Boot the Stack

From the **root of the project**, run:

Bash

```
npm run dev
```

**This single command will automatically start 3 servers:**

1. **The Backend API** on `http://localhost:5000`
    
2. **The React Dashboard** on `http://localhost:5173`
    
3. **The Demo E-Commerce Page** on `http://localhost:5500` _(This will automatically open in your default web browser)._
    

### 3. Generate Data & View Dashboard

1. Click around on the opened **Demo Page** (`localhost:5500/demo.html`) to generate tracking events.
    
2. Open the **Dashboard** at `http://localhost:5173` to view the aggregated sessions and the click heatmap.
    

## 🧠 Assumptions & Architectural Trade-offs

To elevate this from a standard CRUD app to a highly scalable analytics pipeline, several deliberate architectural decisions were made:

### 1. High-Volume Ingestion (In-Memory Batching)

Instead of forcing the Express server to await a direct MongoDB `Event.create()` transaction for every single incoming click (which would quickly exhaust the DB connection pool under heavy load), the API utilizes an **in-memory array buffer**. Events are instantly pushed to RAM, and the API returns a `204 No Content` response in microseconds. A background worker flushes the array to MongoDB via a bulk `insertMany()` every 2 seconds or when the queue hits 100 items.

- _Production scaling:_ For true enterprise scale, this buffer would be replaced by a distributed message broker like Apache Kafka or Redis Streams.
    

### 2. Tracker Payload Delivery & CORS

The client-side `tracker.js` relies on `navigator.sendBeacon()` to ensure events (like navigating away from a page) are captured even as the browser tab is closing. To prevent strict browser privacy policies from dropping the request due to CORS `OPTIONS` preflight checks during page unload, the payload is serialized and sent as `text/plain`. The Express backend is configured to seamlessly parse this back into JSON.

### 3. URL Normalization

During local testing, navigation actions (like clicking an empty anchor `<a href="#">`) appended hash fragments to the URL, tricking the database into logging them as entirely different web pages. To fix this, `tracker.js` sanitizes and normalizes the `window.location.href` by stripping fragments before transmission, keeping the dashboard aggregations clean.

### 4. Dashboard Polling vs. WebSockets

The React dashboard employs a decoupled 1-minute background polling interval rather than a live WebSocket connection. In a high-traffic analytics environment, maintaining thousands of persistent WebSocket connections to stream individual clicks to an admin dashboard is an unnecessary infrastructure drain. Polling allows the backend to efficiently aggregate the data at rest.

### 5. Canvas Heatmap Rendering

The heatmap utilizes an HTML5 `<canvas>` rendering radial gradients rather than plotting DOM nodes. Coordinates are captured in absolute pixels based on a standard viewport. _Trade-off:_ In a production environment dealing with thousands of different device screen sizes, click coordinates would be captured as percentages of the user's active viewport (`e.clientX / window.innerWidth`) and mapped dynamically to the dashboard's rendering container.

### 6. Database Selection

MongoDB is used here to fulfill the assignment requirements, utilizing compound indexes on `(event_type, page_url)` and `(session_id, timestamp)` for read efficiency.

- _Production scaling:_ At billions of events, a NoSQL document store becomes an anti-pattern for chronological analytics. A true production system would stream this data into an OLAP or specialized Time-Series database like ClickHouse or TimescaleDB.