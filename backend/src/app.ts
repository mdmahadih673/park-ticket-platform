import express, { type Express, type Request, type Response } from 'express';

import router from './Route/index.js';
import { errorHandler, sendApiError } from './middleware/errorHandler.js';

const app: Express = express();

app.use("/api/v1/", router);

app.get('/', (req: Request, res: Response) => {
  res.send('Hello World!');
});

app.get('/api/v1/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use((_req, res) => {
  sendApiError(res, 404, 'NOT_FOUND', 'The requested resource was not found.');
});

app.use(errorHandler);

// app.listen(3000);
export default app;
