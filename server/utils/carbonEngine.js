// Carbon calculation constants and coefficients (in kg CO2 equivalents)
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
    recycled: -0.1,    // offset (credit) per kg
    compost: -0.2      // offset (credit) per kg
  }
};

/**
 * Calculates carbon emissions (in kg CO2) for a given category, type, and value
 * @param {string} category 
 * @param {string} type 
 * @param {number} value 
 * @returns {number} emissions in kg CO2
 */
export function calculateEmissions(category, type, value) {
  const val = parseFloat(value);
  if (isNaN(val) || val < 0) return 0;

  switch (category) {
    case 'transportation':
      const transFactor = EMISSION_FACTORS.transportation[type];
      return transFactor !== undefined ? val * transFactor : 0;

    case 'energy':
      const energyFactor = EMISSION_FACTORS.energy[type];
      return energyFactor !== undefined ? val * energyFactor : 0;

    case 'water':
      return val * EMISSION_FACTORS.water.consumption;

    case 'food':
      const foodFactor = EMISSION_FACTORS.food[type];
      return foodFactor !== undefined ? val * foodFactor : 0;

    case 'waste':
      const wasteFactor = EMISSION_FACTORS.waste[type];
      return wasteFactor !== undefined ? val * wasteFactor : 0;

    default:
      return 0;
  }
}

/**
 * Aggregates a list of activities and calculates sub-totals and grand total
 * @param {Array} activities 
 * @returns {Object} breakdown and total
 */
export function aggregateActivities(activities = []) {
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

  // Calculate gross positive emissions and offset credits
  const total = Object.values(breakdown).reduce((sum, val) => sum + val, 0);

  return {
    breakdown,
    total: Math.max(0, parseFloat(total.toFixed(2)))
  };
}

/**
 * Generates an Eco score (sustainability score between 0 and 100) based on average monthly emissions.
 * Higher is better (less carbon footprint relative to standard averages).
 * Standard average monthly footprint per person is approx 1300 kg CO2.
 * Target is < 400 kg CO2.
 * @param {number} totalCo2 monthly total emissions in kg CO2
 * @returns {number} score 0 to 100
 */
export function calculateSustainabilityScore(totalCo2) {
  const monthlyAverageThreshold = 1000; // Average
  const targetThreshold = 300; // Eco Champion target
  
  if (totalCo2 <= targetThreshold) return 100;
  if (totalCo2 >= monthlyAverageThreshold) return Math.max(10, Math.round(100 - (totalCo2 / 15)));
  
  // Linear scale between 300 and 1000
  const range = monthlyAverageThreshold - targetThreshold;
  const fraction = (totalCo2 - targetThreshold) / range;
  return Math.round(100 - (fraction * 60)); // Score between 40 and 100
}
