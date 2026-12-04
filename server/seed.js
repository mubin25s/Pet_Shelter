import bcrypt from 'bcryptjs';
import {
  User,
  Pet,
  Adoption,
  Rescue,
  Donation,
  Expense,
  PaymentMethod,
  Setting,
  Message,
  Notification,
  Visit,
  ActivityLog,
} from './models.js';

export async function seedDatabaseIfEmpty() {
  const userCount = await User.countDocuments();
  if (userCount > 0) {
    console.log(`[MongoDB] Existing data detected (${userCount} users). Skipping initial seed.`);
    return;
  }

  console.log('[MongoDB] Empty database detected — seeding initial Paws Shelter data...');

  const [adminPass, volPass, userPass] = await Promise.all([
    bcrypt.hash('admin123', 10),
    bcrypt.hash('volunteer123', 10),
    bcrypt.hash('user123', 10),
  ]);

  const [admin, sarah, rafiq, nadia, alex] = await User.insertMany([
    {
      name: 'System Admin',
      email: 'admin@paws.com',
      password: adminPass,
      role: 'admin',
      age: 29,
      gender: 'Male',
    },
    {
      name: 'Sarah Rahman',
      email: 'volunteer@paws.com',
      password: volPass,
      role: 'volunteer',
      age: 24,
      gender: 'Female',
    },
    {
      name: 'Rafiq Ahmed',
      email: 'rafiq@paws.com',
      password: volPass,
      role: 'volunteer',
      age: 26,
      gender: 'Male',
    },
    {
      name: 'Nadia Karim',
      email: 'nadia@paws.com',
      password: volPass,
      role: 'volunteer',
      age: 22,
      gender: 'Female',
    },
    {
      name: 'Alex Morgan',
      email: 'user@paws.com',
      password: userPass,
      role: 'user',
      age: 27,
      gender: 'Not Specified',
    },
  ]);

  const pets = await Pet.insertMany([
    {
      name: 'Buddy',
      type: 'Dog',
      age: '2 years',
      gender: 'Male',
      size: 'Large',
      neutered: true,
      good_with_kids: true,
      good_with_pets: true,
      image: '/images/dog_golden.png',
      gallery: ['/images/dog_golden.png', '/images/dog_1.webp'],
      health_status: 'green',
      status: 'available',
      description: 'Friendly Golden Retriever who loves fetch, belly rubs, and playing with kids.',
      history: 'Rescued from a busy neighborhood street and nursed back to full health.',
      vaccine_status: 'Fully Vaccinated',
      food_habit: 'Dry kibble twice a day with occasional chicken treats.',
      added_by: admin._id,
    },
    {
      name: 'Luna',
      type: 'Dog',
      age: '1.5 years',
      gender: 'Female',
      size: 'Large',
      neutered: true,
      good_with_kids: true,
      good_with_pets: false,
      image: '/images/dog_husky.png',
      gallery: ['/images/dog_husky.png', '/images/dog_1.webp'],
      health_status: 'green',
      status: 'available',
      description: 'Energetic Siberian Husky with bright blue eyes. Loves morning runs and outdoor adventures.',
      history: 'Surrendered by previous owner due to relocation.',
      vaccine_status: 'Fully Vaccinated',
      food_habit: 'High-protein grain-free diet.',
      added_by: admin._id,
    },
    {
      name: 'Charlie',
      type: 'Cat',
      age: '1 year',
      gender: 'Male',
      size: 'Small',
      neutered: true,
      good_with_kids: true,
      good_with_pets: true,
      image: '/images/cat_1.webp',
      gallery: ['/images/cat_1.webp'],
      health_status: 'green',
      status: 'available',
      description: 'Playful and affectionate tabby cat who adores sunny windowsills and feather toys.',
      history: 'Found as a curious kitten near a local park.',
      vaccine_status: 'Fully Vaccinated',
      food_habit: 'Fish-based wet food and crunchy kibble.',
      added_by: sarah._id,
    },
    {
      name: 'Daisy',
      type: 'Rabbit',
      age: '8 months',
      gender: 'Female',
      size: 'Small',
      neutered: false,
      good_with_kids: true,
      good_with_pets: true,
      image: '/images/rabbit_1.webp',
      gallery: ['/images/rabbit_1.webp'],
      health_status: 'green',
      status: 'available',
      description: 'Gentle, fluffy white rabbit who enjoys calm environments and gentle brushing.',
      history: 'Brought to the shelter when her former family could no longer care for her.',
      vaccine_status: 'Partially Vaccinated',
      food_habit: 'Fresh timothy hay, leafy greens, and carrots.',
      added_by: sarah._id,
    },
    {
      name: 'Bella',
      type: 'Dog',
      age: '10 months',
      gender: 'Female',
      size: 'Medium',
      neutered: true,
      good_with_kids: true,
      good_with_pets: true,
      image: '/images/dog_1.webp',
      gallery: ['/images/dog_1.webp', '/images/dog_golden.png'],
      health_status: 'yellow',
      status: 'available',
      description: 'Sweet puppy recovering well from a minor paw sprain. Very gentle and eager to bond.',
      history: 'Rescued by shelter volunteers during a rainy night.',
      vaccine_status: 'Partially Vaccinated',
      food_habit: 'Puppy chow softened with warm broth.',
      added_by: rafiq._id,
    },
    {
      name: 'Sky',
      type: 'Bird',
      age: '1 year',
      gender: 'Male',
      size: 'Small',
      neutered: false,
      good_with_kids: true,
      good_with_pets: false,
      image: '/images/budgie.jpeg',
      gallery: ['/images/budgie.jpeg'],
      health_status: 'green',
      status: 'available',
      description: 'Cheerful blue budgie who sings every morning and loves mirror perches.',
      history: 'Rehomed by an elderly owner.',
      vaccine_status: 'Fully Vaccinated',
      food_habit: 'Millet sprays, seeds, and finely chopped spinach.',
      added_by: rafiq._id,
    },
    {
      name: 'Shadow',
      type: 'Cat',
      age: '5 years',
      gender: 'Male',
      size: 'Medium',
      neutered: true,
      good_with_kids: false,
      good_with_pets: false,
      image: '/images/cat_1.webp',
      gallery: ['/images/cat_1.webp'],
      health_status: 'red',
      status: 'available',
      description: 'Senior cat needing a quiet home and regular vet checkups. Deeply loving once comfortable.',
      history: 'Rescued with dehydration and currently receiving loving rehabilitation.',
      vaccine_status: 'Fully Vaccinated',
      food_habit: 'Soft prescription wet food.',
      added_by: admin._id,
    },
    {
      name: 'Oliver',
      type: 'Dog',
      age: '3 years',
      gender: 'Male',
      size: 'Large',
      neutered: true,
      good_with_kids: true,
      good_with_pets: true,
      image: '/images/dog_golden.png',
      gallery: ['/images/dog_golden.png'],
      health_status: 'green',
      status: 'adopted',
      description: 'Joyful Golden Retriever who found his forever home with a loving family in Dhaka.',
      history: 'Rescued in October and adopted after full vaccination.',
      vaccine_status: 'Fully Vaccinated',
      food_habit: 'Balanced adult kibble.',
      added_by: admin._id,
    },
  ]);

  await Adoption.create({
    user_id: alex._id,
    pet_id: pets[0]._id,
    experience: 'Grew up with two Golden Retrievers for 10 years.',
    other_pets: 'No other pets currently at home.',
    financial_status: 'Stable full-time income with dedicated monthly pet care budget.',
    adoption_status: 'pending',
  });

  await Rescue.create({
    user_id: alex._id,
    reporter_name: alex.name,
    reporter_address: 'Sector 7, Uttara, Dhaka',
    name: 'Patches',
    type: 'Dog',
    image: '/images/dog_1.webp',
    location: 'Near Ashulia Lake Bridge',
    description: 'Limping stray puppy hiding under a tea stall, friendly when offered biscuits.',
    condition_desc: 'Mild dehydration and minor paw scratch',
    status: 'reported',
  });

  await Donation.insertMany([
    { user_id: alex._id, donor_name: alex.name, amount: 120, payment_method: 'PayPal' },
    { user_id: sarah._id, donor_name: sarah.name, amount: 75, payment_method: 'Credit Card' },
    { user_id: admin._id, donor_name: admin.name, amount: 350, payment_method: 'bKash' },
  ]);

  await Expense.insertMany([
    {
      description: 'Vaccination batch for 8 new shelter pets',
      amount: 140,
      status: 'approved',
      requested_by: admin._id,
    },
    {
      description: 'Emergency vet visit & bandages for Bella',
      amount: 65,
      status: 'pending',
      requested_by: sarah._id,
    },
  ]);

  await PaymentMethod.create({
    user_id: alex._id,
    type: 'card',
    provider: 'Visa',
    display_info: '•••• •••• •••• 4242',
  });

  await Setting.create({
    key: 'main',
    contact_email: 'petshelter@gmail.com',
    contact_phone: '+880 1302 910017',
    shelter_location: 'Ashulia, Savar, Dhaka',
    about_text:
      'Paws Shelter was founded with a simple yet powerful mission: to rescue, rehabilitate, and rehome abandoned and injured animals with compassion and transparency.\n\nEvery pet in our sanctuary receives veterinary care, nutritious meals, behavioral socialization, and unconditional love while waiting for their forever family. Through our community of adopters, volunteers, and donors, we have given hundreds of animals a joyful second chance at life.',
    founder_name: 'K.M. Fathum Mubin Sachcha',
  });

  await Message.create({
    sender_id: admin._id,
    receiver_id: alex._id,
    message: 'Welcome to Paws Shelter! Feel free to message us anytime about our adoptable pets.',
    is_read: false,
  });

  await Notification.create({
    user_id: alex._id,
    title: 'Welcome to Paws Shelter! 🐾',
    message: 'Your adoption application for Buddy is being reviewed by our team.',
    type: 'adoption',
    link: '/dashboard',
    is_read: false,
  });

  await Visit.create({
    user_id: alex._id,
    pet_id: pets[0]._id,
    visit_date: '2026-12-10',
    visit_time: '11:00 AM',
    notes: 'Would love to meet Buddy and see how he interacts.',
    status: 'approved',
  });

  await ActivityLog.insertMany([
    { user_id: admin._id, action: 'system_init', details: 'MongoDB database initialized and seeded' },
    { user_id: alex._id, action: 'donation', details: 'Donated $120 via PayPal' },
    { user_id: alex._id, action: 'adoption_submit', details: 'Submitted adoption application for Buddy' },
    { user_id: sarah._id, action: 'expense_request', details: 'Requested $65 for Emergency vet visit & bandages for Bella' },
    { user_id: nadia._id, action: 'volunteer_join', details: 'Joined Paws Shelter volunteer team' },
  ]);

  console.log('[MongoDB] Initial Paws Shelter seed complete.');
}
