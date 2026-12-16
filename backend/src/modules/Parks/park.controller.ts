import { Request, Response } from "express";
import loadedParks from "./park.service.js";

const getParks = async (req: Request, res: Response) => {
    const parks = await loadedParks.loadedParks();
    res.send({ message: 'Controller is working. ', parks });
}
export default { getParks };