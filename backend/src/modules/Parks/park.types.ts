import { ObjectId } from "mongodb";
import { db } from "../../config/db.js";

export interface Park {
  _id: ObjectId;
  singleton_key: 1;

  name: string;
  description: string | null;
  operating_hours: Record<string, unknown> | null;

  ticket_price_bdt: number;

  manager_user_id: string;
  provisioned_by_admin_id: string;

  created_at: Date;
  updated_at: Date;
}

export const parkSchema = db.collection<Park>("parks");