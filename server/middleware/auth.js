import { auth, isMock } from '../config/firebase.js';

/**
 * Authenticates requests using Firebase ID Tokens passed in the Authorization header.
 * Automatically falls back to mock authentication if the server is running in mock mode.
 */
export async function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing or invalid token format.' });
  }

  const token = authHeader.split(' ')[1];

  if (isMock) {
    // Development/Test mock auth bypass
    if (token === 'admin-token') {
      req.user = {
        uid: 'mock-admin-uid-999',
        email: 'admin@ecotrack.com',
        name: 'EcoTrack Admin',
        role: 'admin'
      };
      return next();
    }
    
    // Custom user token parser (e.g. user-token-uid123)
    if (token.startsWith('user-token-')) {
      const uid = token.substring('user-token-'.length);
      req.user = {
        uid,
        email: `${uid}@ecotrack.com`,
        name: `User ${uid}`,
        role: 'user'
      };
      return next();
    }

    // Default mock user fallback
    req.user = {
      uid: 'mock-user-uid-123',
      email: 'user@ecotrack.com',
      name: 'EcoTrack User',
      role: 'user'
    };
    return next();
  }

  try {
    const decodedToken = await auth.verifyIdToken(token);
    req.user = {
      uid: decodedToken.uid,
      email: decodedToken.email,
      name: decodedToken.name || decodedToken.email.split('@')[0],
      role: decodedToken.role || 'user' // Checks custom claims
    };
    next();
  } catch (error) {
    console.error('Error verifying Firebase token:', error.message);
    res.status(403).json({ error: 'Forbidden: Invalid or expired token.' });
  }
}

/**
 * Restricts route access to administrators.
 */
export function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Unauthorized: Authentication required.' });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden: Administrator privileges required.' });
  }

  next();
}
