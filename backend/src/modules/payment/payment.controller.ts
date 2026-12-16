import { Request, Response } from "express";
import paymentService from "./payment.service.js";



const getAllPayments = async (req: Request, res: Response) => {
    const [payments_records, payment_attempts] = await paymentService.paymentList();
    res.send({ message: 'Controller is working. ', data: { payments_records, payment_attempts } })
}
export default { getAllPayments };