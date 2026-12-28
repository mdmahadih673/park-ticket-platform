import express, { type Express, type Request, type Response } from 'express';
import { toNodeHandler } from 'better-auth/node';

import router from './Route/index.js';
import { db, mongoClient } from './config/db.js';
import { createAuth } from './lib/auth.js';
import { errorHandler, sendApiError } from './middleware/errorHandler.js';

const app: Express = express();
const auth = createAuth(db, mongoClient);
const authHandler = toNodeHandler(auth);

app.all('/api/auth', authHandler);
app.all('/api/auth/*splat', authHandler);
app.use("/api/v1/", router);

app.get('/', (req: Request, res: Response) => {
  res.send('Hello World!');
});

app.get('/api/v1/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.get('/api/v1/admin/overview/user-count', async (req, res, next) => {
  try {
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session) {
      sendApiError(res, 401, 'UNAUTHENTICATED', 'Authentication is required.');
      return;
    }
    if (session.user.role !== 'SUPER_ADMIN' || session.user.is_active === false) {
      sendApiError(res, 403, 'FORBIDDEN', 'Super Admin access is required.');
      return;
    }

    const totalUsers = await db.collection('user').countDocuments();
    res.status(200).json({ total_users: totalUsers });
  } catch (error) {
    next(error);
  }
});

app.use((_req, res) => {
  sendApiError(res, 404, 'NOT_FOUND', 'The requested resource was not found.');
});

app.use(errorHandler);

// app.listen(3000);
export default app;
