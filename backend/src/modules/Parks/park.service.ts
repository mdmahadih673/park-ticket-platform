import { ObjectId } from "mongodb";
import { Park, parkSchema } from "./park.types.js";


const loadedParks = async (): Promise<Park[]> => {
  return parkSchema.find().toArray();
}


export default { loadedParks };
