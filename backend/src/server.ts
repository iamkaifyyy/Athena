import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Health Check Endpoint
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'athena-backend',
    timestamp: new Date().toISOString()
  });
});

// Map Configuration API Endpoint
app.get('/api/map-config', (_req: Request, res: Response) => {
  res.json({
    defaultStyle: 'Dark OSINT',
    styles: [
      { id: 'Dark OSINT', name: 'Dark OSINT', url: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json' },
      { id: 'Default', name: 'Default', url: 'https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json' }
    ]
  });
});


app.listen(PORT, () => {
  console.log(`[Athena Backend] Server running on http://localhost:${PORT}`);
});
