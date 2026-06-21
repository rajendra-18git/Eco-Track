import { jest } from '@jest/globals';

const mockVerifyIdToken = jest.fn();

// Mock Firebase config to ALWAYS be in production (real Firebase) mode
jest.unstable_mockModule('../config/firebase.js', () => {
  return {
    isMock: false,
    auth: {
      verifyIdToken: (...args) => mockVerifyIdToken(...args)
    }
  };
});

// Import middleware dynamically to apply the mock
const { verifyToken } = await import('../middleware/auth.js');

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

describe('Auth Middleware Tests (Prod Mode)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('verifyToken middleware in Prod Mode', () => {
    test('should successfully decode valid token and populate req.user', async () => {
      const req = createMockReq({ authorization: 'Bearer valid-id-token-abc' });
      const res = createMockRes();
      const next = createMockNext();

      mockVerifyIdToken.mockResolvedValueOnce({
        uid: 'real-user-uid-999',
        email: 'real@ecotrack.com',
        name: 'Real User',
        role: 'admin'
      });

      await verifyToken(req, res, next);

      expect(mockVerifyIdToken).toHaveBeenCalledWith('valid-id-token-abc');
      expect(req.user).toBeDefined();
      expect(req.user.uid).toBe('real-user-uid-999');
      expect(req.user.role).toBe('admin');
      expect(req.user.name).toBe('Real User');
      expect(next).toHaveBeenCalled();
    });

    test('should fall back to email prefix for name if name claim is absent', async () => {
      const req = createMockReq({ authorization: 'Bearer valid-id-token-abc' });
      const res = createMockRes();
      const next = createMockNext();

      mockVerifyIdToken.mockResolvedValueOnce({
        uid: 'real-user-uid-999',
        email: 'anonymous@ecotrack.com'
      });

      await verifyToken(req, res, next);

      expect(req.user.name).toBe('anonymous');
      expect(req.user.role).toBe('user');
      expect(next).toHaveBeenCalled();
    });

    test('should return 403 status if verifyIdToken fails', async () => {
      const req = createMockReq({ authorization: 'Bearer invalid-token-xyz' });
      const res = createMockRes();
      const next = createMockNext();

      mockVerifyIdToken.mockRejectedValueOnce(new Error('Token signature verification failed'));

      await verifyToken(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Forbidden: Invalid or expired token.'
      });
      expect(next).not.toHaveBeenCalled();
    });
  });
});
