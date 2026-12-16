import express, { type Express, type Request, type Response } from 'express';

import router from './Route/index.js';

const app: Express = express();

app.use("/api/v1/", router);

app.get('/', (req: Request, res: Response) => {
  res.send('Hello World!');
});

// app.listen(3000);
export default app;