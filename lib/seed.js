// Demo data. Every record here is replaceable from the Admin Panel.
// In production these collections map to the tables in supabase/schema.sql.
export const day = (n = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const seed = () => ({
  content: {
    heroTitle: 'Har Din Behtar, Har Din Sehatmand!',
    heroText: 'Personal diet plans, live yoga and fitness classes, and a health advisor who follows up with you. सही खान-पान, नियमित व्यायाम, बेहतर जीवन।',
    heroButton: 'Start Free Trial',
    heroImage: '',
    heroVideo: '',
    introVideo: '',
    about: 'Sehat Mantra is a coaching service for fitness, nutrition and wellness. We start with a body analysis, set a realistic goal, and stay with you through daily diet guidance and live classes.',
    address: 'Maharashtra, India',
    email: '',
    phone1: '9372305128',
    phone2: '7499304795',
    whatsapp: '919372305128',
    instagram: '',
    facebook: '',
    youtube: '',
    instagramPosts: '',
  },
  programs: [
    ['Weight Loss', '⚖️', 90, 3999, 'Steady fat loss with home-style Indian meals.'],
    ['Weight Gain', '💪', 90, 3999, 'Build healthy weight and strength.'],
    ['Diabetes Care', '🩸', 90, 4499, 'Food and activity habits alongside your doctor’s treatment.'],
    ['PCOS Wellness', '🌸', 90, 4499, 'Lifestyle support for women with PCOS.'],
    ['Yoga', '🧘', 30, 999, 'Morning live yoga and breathing practice.'],
    ['Strength', '🏋️', 60, 2499, 'Beginner-friendly strength training.'],
    ['Kids Nutrition', '🍎', 60, 1999, 'Balanced food habits for growing children, with parents.'],
  ].map(([name, icon, days, price, text], i) => ({ id: 'pg' + i, name, icon, days, price, text, image: '' })),
  trainers: [
    { id: 't1', name: 'श्री. देवेंद्र कोरे', role: 'Health Advisor', phone: '9372305128', photo: '' },
    { id: 't2', name: 'सौ. शोभा कोरे', role: 'Health Advisor', phone: '7499304795', photo: '' },
  ],
  testimonials: [
    { id: 'r1', name: 'Sample member A', text: 'Sample testimonial. Replace with a real member’s words, with their permission.' },
    { id: 'r2', name: 'Sample member B', text: 'Sample testimonial. Replace with a real member’s words, with their permission.' },
  ],
  blogs: [
    { id: 'b1', title: '5 easy changes to your breakfast', date: day(-6), text: 'Add a protein such as sprouts, curd, paneer or eggs. Keep fruit whole instead of juice. Reduce sugar in tea step by step. Cook with measured oil. Eat at a regular time.' },
    { id: 'b2', title: 'Walking after 40: how to begin', date: day(-14), text: 'Start with 10 minutes at a comfortable pace and add a few minutes each week. Wear supportive shoes. If you have chest pain, breathlessness or dizziness, stop and see a doctor.' },
  ],
  faqs: [
    { id: 'f1', q: 'Do I need gym equipment?', a: 'No. Most classes can be done at home.' },
    { id: 'f2', q: 'How do I join a live class?', a: 'Log in and tap “Join Class”. Install Zoom or Google Meet on your phone first.' },
    { id: 'f3', q: 'I take medicines. Can I join?', a: 'Yes, but tell your advisor and check with your doctor before changing diet or exercise. Do not stop medicines on your own.' },
  ],
  plans: [
    { id: 'p1', name: 'Monthly', price: 999, duration: 'Monthly', features: 'Live classes\nDiet chart\nProgress tracker' },
    { id: 'p2', name: 'Quarterly', price: 2699, duration: 'Quarterly', features: 'Everything in Monthly\nFortnightly advisor call\nClass recordings' },
    { id: 'p3', name: 'Yearly', price: 8999, duration: 'Yearly', features: 'Everything in Quarterly\nMonthly body analysis\nPriority support' },
  ],
  coupons: [{ id: 'c1', code: 'SEHAT10', percent: 10, active: 'Yes' }],
  team: ['Devendra', 'Shobha'],
  users: [
    { id: 'u1', name: 'Demo Member', mobile: '9000000001', email: 'member@example.com', role: 'Paid Subscriber', status: 'Approved', age: 42, gender: 'female', height: 158, weight: 72, goal: 'Weight Loss', medical: 'None', allergies: 'None', trainer: 't2', diet: 'd1', workout: 'w1', plan: 'p2', expiry: day(3), checkin: day(0), missed: 2 },
    { id: 'u2', name: 'Demo Free User', mobile: '9000000002', email: 'free@example.com', role: 'Free User', status: 'Pending', age: 35, gender: 'male', height: 172, weight: 84, goal: 'Strength', medical: '', allergies: '', trainer: '', diet: '', workout: '', plan: '', expiry: '', checkin: day(4), missed: 0 },
    { id: 'u3', name: 'Demo Trainer', mobile: '9000000003', email: 'trainer@example.com', role: 'Trainer', status: 'Approved', trainerId: 't2' },
  ],
  leads: [
    { id: 'l1', name: 'Demo Lead 1', mobile: '9000000011', whatsapp: '9000000011', goal: 'Weight Loss', source: 'BMI tool', status: 'New Lead', followUp: day(0), note: 'Asked for diet plan', assignee: '', created: day(0) },
    { id: 'l2', name: 'Demo Lead 2', mobile: '9000000012', whatsapp: '9000000012', goal: 'Diabetes Care', source: 'Join Now', status: 'Contacted', followUp: day(-1), note: 'Call in the evening', assignee: 'Devendra', created: day(-2) },
    { id: 'l3', name: 'Demo Lead 3', mobile: '9000000013', whatsapp: '9000000013', goal: 'Yoga', source: 'Free Trial', status: 'Demo Booked', followUp: day(2), note: '', assignee: 'Shobha', created: day(-4) },
  ],
  classes: [
    { id: 'k1', title: 'Morning Yoga', date: day(0), time: '06:30', link: '', trainer: 't2', batch: 'Morning', recording: '', attended: 12, enrolled: 15 },
    { id: 'k2', title: 'Fat Loss Workout', date: day(1), time: '19:00', link: '', trainer: 't1', batch: 'Evening', recording: '', attended: 0, enrolled: 18 },
    { id: 'k3', title: 'Nutrition Talk', date: day(3), time: '18:00', link: '', trainer: 't1', batch: 'All', recording: '', attended: 0, enrolled: 30 },
  ],
  diets: [
    { id: 'd1', name: 'Balanced Veg', type: 'Veg', early: 'Warm water, 4 soaked almonds', breakfast: 'Vegetable poha with sprouts, 1 cup curd', lunch: '2 jowar roti, dal, sabzi, salad', snack: 'Fruit, roasted chana', dinner: 'Vegetable khichdi, buttermilk' },
    { id: 'd2', name: 'Balanced Non-Veg', type: 'Non-Veg', early: 'Warm water, 4 soaked almonds', breakfast: '2 boiled eggs, 1 multigrain toast', lunch: '2 roti, chicken curry (less oil), salad', snack: 'Fruit, buttermilk', dinner: 'Grilled fish, sautéed vegetables, small bowl rice' },
  ],
  workouts: [
    { id: 'w1', name: 'Beginner Home Routine', video: '', steps: 'March in place – 5 min\nChair squats – 2 × 10\nWall push-ups – 2 × 10\nGlute bridge – 2 × 10\nStretching – 5 min' },
  ],
  payments: [
    { id: 'DEMO-1001', user: 'u1', plan: 'Quarterly', amount: 2699, date: day(-87), method: 'UPI' },
  ],
  measurements: [[-42, 76, 94, 106, 101, 31], [-35, 75.2, 93, 105, 101, 31], [-28, 74.5, 92, 104, 100, 30.5], [-21, 73.9, 91, 104, 100, 30], [-14, 73, 90, 103, 99, 30], [-7, 72.6, 89, 102, 99, 29.5], [0, 72, 88, 101, 98, 29]]
    .map(([n, weight, waist, hip, chest, arms], i) => ({ id: 'm' + i, user: 'u1', date: day(n), weight, waist, hip, chest, arms })),
  photos: {},
  checks: {},
  analyses: [],
  // Defaults copied from the printed "Body Analysis Report" form. Editable in Admin.
  ranges: [
    { id: 'fat', name: 'Body Fat %', local: 'पूर्ण शरीरातील चरबी', normalM: '17', normalF: '24', highM: '20', highF: '30', riskM: '25', riskF: '35' },
    { id: 'visceral', name: 'Visceral Fat', local: 'पोटातील अवयवाभोवतालची चरबी', normalM: '5', normalF: '7', highM: '14', highF: '16', riskM: '15', riskF: '17' },
    { id: 'rm', name: 'Resting Metabolism', local: 'उष्मांक', normalM: '1800-2000', normalF: '1600-1800', highM: '', highF: '', riskM: '', riskF: '' },
    { id: 'bmi', name: 'BMI', local: 'बॉडी मास इंडेक्स', normalM: '23', normalF: '22', highM: '28', highF: '27', riskM: '30', riskF: '29' },
    { id: 'bodyAge', name: 'Body Age', local: 'शरीरातील पेशींचे वय', normalM: '', normalF: '', highM: '', highF: '', riskM: '', riskF: '' },
    { id: 'subcut', name: 'Subcutaneous Fat %', local: 'त्वचेखालील चरबी', normalM: '15', normalF: '22', highM: '', highF: '', riskM: '', riskF: '' },
    { id: 'muscle', name: 'Skeletal Muscle %', local: 'स्नायूंचे प्रमाण', normalM: '37', normalF: '33', highM: '', highF: '', riskM: '', riskF: '' },
  ],
  tools: { bmi: true, bmr: true, tdee: true, ideal: true, water: true, fat: true },
  templates: [
    ['welcome', 'Welcome on signup', 'Namaste {name}! Sehat Mantra mein aapka swagat hai 🌿'],
    ['schedule', 'Class schedule', 'Hi {name}, {class} is scheduled on {date} at {time}. Link: {link}'],
    ['rem60', 'Reminder 1 hour before', '{name}, your class {class} starts in 1 hour.'],
    ['rem10', 'Reminder 10 minutes before', '{name}, {class} starts in 10 minutes. Join: {link}'],
    ['missed', 'Missed class', '{name}, we missed you today. Recording: {link}'],
    ['recording', 'Recording link', '{name}, watch today’s {class} recording: {link}'],
    ['pay3', 'Expiry: 3 days before', '{name}, your plan expires on {date}. Renew to continue.'],
    ['pay1', 'Expiry: 1 day before', '{name}, your plan expires tomorrow.'],
    ['pay0', 'Expiry: same day', '{name}, your plan expires today. Renew now.'],
    ['lead24', 'Admin: lead not contacted in 24h', 'Follow-up pending: {name} ({mobile}), goal: {goal}'],
  ].map(([id, name, text]) => ({ id, name, text, waName: 'sm_' + id, on: true })),
  settings: {},
  notifications: [
    { id: 'n1', user: 'u1', text: 'Your Quarterly plan expires in 3 days.', date: day(0) },
    { id: 'n2', user: 'u1', text: 'Morning Yoga is at 6:30 AM today.', date: day(0) },
  ],
  ai: {
    chats: [{ id: 'a1', user: 'Demo Member', at: day(0) + ' 09:00', from: 'agent', text: 'What did you eat for breakfast?' }, { id: 'a2', user: 'Demo Member', at: day(0) + ' 09:04', from: 'user', text: 'Poha and curd' }],
    updates: [{ id: 'au1', user: 'Demo Member', date: day(0), diet: 'Poha, curd', workout: 'Yes', water: '1.5 L', sleep: '7 h', mood: 'Good' }],
  },
});
