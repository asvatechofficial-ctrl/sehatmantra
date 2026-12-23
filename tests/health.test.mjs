import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as H from '../lib/health.js';

test('BMI and Indian cut-offs', () => {
  assert.equal(H.bmi(70, 165).toFixed(1), '25.7');
  assert.equal(H.band(H.BMI_BANDS, 22.9).label, 'Healthy');
  assert.equal(H.band(H.BMI_BANDS, 23).label, 'Overweight');
  assert.equal(H.band(H.BMI_BANDS, 25).label, 'Obese');
  assert.equal(H.band(H.BMI_BANDS, 55).label, 'Very high');
});
test('BMR, TDEE (Mifflin-St Jeor)', () => {
  assert.equal(H.bmr(70, 175, 30, 'male'), 1648.75);
  assert.equal(H.bmr(60, 160, 40, 'female'), 1239);
  assert.equal(H.tdee(60, 160, 40, 'female', 1.2), 1239 * 1.2);
});
test('water and healthy range', () => {
  assert.equal(H.water(70, 30), 2.8);
  assert.deepEqual(H.healthyRange(170).map(Math.round), [53, 66]);
});
test('body fat both methods', () => {
  const navy = H.bodyFat({ height: 175, weight: 75, age: 35, gender: 'male', waist: 85, neck: 38 });
  assert.ok(navy.value > 15 && navy.value < 20, String(navy.value));
  const est = H.bodyFat({ height: 165, weight: 70, age: 40, gender: 'female' });
  assert.equal(est.value.toFixed(1), '34.7');
});
