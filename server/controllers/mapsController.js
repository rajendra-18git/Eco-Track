import dotenv from 'dotenv';
import { EMISSION_FACTORS } from '../utils/carbonEngine.js';

dotenv.config();

/**
 * Controller to fetch travel distance and estimate emissions for various modes of transit.
 * Acts as a proxy to the Google Maps API. If the Google Maps API key is missing or fails,
 * it returns a deterministic, realistic mock response based on the inputs.
 */
export async function getRouteSuggestions(req, res) {
  const { origin, destination } = req.body;

  if (!origin || !destination) {
    return res.status(400).json({ error: 'Origin and destination are required fields.' });
  }

  // Check if Google Maps API key is configured
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey || apiKey === 'YOUR_GOOGLE_MAPS_API_KEY') {
    return res.json(generateMockRouteData(origin, destination));
  }

  try {
    // We will query the Google Maps Distance Matrix API for 'driving', 'transit', and 'bicycling'
    const modes = ['driving', 'transit', 'bicycling', 'walking'];
    const fetchPromises = modes.map(async (mode) => {
      const url = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${encodeURIComponent(origin)}&destinations=${encodeURIComponent(destination)}&mode=${mode}&key=${apiKey}`;
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Google API responded with status ${response.status}`);
      }
      const data = await response.json();
      return { mode, data };
    });

    const results = await Promise.all(fetchPromises);
    const options = {};

    results.forEach(({ mode, data }) => {
      if (data.status === 'OK' && data.rows?.[0]?.elements?.[0]?.status === 'OK') {
        const element = data.rows[0].elements[0];
        const distanceKm = element.distance.value / 1000; // convert to km
        const durationMin = element.duration.value / 60; // convert to minutes
        
        let emissionType = 'car';
        if (mode === 'transit') emissionType = 'bus'; // standard transit proxy
        if (mode === 'bicycling' || mode === 'walking') emissionType = 'bike';

        const co2Factor = EMISSION_FACTORS.transportation[emissionType];
        const co2Emitted = distanceKm * co2Factor;

        options[mode] = {
          distance: parseFloat(distanceKm.toFixed(1)),
          duration: Math.round(durationMin),
          co2Emitted: parseFloat(co2Emitted.toFixed(2)),
          label: element.distance.text,
          timeLabel: element.duration.text
        };
      }
    });

    // Check if we got at least driving results
    if (!options.driving) {
      console.warn("Google Maps API returned no route, returning realistic fallback.");
      return res.json(generateMockRouteData(origin, destination));
    }

    // Add green transit recommendations
    const recommendations = generateRecommendations(options);

    return res.json({
      origin,
      destination,
      routes: options,
      recommendations
    });

  } catch (error) {
    console.warn('Google Maps proxy failed, falling back to local simulation:', error.message);
    return res.json(generateMockRouteData(origin, destination));
  }
}

/**
 * Generate a deterministic mock route based on origin & destination string hashes.
 * Ensures consistent output for identical searches, making the interface feel authentic.
 */
function generateMockRouteData(origin, destination) {
  // Simple hash generator for deterministic outputs
  const combined = origin.toLowerCase() + destination.toLowerCase();
  let hash = 0;
  for (let i = 0; i < combined.length; i++) {
    hash = combined.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  // Map hash to a distance between 5km and 45km
  const absHash = Math.abs(hash);
  const baseDistance = 5 + (absHash % 41); // 5 to 45 km
  
  const routes = {
    driving: {
      distance: baseDistance,
      duration: Math.round(baseDistance * 1.5 + (absHash % 10)), // ~1.5 min per km + traffic delay
      co2Emitted: parseFloat((baseDistance * EMISSION_FACTORS.transportation.car).toFixed(2)),
      label: `${baseDistance.toFixed(1)} km`,
      timeLabel: `${Math.round(baseDistance * 1.5 + (absHash % 10))} mins`
    },
    transit: {
      distance: parseFloat((baseDistance * 1.1).toFixed(1)), // Transit routes are slightly longer
      duration: Math.round(baseDistance * 2.2 + 8), // Longer duration, waiting time
      co2Emitted: parseFloat((baseDistance * EMISSION_FACTORS.transportation.bus).toFixed(2)),
      label: `${(baseDistance * 1.1).toFixed(1)} km`,
      timeLabel: `${Math.round(baseDistance * 2.2 + 8)} mins`
    },
    bicycling: {
      distance: parseFloat((baseDistance * 0.95).toFixed(1)), // Bike paths can bypass traffic
      duration: Math.round(baseDistance * 3.5), // ~3.5 min/km cycling
      co2Emitted: 0,
      label: `${(baseDistance * 0.95).toFixed(1)} km`,
      timeLabel: `${Math.round(baseDistance * 3.5)} mins`
    },
    walking: {
      distance: parseFloat((baseDistance * 0.9).toFixed(1)),
      duration: Math.round(baseDistance * 12), // ~12 min/km walking
      co2Emitted: 0,
      label: `${(baseDistance * 0.9).toFixed(1)} km`,
      timeLabel: `${Math.round(baseDistance * 12)} mins`
    }
  };

  const recommendations = generateRecommendations(routes);

  return {
    origin,
    destination,
    routes,
    recommendations,
    note: "Simulated route data. Configure GOOGLE_MAPS_API_KEY in backend for real mapping."
  };
}

/**
 * Compares travel alternatives and constructs sustainability comparisons
 */
function generateRecommendations(routes) {
  const driving = routes.driving;
  const transit = routes.transit;
  const bike = routes.bicycling;

  const list = [];

  if (driving && transit) {
    const co2Saved = Math.max(0, driving.co2Emitted - transit.co2Emitted);
    list.push({
      mode: 'transit',
      savingsKg: parseFloat(co2Saved.toFixed(1)),
      message: `Taking public transit instead of driving saves ${co2Saved.toFixed(1)} kg CO2 for this trip.`,
      icon: 'Bus'
    });
  }

  if (driving && bike && driving.distance <= 15) {
    // Only recommend cycling for distances under 15 km
    list.push({
      mode: 'bicycling',
      savingsKg: parseFloat(driving.co2Emitted.toFixed(1)),
      message: `Cycling this distance emits 0 kg CO2 and burns approximately ${Math.round(driving.distance * 35)} calories.`,
      icon: 'Bike'
    });
  }

  return list;
}
