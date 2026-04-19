import cors from 'cors';
import express, { type Express } from 'express';
import type { Container } from './composition-root';

export const buildApp = (container: Container): Express => {
  const app = express();

  app.use(
    cors({
      origin: ['http://localhost:3001', 'http://localhost:3000', 'http://localhost:3002'],
      methods: ['GET', 'POST'],
    }),
  );
  app.use(express.json({ limit: '2mb' }));

  app.get('/health', (_req, res) => res.status(200).json({ status: 'ok' }));
  app.use('/api/hooks', container.hooksRouter);
  app.use('/api/projects/analyze', container.analyzeRouter);
  app.use('/api/clips/export', container.clipExportRouter);

  app.use(container.errorHandler);
  return app;
};
