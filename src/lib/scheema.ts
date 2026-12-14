import mongoose from "mongoose";

const User = new mongoose.Schema({
  username: { type: String, required: true, },
  password: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  isAdmin: { type: Boolean },
  tokenVersion: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

const subscription = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

  personalData: {
    name: { type: String, required: true },
    cpf: { type: String, required: true, unique: true },
    age: { type: Number, required: true },
    phoneNumber: { type: String, required: true },
    minorsGuardianName: { type: String },
    city: { type: String, required: true },
    centroEspirita: { type: String, required: true },
    badgeName: { type: String, required: true },
    emergencyContact: { type: String },
    address: { type: String, required: true },
    imageConsent: { type: Boolean, required: true },
    regulationsConsent: { type: Boolean, required: true },
  },

  healthData: {
    restricaoAlimentar: { type: String, default: "" },
    restricaoMedica: { type: String, default: "" },
    cuidadosEspeciais: { type: String, default: "" },
  },

  paymentData: {
    fullValue: { type: Number, required: true },
    paidValue: { type: Number, required: true },
    paymentStatus: {
      type: String,
      enum: ["pending", "partial", "paid"],
      default: "pending",
    },
  },

  status: {
    subscriptionStatus: {
      type: String, default: "pending",
    },
  },

  createdAt: { type: Date, default: Date.now },
});

const Revenue = new mongoose.Schema({
  type: { type: String, required: true },
  description: { type: String, required: true },
  date: { type: Date, default: Date.now },
  value: { type: Number, required: true },
});

const Expense = new mongoose.Schema({
  type: { type: String, required: true },
  description: { type: String, required: true },
  date: { type: Date, default: Date.now },
  value: { type: Number, required: true },
});


const passwordResetTokenSchema = new mongoose.Schema({
  userId: {type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true,},
  tokenHash: {type: String, required: true, unique: true,},
  used: {type: Boolean, default: false,},
  expiresAt: {type: Date, required: true,},
}, { timestamps: true });

passwordResetTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const shirtOrderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  size: { type: String, required: true, enum: ['P', 'M', 'G', 'GG', 'EGG', 'Baby Look P', 'Baby Look M', 'Baby Look G', 'Baby Look GG'] },
  gola: { type: String, required: true, enum: ['Gola normal', 'Gola V'] },
  orderDate: { type: Date, default: Date.now },
});

export const UserModel = mongoose.model('User', User);
export const SubscriptionModel = mongoose.model('Subscription', subscription);
export const RevenueModel = mongoose.model('Revenue', Revenue);
export const ExpenseModel = mongoose.model('Expense', Expense);
export const PasswordResetTokenModel = mongoose.model('PasswordResetToken', passwordResetTokenSchema);
export const ShirtOrderModel = mongoose.model('ShirtOrder', shirtOrderSchema);



