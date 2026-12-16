
import { ObjectId } from "mongodb";
import { db } from "../../config/db.js";

// ==============================
// Enums / Types
// ==============================

export type PaymentStatus =
  | "UNPAID"
  | "PENDING"
  | "PAID"
  | "FAILED"
  | "CANCELLED";

export type PaymentAttemptStatus =
  | "INITIATED"
  | "PENDING"
  | "SUCCEEDED"
  | "FAILED"
  | "CANCELLED";

// ==============================
// Payment Record Model
// ==============================

export interface PaymentRecord {
  _id: ObjectId;
  id: string;
  booking_id: string;
  amount_bdt: number;
  status: PaymentStatus;
  flow_type: string | null;
  settled_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

// ==============================
// Payment Attempt Model
// ==============================

export interface PaymentAttempt {
  _id: ObjectId;
  id: string;
  payment_record_id: string;
  booking_id: string;
  idempotency_key: string;
  provider: string | null;
  method: string | null;
  amount_bdt: number;
  status: PaymentAttemptStatus;
  external_reference: string | null;
  failure_reason: string | null;
  created_at: Date;
  updated_at: Date;
}

// ==============================
// API Request / Response Types
// ==============================

export interface CreatePaymentAttemptRequest {
  method?: string;
}

export interface PaymentAttemptResult {
  payment_record: PaymentRecord;
  payment_attempt: PaymentAttempt;
}

export const paymentRecordSchema = db.collection<PaymentRecord>("payments_records");
export const paymentAttemptSchema = db.collection<PaymentAttempt>("payment_attempts");