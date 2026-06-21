import { jest } from '@jest/globals';

let mockDbThrowError = false;
let mockFetchThrowError = false;

// 1. Mock @google/generative-ai
jest.unstable_mockModule('@google/generative-ai', () => {
  return {
    GoogleGenerativeAI: jest.fn().mockImplementation(() => {
      return {
        getGenerativeModel: jest.fn().mockImplementation(() => {
          return {
            generateContent: jest.fn().mockResolvedValue({
              response: {
                text: () => JSON.stringify({
                  summary: 'AI advised green plan details.',
                  tips: [{ category: 'Energy', text: 'Turn off bulbs', impact: '2kg' }],
                  goals: [{ category: 'Diet', text: 'Eat veg', impact: '1kg' }]
                })
              }
            })
          };
        })
      };
    })
  };
});

// 2. Mock the Firebase config module to represent production/real mode (isMock: false)
jest.unstable_mockModule('../config/firebase.js', () => {
  const mockUsersList = [
    {
      id: 'mock-user-uid-123',
      data: () => ({
        email: 'user@ecotrack.com',
        displayName: 'EcoTrack User',
        role: 'user',
        sustainabilityScore: 85,
        streakCount: 12,
        createdAt: { toDate: () => new Date('2026-05-10T12:00:00Z') }
      })
    }
  ];

  const mockActivitiesList = [
    {
      id: 'act1',
      data: () => ({
        userId: 'mock-user-uid-123',
        category: 'transportation',
        type: 'car',
        value: 100,
        unit: 'km',
        co2Emitted: 18.0,
        date: '2026-06-20'
      })
    }
  ];

  return {
    isMock: false, // Prod mode
    db: {
      collection: jest.fn().mockImplementation((colName) => {
        return {
          get: jest.fn().mockImplementation(() => {
            if (mockDbThrowError) {
              return Promise.reject(new Error('Firestore read failed'));
            }
            return Promise.resolve(colName === 'users' ? mockUsersList : mockActivitiesList);
          })
        };
      })
    },
    auth: {
      verifyIdToken: jest.fn().mockResolvedValue({
        uid: 'mock-user-uid-123',
        email: 'user@ecotrack.com',
        name: 'EcoTrack User',
        role: 'user'
      })
    }
  };
});

// 3. Mock global fetch for Maps API integration tests
global.fetch = jest.fn().mockImplementation((url) => {
  if (mockFetchThrowError) {
    return Promise.resolve({
      ok: false,
      status: 500,
      json: () => Promise.resolve({ error: 'Maps API error' })
    });
  }
  return Promise.resolve({
    ok: true,
    json: () => Promise.resolve({
      status: 'OK',
      rows: [{
        elements: [{
          status: 'OK',
          distance: { value: 250000, text: '250 km' },
          duration: { value: 10800, text: '3 hours' }
        }]
      }]
    })
  });
});

// Import controllers after dynamic mocks are set up
const { getUsersList, getSystemAnalytics } = await import('../controllers/adminController.js');
const { getSustainabilityAdvice } = await import('../controllers/aiController.js');
const { getRouteSuggestions } = await import('../controllers/mapsController.js');

const createMockReq = (body = {}, params = {}) => ({
  body,
  params,
});

const createMockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe('Production Mode Controllers Tests', () => {
  beforeEach(() => {
    process.env.GEMINI_API_KEY = 'real-gemini-key-123';
    process.env.GOOGLE_MAPS_API_KEY = 'real-maps-key-123';
    mockDbThrowError = false;
    mockFetchThrowError = false;
  });

  describe('Admin Controller (Prod Mode)', () => {
    test('getUsersList should fetch from firestore db', async () => {
      const req = createMockReq();
      const res = createMockRes();

      await getUsersList(req, res);

      expect(res.json).toHaveBeenCalled();
      const responseData = res.json.mock.calls[0][0];
      expect(responseData).toHaveProperty('users');
      expect(responseData.users.length).toBeGreaterThan(0);
      expect(responseData.users[0].uid).toBe('mock-user-uid-123');
    });

    test('getUsersList should return 500 if database query fails', async () => {
      mockDbThrowError = true;
      const req = createMockReq();
      const res = createMockRes();

      await getUsersList(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Failed to retrieve user list.' });
    });

    test('getSystemAnalytics should aggregate from firestore database', async () => {
      const req = createMockReq();
      const res = createMockRes();

      await getSystemAnalytics(req, res);

      expect(res.json).toHaveBeenCalled();
      const responseData = res.json.mock.calls[0][0];
      expect(responseData).toHaveProperty('globalTotals');
      expect(responseData.globalTotals.registeredUsers).toBe(1);
      expect(responseData.globalTotals.totalEmissionsCo2).toBe(18.0);
    });

    test('getSystemAnalytics should return 500 if database query fails', async () => {
      mockDbThrowError = true;
      const req = createMockReq();
      const res = createMockRes();

      await getSystemAnalytics(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Failed to compile global platform analytics.' });
    });
  });

  describe('AI Controller (Prod Mode)', () => {
    test('getSustainabilityAdvice should query generative model using GEMINI_API_KEY', async () => {
      const stats = {
        monthlyTotal: 500,
        breakdown: { transportation: 250, energy: 100, food: 150, waste: 0, water: 0 }
      };
      const req = createMockReq({ stats, question: 'how to reduce emissions?' });
      const res = createMockRes();

      await getSustainabilityAdvice(req, res);

      expect(res.json).toHaveBeenCalled();
      const responseData = res.json.mock.calls[0][0];
      expect(responseData).toHaveProperty('summary');
      expect(responseData.summary).toBe('AI advised green plan details.');
    });

    test('getSustainabilityAdvice should fallback to rules advice if GEMINI_API_KEY is unconfigured', async () => {
      delete process.env.GEMINI_API_KEY;
      const stats = {
        monthlyTotal: 500,
        breakdown: { transportation: 250, energy: 100, food: 150, waste: 0, water: 0 }
      };
      const req = createMockReq({ stats, question: 'how to reduce emissions?' });
      const res = createMockRes();

      await getSustainabilityAdvice(req, res);

      expect(res.json).toHaveBeenCalled();
      const responseData = res.json.mock.calls[0][0];
      expect(responseData).toHaveProperty('summary');
      expect(responseData.summary).not.toBe('AI advised green plan details.'); // Mock rules logic fallback
    });
  });

  describe('Maps Controller (Prod Mode)', () => {
    test('getRouteSuggestions should query Google Maps API and parse modes', async () => {
      const req = createMockReq({ origin: 'London', destination: 'Paris' });
      const res = createMockRes();

      await getRouteSuggestions(req, res);

      expect(res.json).toHaveBeenCalled();
      const responseData = res.json.mock.calls[0][0];
      expect(responseData).toHaveProperty('routes');
      expect(responseData.routes).toHaveProperty('driving');
      expect(responseData.routes.driving.distance).toBe(250);
      expect(responseData.routes.driving.co2Emitted).toBe(45); // 250 * 0.18 = 45
    });

    test('getRouteSuggestions should fallback if Google Maps API key is missing', async () => {
      delete process.env.GOOGLE_MAPS_API_KEY;
      const req = createMockReq({ origin: 'London', destination: 'Paris' });
      const res = createMockRes();

      await getRouteSuggestions(req, res);

      expect(res.json).toHaveBeenCalled();
      const responseData = res.json.mock.calls[0][0];
      expect(responseData).toHaveProperty('routes');
      expect(responseData.routes).toHaveProperty('driving');
    });

    test('getRouteSuggestions should fallback if Google API responds with error status', async () => {
      mockFetchThrowError = true;
      const req = createMockReq({ origin: 'London', destination: 'Paris' });
      const res = createMockRes();

      await getRouteSuggestions(req, res);

      expect(res.json).toHaveBeenCalled();
      const responseData = res.json.mock.calls[0][0];
      expect(responseData).toHaveProperty('routes');
      expect(responseData.routes).toHaveProperty('driving');
    });
  });
});
