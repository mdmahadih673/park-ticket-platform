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

app.get('/api/v1/admin/park-records', async (req, res, next) => {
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

    const parks = await db.collection('parks').find({}, {
      projection: {
        _id: 1,
        name: 1,
        description: 1,
        operating_hours: 1,
        ticket_price_bdt: 1,
        manager_user_id: 1,
        provisioned_by_admin_id: 1,
        created_at: 1,
        updated_at: 1,
      },
    }).sort({ created_at: 1, _id: 1 }).toArray();
    const managerIds = [...new Set(parks.map((park) => park.manager_user_id).filter((id): id is string => typeof id === 'string'))];
    const users = managerIds.length === 0 ? [] : await db.collection<Record<string, unknown>>('user').find({
      id: { $in: managerIds },
      role: 'PRIMARY_PARK_MANAGER',
    }, { projection: { id: 1, _id: 1, name: 1, email: 1, role: 1, is_active: 1 } }).toArray();
    const managerById = new Map<string, Record<string, unknown>>();
    for (const user of users) {
      if (typeof user.id === 'string') managerById.set(user.id, user);
    }

    res.status(200).json({ parks: parks.map((park) => ({
      id: String(park._id),
      name: park.name,
      description: park.description ?? null,
      operating_hours: park.operating_hours ?? null,
      ticket_price_bdt: park.ticket_price_bdt,
      manager_user_id: park.manager_user_id,
      provisioned_by_admin_id: park.provisioned_by_admin_id,
      created_at: park.created_at,
      updated_at: park.updated_at,
      manager: typeof park.manager_user_id === 'string' ? managerById.get(park.manager_user_id) ?? null : null,
    })) });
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
