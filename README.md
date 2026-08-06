# Athena Workspace

Athena is structured into a separated **Frontend** and **Backend** architecture.

## Project Structure

```
Athena/
├── frontend/             # Vite + React + MapLibre GL frontend application
│   ├── src/
│   │   ├── App.tsx
│   │   ├── MapComponent.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts    # Configured with proxy to backend API at port 5000
│
├── backend/              # Node.js + Express + TypeScript API backend service
│   ├── src/
│   │   └── server.ts     # Express server with /api/health and /api/map-config
│   ├── package.json
│   └── tsconfig.json
│
└── package.json          # Workspace root scripts
```

## Running the Applications

### Installing Dependencies

Install dependencies in root, frontend, and backend:

```bash
# Root dependencies
npm install

# Backend dependencies
cd backend && npm install

# Frontend dependencies
cd ../frontend && npm install
```

Or run:
```bash
npm run install:all
```

### Development Mode

#### Running Backend API
```bash
cd backend
npm run dev
# Starts backend server on http://localhost:5000
```

#### Running Frontend App
```bash
cd frontend
npm run dev
# Starts Vite dev server on http://localhost:5173
```

#### Running Both (via Workspace Root)
```bash
npm run dev
```

## API Endpoints

- `GET /api/health` - Server health check endpoint
- `GET /api/map-config` - Map styles configuration endpoint
