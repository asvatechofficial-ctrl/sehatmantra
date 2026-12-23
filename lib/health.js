// Pure calculator functions (adults 18+). Tested in tests/health.test.mjs
export const GREEN = '#3f9b2f', BLUE = '#2f7fc1', YELLOW = '#FFB300', ORANGE = '#F58220', RED = '#d23b2f';

export const bmi = (w, h) => w / (h / 100) ** 2;
// Cut-offs commonly used for Asian Indian adults.
export const BMI_BANDS = [
  { to: 18.5, label: 'Underweight', color: BLUE },
  { to: 23, label: 'Healthy', color: GREEN },
  { to: 25, label: 'Overweight', color: YELLOW },
  { to: 30, label: 'Obese', color: ORANGE },
  { to: 40, label: 'Very high', color: RED },
];
export const band = (bands, v) => bands.find((b) => v < b.to) || bands[bands.length - 1];

// Mifflin-St Jeor
export const bmr = (w, h, age, gender) => 10 * w + 6.25 * h - 5 * age + (gender === 'male' ? 5 : -161);
export const ACTIVITY = [
  [1.2, 'Mostly sitting'], [1.375, 'Light: 1–3 days a week'], [1.55, 'Moderate: 3–5 days'], [1.725, 'Very active: 6–7 days'],
];
export const tdee = (w, h, age, gender, factor) => bmr(w, h, age, gender) * factor;
export const healthyRange = (h) => [18.5 * (h / 100) ** 2, 22.9 * (h / 100) ** 2];
export const water = (w, minutes = 0) => (w * 35 + (minutes / 30) * 350) / 1000;

// US Navy tape method when waist + neck (+ hip for women) are given, otherwise BMI-based (Deurenberg).
export function bodyFat({ weight, height, age, gender, waist, neck, hip }) {
  const male = gender === 'male';
  const girth = male ? waist - neck : waist + hip - neck;
  if (waist > 0 && neck > 0 && (male || hip > 0) && girth > 0) {
    const L = Math.log10;
    const v = male
      ? 495 / (1.0324 - 0.19077 * L(girth) + 0.15456 * L(height)) - 450
      : 495 / (1.29579 - 0.35004 * L(girth) + 0.221 * L(height)) - 450;
    return { value: v, method: 'Tape method (US Navy)' };
  }
  return { value: 1.2 * bmi(weight, height) + 0.23 * age - (male ? 10.8 : 0) - 5.4, method: 'Estimate from BMI' };
}
export const fatBands = (gender) => (gender === 'male'
  ? [[6, 'Very low', BLUE], [18, 'Healthy', GREEN], [25, 'Average', YELLOW], [30, 'High', ORANGE], [45, 'Very high', RED]]
  : [[14, 'Very low', BLUE], [25, 'Healthy', GREEN], [32, 'Average', YELLOW], [38, 'High', ORANGE], [50, 'Very high', RED]]
).map(([to, label, color]) => ({ to, label, color }));
