import express, { type Request, type Response } from 'express';
import parkController from './park.controller.js';
export const parkRouter = express.Router();

parkRouter.get('/', parkController.getParks);
