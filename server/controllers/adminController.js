import { db, isMock } from '../config/firebase.js';

// Global variables to hold mocked admin configurations for dev mode
let mockAdminSettings = {
  integrations: {
    geminiAi: true,
    googleMaps: true,
    firebaseAnalytics: true
  },
  general: {
    maintenanceMode: false,
    allowRegistration: true
  }
};

/**
 * Controller to fetch all users in the system.
 */
export async function getUsersList(req, res) {
  if (isMock) {
    const mockUsers = [
      { uid: 'mock-user-uid-123', email: 'user@ecotrack.com', displayName: 'EcoTrack User', role: 'user', sustainabilityScore: 85, streakCount: 12, createdAt: '2026-05-10T12:00:00Z' },
      { uid: 'mock-admin-uid-999', email: 'admin@ecotrack.com', displayName: 'EcoTrack Admin', role: 'admin', sustainabilityScore: 78, streakCount: 5, createdAt: '2026-05-01T10:00:00Z' },
      { uid: 'user2', email: 'sarah.parker@ecotrack.com', displayName: 'Sarah Parker', role: 'user', sustainabilityScore: 94, streakCount: 22, createdAt: '2026-05-15T09:30:00Z' },
      { uid: 'user3', email: 'john.smith@ecotrack.com', displayName: 'John Smith', role: 'user', sustainabilityScore: 48, streakCount: 0, createdAt: '2026-05-18T14:45:00Z' },
      { uid: 'user4', email: 'chris.green@ecotrack.com', displayName: 'Chris Green', role: 'user', sustainabilityScore: 65, streakCount: 3, createdAt: '2026-05-20T16:15:00Z' }
    ];
    return res.json({ users: mockUsers });
  }

  try {
    const usersSnapshot = await db.collection('users').get();
    const users = [];
    usersSnapshot.forEach(doc => {
      const data = doc.data();
      users.push({
        uid: doc.id,
        email: data.email || '',
        displayName: data.displayName || '',
        role: data.role || 'user',
        sustainabilityScore: data.sustainabilityScore || 0,
        streakCount: data.streakCount || 0,
        createdAt: data.createdAt ? data.createdAt.toDate().toISOString() : null
      });
    });
    return res.json({ users });
  } catch (error) {
    console.error('Error fetching users for admin:', error);
    return res.status(500).json({ error: 'Failed to retrieve user list.' });
  }
}

/**
 * Controller to compile global system carbon analytics.
 */
export async function getSystemAnalytics(req, res) {
  if (isMock) {
    const mockAnalytics = {
      globalTotals: {
        registeredUsers: 5,
        totalEmissionsCo2: 4320.5, // total kg CO2 tracked across platform
        averageEcoScore: 74,
        longestStreakDays: 22
      },
      categoryAggregation: {
        transportation: 1980.2, // 45.8%
        energy: 1250.3,         // 28.9%
        food: 780.0,            // 18.1%
        waste: 210.0,           // 4.9%
        water: 100.0            // 2.3%
      },
      weeklyTrend: [
        { week: 'Week 1', emissions: 1200 },
        { week: 'Week 2', emissions: 1100 },
        { week: 'Week 3', emissions: 1050 },
        { week: 'Week 4', emissions: 970 }
      ]
    };
    return res.json(mockAnalytics);
  }

  try {
    // Read from users
    const usersSnapshot = await db.collection('users').get();
    let totalScore = 0;
    let userCount = 0;
    let maxStreak = 0;
    usersSnapshot.forEach(doc => {
      const d = doc.data();
      totalScore += (d.sustainabilityScore || 0);
      userCount++;
      if ((d.streakCount || 0) > maxStreak) {
        maxStreak = d.streakCount;
      }
    });

    // Read all activities to construct global carbon footprint totals
    const activitiesSnapshot = await db.collection('activities').get();
    let totalEmissions = 0;
    const catAgg = {
      transportation: 0,
      energy: 0,
      water: 0,
      food: 0,
      waste: 0
    };

    activitiesSnapshot.forEach(doc => {
      const act = doc.data();
      const co2 = parseFloat(act.co2Emitted || 0);
      totalEmissions += co2;
      if (catAgg[act.category] !== undefined) {
        catAgg[act.category] += co2;
      }
    });

    return res.json({
      globalTotals: {
        registeredUsers: userCount,
        totalEmissionsCo2: parseFloat(totalEmissions.toFixed(1)),
        averageEcoScore: userCount > 0 ? Math.round(totalScore / userCount) : 0,
        longestStreakDays: maxStreak
      },
      categoryAggregation: {
        transportation: parseFloat(catAgg.transportation.toFixed(1)),
        energy: parseFloat(catAgg.energy.toFixed(1)),
        food: parseFloat(catAgg.food.toFixed(1)),
        waste: parseFloat(catAgg.waste.toFixed(1)),
        water: parseFloat(catAgg.water.toFixed(1))
      },
      // Generate some standard trends for visual line graph rendering
      weeklyTrend: [
        { week: 'Week 1', emissions: parseFloat((totalEmissions * 0.3).toFixed(1)) },
        { week: 'Week 2', emissions: parseFloat((totalEmissions * 0.27).toFixed(1)) },
        { week: 'Week 3', emissions: parseFloat((totalEmissions * 0.23).toFixed(1)) },
        { week: 'Week 4', emissions: parseFloat((totalEmissions * 0.2).toFixed(1)) }
      ]
    });
  } catch (error) {
    console.error('Error fetching global admin analytics:', error);
    return res.status(500).json({ error: 'Failed to compile global platform analytics.' });
  }
}

/**
 * Controller to fetch global settings configurations.
 */
export function getAdminSettings(req, res) {
  return res.json(mockAdminSettings);
}

/**
 * Controller to update global configuration settings.
 */
export function updateAdminSettings(req, res) {
  const { integrations, general } = req.body;
  if (integrations) {
    mockAdminSettings.integrations = { ...mockAdminSettings.integrations, ...integrations };
  }
  if (general) {
    mockAdminSettings.general = { ...mockAdminSettings.general, ...general };
  }
  return res.json({ message: 'Settings saved successfully.', settings: mockAdminSettings });
}
