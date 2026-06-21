import { calculateEmissions, compileCarbonStats, calculateSustainabilityScore, EMISSION_FACTORS } from '../../client/src/utils/calculations.js';

describe('Client Calculations Tests', () => {
  describe('EMISSION_FACTORS Constants', () => {
    test('should have all required categories and factors defined', () => {
      expect(EMISSION_FACTORS).toHaveProperty('transportation');
      expect(EMISSION_FACTORS).toHaveProperty('energy');
      expect(EMISSION_FACTORS).toHaveProperty('water');
      expect(EMISSION_FACTORS).toHaveProperty('food');
      expect(EMISSION_FACTORS).toHaveProperty('waste');

      expect(EMISSION_FACTORS.transportation.car).toBe(0.18);
      expect(EMISSION_FACTORS.energy.electricity).toBe(0.38);
      expect(EMISSION_FACTORS.water.consumption).toBe(0.0003);
      expect(EMISSION_FACTORS.food.nonVegMeal).toBe(2.5);
      expect(EMISSION_FACTORS.waste.nonRecycled).toBe(0.5);
    });
  });

  describe('calculateEmissions function', () => {
    test('should calculate transportation emissions correctly', () => {
      expect(calculateEmissions('transportation', 'car', 10)).toBeCloseTo(1.8);
      expect(calculateEmissions('transportation', 'bus', 20)).toBeCloseTo(1.0);
      expect(calculateEmissions('transportation', 'train', 50)).toBeCloseTo(1.5);
      expect(calculateEmissions('transportation', 'bike', 100)).toBe(0);
    });

    test('should calculate energy emissions correctly', () => {
      expect(calculateEmissions('energy', 'electricity', 100)).toBeCloseTo(38);
      expect(calculateEmissions('energy', 'gas', 10)).toBeCloseTo(20);
      expect(calculateEmissions('energy', 'solar', 500)).toBe(0);
    });

    test('should calculate water emissions correctly', () => {
      expect(calculateEmissions('water', 'consumption', 1000)).toBeCloseTo(0.3);
    });

    test('should calculate food emissions correctly', () => {
      expect(calculateEmissions('food', 'nonVegMeal', 4)).toBeCloseTo(10);
      expect(calculateEmissions('food', 'vegMeal', 10)).toBeCloseTo(7);
      expect(calculateEmissions('food', 'dairyServing', 5)).toBeCloseTo(6);
    });

    test('should calculate waste emissions/offsets correctly', () => {
      expect(calculateEmissions('waste', 'nonRecycled', 10)).toBeCloseTo(5);
      expect(calculateEmissions('waste', 'recycled', 20)).toBeCloseTo(-2);
      expect(calculateEmissions('waste', 'compost', 15)).toBeCloseTo(-3);
    });

    test('should handle invalid input types and numbers gracefully', () => {
      expect(calculateEmissions('transportation', 'invalid_type', 10)).toBe(0);
      expect(calculateEmissions('invalid_category', 'car', 10)).toBe(0);
      expect(calculateEmissions('transportation', 'car', -10)).toBe(0);
      expect(calculateEmissions('transportation', 'car', 'abc')).toBe(0);
    });
  });

  describe('calculateSustainabilityScore function', () => {
    test('should return 100 for footprints below targetThreshold', () => {
      expect(calculateSustainabilityScore(200)).toBe(100);
      expect(calculateSustainabilityScore(300)).toBe(100);
    });

    test('should calculate linear score for footprints between 300 and 1000', () => {
      // Midpoint: 650 -> 100 - (0.5 * 60) = 70
      expect(calculateSustainabilityScore(650)).toBe(70);
      // Close to baseline: 900 -> range is 700. fraction = 600/700 = 0.857. score is 100 - (0.857 * 60) = 49
      expect(calculateSustainabilityScore(900)).toBe(49);
    });

    test('should return lower scores for high footprints above baseline average threshold', () => {
      expect(calculateSustainabilityScore(1200)).toBe(20);
      expect(calculateSustainabilityScore(1500)).toBe(10); // min score is 10
      expect(calculateSustainabilityScore(5000)).toBe(10);
    });
  });

  describe('compileCarbonStats function', () => {
    test('should compile correct totals and stats for list of activities', () => {
      const activities = [
        { category: 'transportation', co2Emitted: 18.0 },
        { category: 'energy', co2Emitted: 76.0 },
        { category: 'water', co2Emitted: 0.3 },
        { category: 'food', co2Emitted: 10.5 },
        { category: 'waste', co2Emitted: -2.0 },
        { category: 'invalid_category', co2Emitted: 50.0 }
      ];

      const stats = compileCarbonStats(activities);

      expect(stats.breakdown.transportation).toBe(18.0);
      expect(stats.breakdown.energy).toBe(76.0);
      expect(stats.breakdown.water).toBe(0.3);
      expect(stats.breakdown.food).toBe(10.5);
      expect(stats.breakdown.waste).toBe(-2.0);

      const expectedMonthlyTotal = 18.0 + 76.0 + 0.3 + 10.5 - 2.0; // 102.8
      expect(stats.monthlyTotal).toBeCloseTo(expectedMonthlyTotal);
      expect(stats.weeklyTotal).toBeCloseTo(expectedMonthlyTotal / 4.33);
      expect(stats.annualEstimate).toBeCloseTo(expectedMonthlyTotal * 12);
      expect(stats.sustainabilityScore).toBe(100); // 102.8 <= 300
    });

    test('should handle empty activities list', () => {
      const stats = compileCarbonStats([]);
      expect(stats.monthlyTotal).toBe(0);
      expect(stats.weeklyTotal).toBe(0);
      expect(stats.annualEstimate).toBe(0);
      expect(stats.sustainabilityScore).toBe(100);
      expect(stats.breakdown.transportation).toBe(0);
    });
  });
});
