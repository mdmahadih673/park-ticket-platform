import { PaymentAttempt, paymentAttemptSchema, PaymentRecord, paymentRecordSchema, } from "./payment.model.js";

const paymentList = async (): Promise<[PaymentRecord[], PaymentAttempt[]]> => {
    const [payments_records, payment_attempts] = await Promise.all([
        paymentRecordSchema.find().toArray(),
        paymentAttemptSchema.find().toArray()
    ]);
    return [payments_records, payment_attempts];
};
export default { paymentList };