import { jest } from '@jest/globals';

// Mock the Firebase config module BEFORE importing the controllers to prevent actual API calls and credentials errors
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
    isMock: true, // Force mock mode for admin endpoints
    db: {
      collection: jest.fn().mockImplementation((colName) => {
        return {
          get: jest.fn().mockResolvedValue(colName === 'users' ? mockUsersList : mockActivitiesList)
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

// Import the controllers dynamically so that the ES module mock is applied correctly
const { getUsersList, getSystemAnalytics, getAdminSettings, updateAdminSettings } = await import('../controllers/adminController.js');
const { getSustainabilityAdvice } = await import('../controllers/aiController.js');
const { getRouteSuggestions } = await import('../controllers/mapsController.js');
const { exportPDFReport, exportCSVReport } = await import('../controllers/reportsController.js');

// Setup mock request and response helpers with stream support for pdfkit pipe calls
const createMockReq = (body = {}, params = {}) => ({
  body,
  params,
});

const createMockRes = () => {
  const res = {};
  res.on = jest.fn().mockReturnValue(res);
  res.once = jest.fn().mockReturnValue(res);
  res.emit = jest.fn().mockReturnValue(res);
  res.write = jest.fn().mockReturnValue(true);
  res.end = jest.fn().mockReturnValue(res);
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  res.send = jest.fn().mockReturnValue(res);
  res.setHeader = jest.fn().mockReturnValue(res);
  return res;
};

describe('Admin Controller Tests (Mock Mode)', () => {
  test('getUsersList should return mock users in mock mode', async () => {
    const req = createMockReq();
    const res = createMockRes();
    
    await getUsersList(req, res);
    expect(res.json).toHaveBeenCalled();
    const responseData = res.json.mock.calls[0][0];
    expect(responseData).toHaveProperty('users');
    expect(responseData.users.length).toBeGreaterThan(0);
    expect(responseData.users[0]).toHaveProperty('uid');
  });

  test('getSystemAnalytics should compile global carbon analytics in mock mode', async () => {
    const req = createMockReq();
    const res = createMockRes();
    
    await getSystemAnalytics(req, res);
    expect(res.json).toHaveBeenCalled();
    const responseData = res.json.mock.calls[0][0];
    expect(responseData).toHaveProperty('globalTotals');
    expect(responseData).toHaveProperty('categoryAggregation');
    expect(responseData).toHaveProperty('weeklyTrend');
  });

  test('getAdminSettings should return global configurations', () => {
    const req = createMockReq();
    const res = createMockRes();
    
    getAdminSettings(req, res);
    expect(res.json).toHaveBeenCalled();
    const responseData = res.json.mock.calls[0][0];
    expect(responseData).toHaveProperty('integrations');
    expect(responseData).toHaveProperty('general');
  });

  test('updateAdminSettings should update configurations', () => {
    const newSettings = {
      integrations: { geminiAi: false },
      general: { maintenanceMode: true }
    };
    const req = createMockReq(newSettings);
    const res = createMockRes();
    
    updateAdminSettings(req, res);
    expect(res.json).toHaveBeenCalled();
    const responseData = res.json.mock.calls[0][0];
    expect(responseData.settings.integrations.geminiAi).toBe(false);
    expect(responseData.settings.general.maintenanceMode).toBe(true);
  });
});

describe('AI Controller Tests', () => {
  test('getSustainabilityAdvice should return 400 if stats is missing', async () => {
    const req = createMockReq({});
    const res = createMockRes();
    
    await getSustainabilityAdvice(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      error: expect.any(String)
    }));
  });

  test('getSustainabilityAdvice should fall back to mock advice generator when API Key is unconfigured', async () => {
    const stats = {
      monthlyTotal: 500,
      breakdown: { transportation: 250, energy: 100, food: 150, waste: 0, water: 0 }
    };
    const req = createMockReq({ stats, question: 'travel' });
    const res = createMockRes();
    
    // Backup env variable just in case
    const originalApiKey = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    
    await getSustainabilityAdvice(req, res);
    
    // Restore
    process.env.GEMINI_API_KEY = originalApiKey;
    
    expect(res.json).toHaveBeenCalled();
    const responseData = res.json.mock.calls[0][0];
    expect(responseData).toHaveProperty('summary');
    expect(responseData).toHaveProperty('tips');
    expect(responseData).toHaveProperty('goals');
    expect(responseData.summary.toLowerCase()).toContain('transportation');
  });

  test('getSustainabilityAdvice fallback should handle different question types and stats variations', async () => {
    const originalApiKey = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;

    const stats = {
      monthlyTotal: 500,
      sustainabilityScore: 80,
      breakdown: { transportation: 50, energy: 300, food: 100, waste: 30, water: 20 }
    };

    const questions = [
      'hello',
      'who are you',
      'how are you',
      'food options',
      'energy saving',
      'waste sorting',
      'water use',
      'what is my score',
      'set a goal',
      'completely random question',
      null // test without question
    ];

    for (const question of questions) {
      const req = createMockReq({ stats, question });
      const res = createMockRes();
      await getSustainabilityAdvice(req, res);
      expect(res.json).toHaveBeenCalled();
      const data = res.json.mock.calls[res.json.mock.calls.length - 1][0];
      expect(data).toHaveProperty('summary');
      expect(data).toHaveProperty('tips');
      expect(data).toHaveProperty('goals');
    }

    process.env.GEMINI_API_KEY = originalApiKey;
  });
});

describe('Maps Controller Tests', () => {
  test('getRouteSuggestions should return 400 if origin or destination is missing', async () => {
    const req = createMockReq({ origin: 'New York' });
    const res = createMockRes();
    
    await getRouteSuggestions(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('getRouteSuggestions should fall back to local simulation when API Key is missing', async () => {
    const req = createMockReq({ origin: 'New York', destination: 'Boston' });
    const res = createMockRes();
    
    const originalApiKey = process.env.GOOGLE_MAPS_API_KEY;
    delete process.env.GOOGLE_MAPS_API_KEY;
    
    await getRouteSuggestions(req, res);
    
    process.env.GOOGLE_MAPS_API_KEY = originalApiKey;
    
    expect(res.json).toHaveBeenCalled();
    const responseData = res.json.mock.calls[0][0];
    expect(responseData.origin).toBe('New York');
    expect(responseData.destination).toBe('Boston');
    expect(responseData).toHaveProperty('routes');
    expect(responseData).toHaveProperty('recommendations');
  });
});

describe('Reports Controller Tests', () => {
  test('exportCSVReport should write CSV content and set headers', () => {
    const activities = [
      { date: '2026-06-20', category: 'transportation', type: 'car', value: 10, unit: 'km', co2Emitted: 1.8 }
    ];
    const req = createMockReq({ activities, dateRange: 'June' });
    const res = createMockRes();
    
    exportCSVReport(req, res);
    
    expect(res.setHeader).toHaveBeenCalledWith('Content-Type', 'text/csv');
    expect(res.setHeader).toHaveBeenCalledWith('Content-Disposition', expect.stringContaining('June.csv'));
    expect(res.send).toHaveBeenCalled();
    const csvContent = res.send.mock.calls[0][0];
    expect(csvContent).toContain('Date,Category,Activity Type');
    expect(csvContent).toContain('"2026-06-20"');
  });

  test('exportCSVReport should return 500 if an error is thrown', () => {
    // Pass activities with non-string type to trigger type.replace TypeError inside try block
    const req = createMockReq({
      activities: [{ date: '2026-06-20', category: 'transportation', type: 123, value: 10, unit: 'km', co2Emitted: 1.8 }]
    });
    const res = createMockRes();

    exportCSVReport(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'System error exporting CSV logs.' });
  });

  test('exportPDFReport should generate PDF stream and set headers', async () => {
    const stats = {
      monthlyTotal: 200,
      sustainabilityScore: 80,
      annualEstimate: 2400,
      breakdown: { transportation: 100, energy: 100 }
    };
    const activities = [
      { date: '2026-06-20', category: 'transportation', type: 'car', value: 10, unit: 'km', co2Emitted: 1.8 }
    ];
    const req = createMockReq({ stats, activities, dateRange: 'June', user: { name: 'Test User' } });
    const res = createMockRes();
    
    await exportPDFReport(req, res);
    
    expect(res.setHeader).toHaveBeenCalledWith('Content-Type', 'application/pdf');
    expect(res.setHeader).toHaveBeenCalledWith('Content-Disposition', expect.stringContaining('June.pdf'));
  });

  test('exportPDFReport should handle empty activities list', async () => {
    const stats = {
      monthlyTotal: 0,
      sustainabilityScore: 100,
      annualEstimate: 0,
      breakdown: { transportation: 0 }
    };
    const req = createMockReq({ stats, activities: [], dateRange: 'June', user: { name: 'Test User' } });
    const res = createMockRes();

    await exportPDFReport(req, res);

    expect(res.setHeader).toHaveBeenCalledWith('Content-Type', 'application/pdf');
  });

  test('exportPDFReport should handle large number of activities triggering pagination', async () => {
    const stats = {
      monthlyTotal: 500,
      sustainabilityScore: 70,
      annualEstimate: 6000,
      breakdown: { transportation: 500 }
    };
    const activities = Array(15).fill({
      date: '2026-06-20',
      category: 'transportation',
      type: 'car',
      value: 100,
      unit: 'km',
      co2Emitted: 18.0
    });
    const req = createMockReq({ stats, activities, dateRange: 'June', user: {} });
    const res = createMockRes();

    await exportPDFReport(req, res);

    expect(res.setHeader).toHaveBeenCalledWith('Content-Type', 'application/pdf');
  });

  test('exportPDFReport should return 500 if PDF generation throws an error', async () => {
    // Pass non-array aiRecommendations to trigger tips.forEach TypeError inside try block
    const req = createMockReq({
      stats: { aiRecommendations: 123 }
    });
    const res = createMockRes();

    await exportPDFReport(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'System error exporting PDF summary.' });
  });
});
