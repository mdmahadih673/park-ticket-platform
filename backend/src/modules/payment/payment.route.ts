import express from "express";
import paymentController from "./payment.controller.js";

 const paymentRoute = express.Router();

paymentRoute.get("/", paymentController.getAllPayments);

export default paymentRoute;