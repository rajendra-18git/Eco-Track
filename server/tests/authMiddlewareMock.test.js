import { jest } from '@jest/globals';

// Mock Firebase config to ALWAYS be in mock mode
jest.unstable_mockModule('../config/firebase.js', () => {
  return {
    isMock: true,
    auth: {
      verifyIdToken: jest.fn()
    }
  };
});

// Import middleware dynamically to apply the mock
const { verifyToken, requireAdmin } = await import('../middleware/auth.js');

const createMockReq = (headers = {}) => ({
  headers,
});

const createMockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

const createMockNext = () => jest.fn();

describe('Auth Middleware Tests (Mock Mode)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('verifyToken middleware in Mock Mode', () => {
    test('should return 401 if Authorization header is missing', async () => {
      const req = createMockReq();
      const res = createMockRes();
      const next = createMockNext();

      await verifyToken(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Unauthorized: Missing or invalid token format.'
      });
      expect(next).not.toHaveBeenCalled();
    });

    test('should return 401 if Authorization header does not start with Bearer', async () => {
      const req = createMockReq({ authorization: 'Basic credentials' });
      const res = createMockRes();
      const next = createMockNext();

      await verifyToken(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(next).not.toHaveBeenCalled();
    });

    test('should set req.user to mock admin if token is admin-token', async () => {
      const req = createMockReq({ authorization: 'Bearer admin-token' });
      const res = createMockRes();
      const next = createMockNext();

      await verifyToken(req, res, next);

      expect(req.user).toBeDefined();
      expect(req.user.role).toBe('admin');
      expect(req.user.email).toBe('admin@ecotrack.com');
      expect(next).toHaveBeenCalled();
    });

    test('should parse custom user-token and set req.user details correctly', async () => {
      const req = createMockReq({ authorization: 'Bearer user-token-testuser' });
      const res = createMockRes();
      const next = createMockNext();

      await verifyToken(req, res, next);

      expect(req.user).toBeDefined();
      expect(req.user.role).toBe('user');
      expect(req.user.uid).toBe('testuser');
      expect(req.user.email).toBe('testuser@ecotrack.com');
      expect(next).toHaveBeenCalled();
    });

    test('should set default mock user fallback for other Bearer tokens', async () => {
      const req = createMockReq({ authorization: 'Bearer generic-token' });
      const res = createMockRes();
      const next = createMockNext();

      await verifyToken(req, res, next);

      expect(req.user).toBeDefined();
      expect(req.user.uid).toBe('mock-user-uid-123');
      expect(req.user.role).toBe('user');
      expect(next).toHaveBeenCalled();
    });
  });

  describe('requireAdmin middleware', () => {
    test('should return 401 if req.user is undefined', () => {
      const req = {};
      const res = createMockRes();
      const next = createMockNext();

      requireAdmin(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Unauthorized: Authentication required.'
      });
      expect(next).not.toHaveBeenCalled();
    });

    test('should return 403 if user role is not admin', () => {
      const req = { user: { role: 'user' } };
      const res = createMockRes();
      const next = createMockNext();

      requireAdmin(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Forbidden: Administrator privileges required.'
      });
      expect(next).not.toHaveBeenCalled();
    });

    test('should call next if user role is admin', () => {
      const req = { user: { role: 'admin' } };
      const res = createMockRes();
      const next = createMockNext();

      requireAdmin(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
    });
  });
});
