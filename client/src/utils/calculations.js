// Client-side carbon emission factors (in kg CO2 equivalents)
export const EMISSION_FACTORS = {
  transportation: {
    car: 0.18,      // per km
    bus: 0.05,      // per km
    train: 0.03,    // per km
    metro: 0.025,   // per km
    flight: 0.15,   // per km
    bike: 0.0       // zero emissions
  },
  energy: {
    electricity: 0.38, // per kWh
    gas: 2.0,          // per m3
    solar: 0.0         // zero emissions
  },
  water: {
    consumption: 0.0003 // per liter
  },
  food: {
    nonVegMeal: 2.5,   // per meal
    vegMeal: 0.7,      // per meal
    dairyServing: 1.2  // per serving
  },
  waste: {
    nonRecycled: 0.5,  // per kg
    recycled: -0.1,    // offset per kg (credit)
    compost: -0.2      // offset per kg (credit)
  }
};

/**
 * Calculates emissions for a specific category, type and quantity
 * @returns {number} emissions in kg CO2
 */
export function calculateEmissions(category, type, value) {
  const val = parseFloat(value);
  if (isNaN(val) || val < 0) return 0;

  switch (category) {
    case 'transportation': {
      const transFactor = EMISSION_FACTORS.transportation[type];
      return transFactor !== undefined ? val * transFactor : 0;
    }

    case 'energy': {
      const energyFactor = EMISSION_FACTORS.energy[type];
      return energyFactor !== undefined ? val * energyFactor : 0;
    }

    case 'water':
      return val * EMISSION_FACTORS.water.consumption;

    case 'food': {
      const foodFactor = EMISSION_FACTORS.food[type];
      return foodFactor !== undefined ? val * foodFactor : 0;
    }

    case 'waste': {
      const wasteFactor = EMISSION_FACTORS.waste[type];
      return wasteFactor !== undefined ? val * wasteFactor : 0;
    }

    default:
      return 0;
  }
}

/**
 * Compiles aggregated statistics from activity lists
 */
export function compileCarbonStats(activities = []) {
  const breakdown = {
    transportation: 0,
    energy: 0,
    water: 0,
    food: 0,
    waste: 0
  };

  activities.forEach(act => {
    const category = act.category;
    if (breakdown[category] !== undefined) {
      const co2 = parseFloat(act.co2Emitted);
      if (!isNaN(co2)) {
        breakdown[category] += co2;
      }
    }
  });

  const total = Object.values(breakdown).reduce((sum, v) => sum + v, 0);
  const monthlyTotal = parseFloat(total.toFixed(2));
  
  // Weekly total is roughly monthly/4.33
  const weeklyTotal = parseFloat((monthlyTotal / 4.33).toFixed(2));
  // Annual estimate is monthly * 12
  const annualEstimate = parseFloat((monthlyTotal * 12).toFixed(2));
  
  // Calculate Sustainability Score (higher is better)
  const sustainabilityScore = calculateSustainabilityScore(monthlyTotal);

  return {
    breakdown,
    monthlyTotal,
    weeklyTotal,
    annualEstimate,
    sustainabilityScore
  };
}

/**
 * Sustainability Score mapping logic
 */
export function calculateSustainabilityScore(totalCo2) {
  const monthlyAverageThreshold = 1000; // standard baseline
  const targetThreshold = 300; // climate-safe goal
  
  if (totalCo2 <= targetThreshold) return 100;
  if (totalCo2 >= monthlyAverageThreshold) return Math.max(10, Math.round(100 - (totalCo2 / 15)));
  
  const range = monthlyAverageThreshold - targetThreshold;
  const fraction = (totalCo2 - targetThreshold) / range;
  return Math.round(100 - (fraction * 60)); // scores between 40 and 100
}
