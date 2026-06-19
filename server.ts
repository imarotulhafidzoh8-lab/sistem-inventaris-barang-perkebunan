import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { initializeDatabase } from './backend/config/database';
import apiRouter from './backend/routes/api';

// Load Environment Variables
dotenv.config();

const PORT = 3000;
const HOST = '0.0.0.0';

async function startServer() {
  const app = express();

  // 1. Initialize Hybrid Database Connection (MySQL / Fallback Local File)
  await initializeDatabase();

  // 2. Middlewares
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // 3. API Routes first
  app.use('/api', apiRouter);

  // 4. Vite Dev Server Middleware or Static Static Delivery (Catering to Environment)
  if (process.env.NODE_ENV !== 'production') {
    console.log('Starting full-stack application in DEVELOPMENT mode...');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    console.log('Starting full-stack application in PRODUCTION mode...');
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // 5. Start Listening
  app.listen(PORT, HOST, () => {
    console.log(`================================================================`);
    console.log(`🚀 Sistem Inventaris Perkebunan is running!`);
    console.log(`👉 Development Server: http://localhost:${PORT}`);
    console.log(`👉 Access URL (AI Studio): ${process.env.APP_URL || 'Local URL'}`);
    console.log(`================================================================`);
  });
}

startServer().catch((error) => {
  console.error('💥 Failed to start Server:', error);
});
