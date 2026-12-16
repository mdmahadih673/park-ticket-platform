import express, { type Request, type Response } from 'express';

export const availabilityRouter = express.Router();

availabilityRouter.get('/', (req: Request, res: Response) => {
    res.send({ message : 'Server is running. ' });
});

availabilityRouter.get('/events', (req: Request, res: Response) => {
    res.send({ message : 'Server is running. ' });
});

// mount the router on an app
