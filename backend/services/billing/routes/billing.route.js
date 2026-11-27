import express from "express"
import { createOrder, recoverPayments, requireBillingSession, verifyPayment } from "../controllers/billing.controller.js"

const billingRouter = express.Router()

billingRouter.use(requireBillingSession)

billingRouter.post("/create",createOrder)
billingRouter.post("/verify",verifyPayment)
billingRouter.post("/recover",recoverPayments)

export default billingRouter
