import mongoose from "mongoose";

const billingSchema = new mongoose.Schema({
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },

    interviewCoins: {
      type: Number,
      required: true,
    },

    razorpayOrderId: String,
    razorpayPaymentId: String,
    razorpaySignature: String,
    coinsCreditedAt: Date,

    status: {
      type: String,
      enum: ["created", "paid", "failed"],
      default: "created",
    },
},{timestamps:true})

billingSchema.index({ userId: 1, _id: -1 });
billingSchema.index({ razorpayOrderId: 1 });

const Billing = mongoose.model("Billing",billingSchema)


export default Billing
