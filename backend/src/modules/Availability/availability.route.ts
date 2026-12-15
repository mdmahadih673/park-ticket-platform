import express, { type Request, type Response } from 'express';

export const availabilityRouter = express.Router();

availabilityRouter.get('/', (req: Request, res: Response) => {
    res.send({ message : 'Server even is running. ' });
});

availabilityRouter.get('/events', (req: Request, res: Response) => {
    res.send({ message : 'Server even is running. ' });
});

// mount the router on an app
