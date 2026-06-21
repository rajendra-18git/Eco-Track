import { calculateEmissions, aggregateActivities, calculateSustainabilityScore } from '../utils/carbonEngine.js';

describe('Carbon Engine Calculations', () => {
  
  test('should calculate correct emissions for transportation', () => {
    // Car: 0.18 kg CO2/km * 100 km = 18 kg CO2
    expect(calculateEmissions('transportation', 'car', 100)).toBeCloseTo(18);
    // Bus: 0.05 kg CO2/km * 50 km = 2.5 kg CO2
    expect(calculateEmissions('transportation', 'bus', 50)).toBeCloseTo(2.5);
    // Flight: 0.15 kg CO2/km * 1000 km = 150 kg CO2
    expect(calculateEmissions('transportation', 'flight', 1000)).toBeCloseTo(150);
    // Bike: 0 kg CO2
    expect(calculateEmissions('transportation', 'bike', 20)).toBe(0);
  });

  test('should calculate correct emissions for home energy', () => {
    // Electricity: 0.38 kg CO2/kWh * 200 kWh = 76 kg CO2
    expect(calculateEmissions('energy', 'electricity', 200)).toBeCloseTo(76);
    // Gas: 2.0 kg CO2/m3 * 30 m3 = 60 kg CO2
    expect(calculateEmissions('energy', 'gas', 30)).toBeCloseTo(60);
    // Solar: 0 kg CO2
    expect(calculateEmissions('energy', 'solar', 150)).toBe(0);
  });

  test('should calculate correct emissions for water', () => {
    // Water: 0.0003 kg CO2/liter * 1000 liters = 0.3 kg CO2
    expect(calculateEmissions('water', 'consumption', 1000)).toBeCloseTo(0.3);
  });

  test('should calculate correct emissions for food choices', () => {
    // Non-vegetarian meal: 2.5 kg CO2/meal * 10 meals = 25 kg CO2
    expect(calculateEmissions('food', 'nonVegMeal', 10)).toBeCloseTo(25);
    // Vegetarian meal: 0.7 kg CO2/meal * 15 meals = 10.5 kg CO2
    expect(calculateEmissions('food', 'vegMeal', 15)).toBeCloseTo(10.5);
    // Dairy serving: 1.2 kg CO2/serving * 5 servings = 6 kg CO2
    expect(calculateEmissions('food', 'dairyServing', 5)).toBeCloseTo(6);
  });

  test('should calculate offsets/emissions for waste recycling & composting', () => {
    // Non-recycled: 0.5 kg CO2/kg * 10 kg = 5 kg CO2
    expect(calculateEmissions('waste', 'nonRecycled', 10)).toBeCloseTo(5);
    // Recycled: -0.1 kg CO2/kg * 20 kg = -2 kg CO2
    expect(calculateEmissions('waste', 'recycled', 20)).toBeCloseTo(-2);
    // Compost: -0.2 kg CO2/kg * 15 kg = -3 kg CO2
    expect(calculateEmissions('waste', 'compost', 15)).toBeCloseTo(-3);
  });

  test('should return 0 emissions for negative input values or invalid types', () => {
    expect(calculateEmissions('transportation', 'car', -100)).toBe(0);
    expect(calculateEmissions('transportation', 'rocketship', 10)).toBe(0);
    expect(calculateEmissions('unknownCategory', 'someType', 100)).toBe(0);
  });

});

describe('Carbon Engine Aggregations', () => {
  
  test('should correctly aggregate activities list and compute grand total', () => {
    const mockActivities = [
      { category: 'transportation', co2Emitted: 18.0 },
      { category: 'energy', co2Emitted: 76.0 },
      { category: 'food', co2Emitted: 10.5 },
      { category: 'waste', co2Emitted: -2.0 }, // recycling credit
    ];

    const aggregated = aggregateActivities(mockActivities);
    expect(aggregated.breakdown.transportation).toBe(18.0);
    expect(aggregated.breakdown.energy).toBe(76.0);
    expect(aggregated.breakdown.food).toBe(10.5);
    expect(aggregated.breakdown.waste).toBe(-2.0);
    expect(aggregated.total).toBe(102.5); // 18 + 76 + 10.5 - 2 = 102.5
  });

  test('should return 0 emissions for empty list or credits exceeding positive footprint', () => {
    const mockCreditsOnly = [
      { category: 'waste', co2Emitted: -15.0 }
    ];
    const aggregated = aggregateActivities(mockCreditsOnly);
    expect(aggregated.total).toBe(0); // emissions cannot fall below 0
  });

});

describe('Sustainability Score Calculations', () => {
  
  test('should return 100 score for low footprint', () => {
    expect(calculateSustainabilityScore(150)).toBe(100);
    expect(calculateSustainabilityScore(300)).toBe(100);
  });

  test('should calculate correct intermediate score values', () => {
    // Range is linear fraction mapping between 300 and 1000.
    // 650 is exactly the midpoint. Score should be 100 - (0.5 * 60) = 70.
    expect(calculateSustainabilityScore(650)).toBe(70);
  });

  test('should return low score for footprint exceeding baseline average threshold', () => {
    // Above 1000, drops slowly. e.g. 1500 / 15 = 100. 100-100 = 0. We enforce min 10.
    expect(calculateSustainabilityScore(1500)).toBe(10);
  });

});
