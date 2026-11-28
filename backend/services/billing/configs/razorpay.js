import dotenv from "dotenv"
dotenv.config()
import Razorpay from "razorpay"

const keyId = process.env.RAZORPAY_KEY_ID?.trim()
const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim()
const razorpay = keyId?.startsWith("rzp_test_") && keySecret
  ? new Razorpay({ key_id: keyId, key_secret: keySecret })
  : null

export default razorpay
