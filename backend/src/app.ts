import express, { type Express, type Request, type Response } from 'express';
import { availabilityRouter } from './modules/Availability/availability.route.js';

const app: Express = express();

app.use('/availability', availabilityRouter);

app.get('/', (req: Request, res: Response) => {
  res.send('Hello World!');
});

// app.listen(3000);
export default app;