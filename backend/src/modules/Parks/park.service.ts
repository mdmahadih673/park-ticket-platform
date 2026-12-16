import { ObjectId } from "mongodb";
import { Park } from "./park.types.js";


export const loadedParks= async (): Promise<Park[]> => {
    return fakeParks;
}

export const fakeParks: Park[] = [
  {
    _id: new ObjectId(),
    singleton_key: 1,
    name: "Green Valley Park",
    description: "A beautiful recreational park.",
    operating_hours: { open: "09:00", close: "18:00" },
    ticket_price_bdt: 100,
    manager_user_id: "user-001",
    provisioned_by_admin_id: "admin-001",
    created_at: new Date(),
    updated_at: new Date(),
  },
  {
    _id: new ObjectId(),
    singleton_key: 1,
    name: "Dreamland Park",
    description: "A family entertainment park.",
    operating_hours: { open: "10:00", close: "19:00" },
    ticket_price_bdt: 150,
    manager_user_id: "user-002",
    provisioned_by_admin_id: "admin-001",
    created_at: new Date(),
    updated_at: new Date(),
  },
  {
    _id: new ObjectId(),
    singleton_key: 1,
    name: "Adventure World",
    description: "An adventure and amusement park.",
    operating_hours: { open: "09:30", close: "20:00" },
    ticket_price_bdt: 200,
    manager_user_id: "user-003",
    provisioned_by_admin_id: "admin-001",
    created_at: new Date(),
    updated_at: new Date(),
  },
  {
    _id: new ObjectId(),
    singleton_key: 1,
    name: "Lake View Park",
    description: "A peaceful park beside a beautiful lake.",
    operating_hours: { open: "08:00", close: "18:00" },
    ticket_price_bdt: 80,
    manager_user_id: "user-004",
    provisioned_by_admin_id: "admin-001",
    created_at: new Date(),
    updated_at: new Date(),
  },
  {
    _id: new ObjectId(),
    singleton_key: 1,
    name: "Wonderland Park",
    description: "A fun destination for visitors of all ages.",
    operating_hours: { open: "10:00", close: "21:00" },
    ticket_price_bdt: 250,
    manager_user_id: "user-005",
    provisioned_by_admin_id: "admin-001",
    created_at: new Date(),
    updated_at: new Date(),
  },
];