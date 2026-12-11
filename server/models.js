import mongoose from 'mongoose';

const { Schema } = mongoose;

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['user', 'volunteer', 'worker', 'admin'], default: 'user' },
    age: { type: Number, default: 0 },
    gender: { type: String, default: 'Not Specified' },
    phone: { type: String, default: '' },
    address: { type: String, default: '' },
    favorites: [{ type: Schema.Types.ObjectId, ref: 'Pet' }],
    reset_code: { type: String, default: null },
    reset_expires: { type: Date, default: null },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

const petSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    type: { type: String, required: true, trim: true },
    age: { type: String, default: 'Unknown' },
    gender: { type: String, enum: ['Male', 'Female', 'Unknown'], default: 'Unknown' },
    size: { type: String, enum: ['Small', 'Medium', 'Large'], default: 'Medium' },
    neutered: { type: Boolean, default: true },
    good_with_kids: { type: Boolean, default: true },
    good_with_pets: { type: Boolean, default: true },
    image: { type: String, default: '/images/dog_1.webp' },
    gallery: [{ type: String }],
    description: { type: String, default: '' },
    history: { type: String, default: '' },
    food_habit: { type: String, default: '' },
    health_status: { type: String, enum: ['green', 'yellow', 'red'], default: 'green' },
    vaccine_status: { type: String, default: 'Fully Vaccinated' },
    status: { type: String, enum: ['available', 'adopted'], default: 'available' },
    added_by: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

const adoptionSchema = new Schema(
  {
    user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    pet_id: { type: Schema.Types.ObjectId, ref: 'Pet', required: true },
    experience: { type: String, default: '' },
    other_pets: { type: String, default: 'None' },
    financial_status: { type: String, default: '' },
    adoption_status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  },
  { timestamps: { createdAt: 'submission_date', updatedAt: 'updated_at' } }
);

const visitSchema = new Schema(
  {
    user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    pet_id: { type: Schema.Types.ObjectId, ref: 'Pet', required: true },
    visit_date: { type: String, required: true },
    visit_time: { type: String, required: true },
    notes: { type: String, default: '' },
    status: { type: String, enum: ['pending', 'approved', 'completed', 'cancelled'], default: 'pending' },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

const rescueSchema = new Schema(
  {
    user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    reporter_name: { type: String, default: '' },
    reporter_address: { type: String, default: '' },
    name: { type: String, default: 'Stray Animal' },
    type: { type: String, default: 'Dog' },
    image: { type: String, default: '/images/dog_1.webp' },
    location: { type: String, required: true },
    description: { type: String, default: '' },
    condition_desc: { type: String, default: '' },
    status: { type: String, enum: ['reported', 'in_progress', 'rescued', 'rejected'], default: 'reported' },
  },
  { timestamps: { createdAt: 'report_date', updatedAt: 'updated_at' } }
);

const donationSchema = new Schema(
  {
    user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    donor_name: { type: String, default: 'Supporter' },
    amount: { type: Number, required: true, min: 0.01 },
    payment_method: { type: String, default: 'Card' },
  },
  { timestamps: { createdAt: 'donation_date', updatedAt: 'updated_at' } }
);

const expenseSchema = new Schema(
  {
    description: { type: String, required: true },
    amount: { type: Number, required: true, min: 0.01 },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    requested_by: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: { createdAt: 'expense_date', updatedAt: 'updated_at' } }
);

const paymentMethodSchema = new Schema(
  {
    user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, default: 'card' },
    provider: { type: String, default: 'Card' },
    display_info: { type: String, default: '' },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

const settingSchema = new Schema(
  {
    key: { type: String, unique: true, default: 'main' },
    contact_email: { type: String, default: 'petshelter@gmail.com' },
    contact_phone: { type: String, default: '+880 1302 910017' },
    shelter_location: { type: String, default: 'Ashulia, Savar, Dhaka' },
    about_text: { type: String, default: '' },
    founder_name: { type: String, default: 'K.M. Fathum Mubin Sachcha' },
  },
  { timestamps: true }
);

const messageSchema = new Schema(
  {
    sender_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    receiver_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    message: { type: String, required: true },
    is_read: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

const notificationSchema = new Schema(
  {
    user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: { type: String, enum: ['adoption', 'visit', 'rescue', 'chat', 'system'], default: 'system' },
    link: { type: String, default: '' },
    is_read: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

const activityLogSchema = new Schema(
  {
    user_id: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    action: { type: String, required: true },
    details: { type: String, default: '' },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

const shopProductSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    pet_type: { type: String, default: 'All Pets' },
    price: { type: Number, required: true, min: 0.5 },
    stock: { type: Number, default: 20, min: 0 },
    icon: { type: String, default: '🛍️' },
    image: { type: String, default: '' },
    description: { type: String, default: '' },
    added_by: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

const shopOrderSchema = new Schema(
  {
    user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    customer_name: { type: String, default: '' },
    shipping_address: { type: String, required: true },
    phone: { type: String, default: '' },
    payment_method: { type: String, default: 'Card' },
    items: [
      {
        product_id: { type: Schema.Types.ObjectId, ref: 'ShopProduct' },
        name: String,
        price: Number,
        quantity: Number,
        icon: String,
      },
    ],
    total_amount: { type: Number, required: true },
    status: {
      type: String,
      enum: ['pending', 'packed', 'shipped', 'delivered', 'cancelled'],
      default: 'pending',
    },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

export const User = mongoose.model('User', userSchema);
export const Pet = mongoose.model('Pet', petSchema);
export const Adoption = mongoose.model('Adoption', adoptionSchema);
export const Visit = mongoose.model('Visit', visitSchema);
export const Rescue = mongoose.model('Rescue', rescueSchema);
export const Donation = mongoose.model('Donation', donationSchema);
export const Expense = mongoose.model('Expense', expenseSchema);
export const PaymentMethod = mongoose.model('PaymentMethod', paymentMethodSchema);
export const Setting = mongoose.model('Setting', settingSchema);
export const Message = mongoose.model('Message', messageSchema);
export const Notification = mongoose.model('Notification', notificationSchema);
export const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);
export const ShopProduct = mongoose.model('ShopProduct', shopProductSchema);
export const ShopOrder = mongoose.model('ShopOrder', shopOrderSchema);
