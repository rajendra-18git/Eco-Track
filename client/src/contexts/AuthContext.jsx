/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect } from 'react';
import { initializeFirebaseClient } from '../services/firebase.js';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  signInWithPopup, 
  sendPasswordResetEmail,
  sendEmailVerification,
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [fbConfig, setFbConfig] = useState(null); // stores { auth, db, googleProvider, isMock }
  const [loading, setLoading] = useState(true);

  // Initialize Firebase client on mount
  useEffect(() => {
    async function loadFirebase() {
      const config = await initializeFirebaseClient();
      setFbConfig(config);

      if (config.isMock) {
        // Load mock session if it exists in localStorage
        const savedSession = localStorage.getItem('ecotrack_session');
        if (savedSession) {
          try {
            setUser(JSON.parse(savedSession));
          } catch {
            localStorage.removeItem('ecotrack_session');
          }
        }
        setLoading(false);
      } else {
        // Subscribe to standard Firebase Auth changes
        const unsubscribe = onAuthStateChanged(config.auth, async (firebaseUser) => {
          if (firebaseUser) {
            // Fetch profile database details for role (admin/user)
            try {
              const userDocRef = doc(config.db, 'users', firebaseUser.uid);
              const userDoc = await getDoc(userDocRef);
              
              let profileData = {
                uid: firebaseUser.uid,
                email: firebaseUser.email,
                displayName: firebaseUser.displayName || firebaseUser.email.split('@')[0],
                photoURL: firebaseUser.photoURL,
                role: 'user', // default
                sustainabilityScore: 100,
                streakCount: 1,
              };

              if (userDoc.exists()) {
                const data = userDoc.data();
                profileData = { ...profileData, ...data };
              } else {
                // If profile doesn't exist, create it (e.g. on Google Sign-In)
                await setDoc(userDocRef, {
                  email: profileData.email,
                  displayName: profileData.displayName,
                  photoURL: profileData.photoURL,
                  role: 'user',
                  sustainabilityScore: 100,
                  streakCount: 1,
                  createdAt: serverTimestamp()
                });
              }

              // Get fresh backend JWT token for authorization header
              const idToken = await firebaseUser.getIdToken();
              setUser({ ...profileData, token: idToken });
            } catch (err) {
              console.error("Firestore user retrieval failed:", err);
              setUser({
                uid: firebaseUser.uid,
                email: firebaseUser.email,
                displayName: firebaseUser.displayName || firebaseUser.email.split('@')[0],
                role: 'user',
                token: null
              });
            }
          } else {
            setUser(null);
          }
          setLoading(false);
        });

        return unsubscribe;
      }
    }

    loadFirebase();
  }, []);

  // --- Auth functions ---

  const login = async (email, password) => {
    if (fbConfig?.isMock) {
      // Simulate validation
      const users = JSON.parse(localStorage.getItem('ecotrack_registered_users') || '[]');
      const foundUser = users.find(u => u.email === email && u.password === password);
      
      if (!foundUser) {
        // Special mock admin logic for easy testing: admin@ecotrack.com with password 'admin123'
        if (email === 'admin@ecotrack.com' && password === 'admin123') {
          const adminSession = {
            uid: 'mock-admin-uid-999',
            email: 'admin@ecotrack.com',
            displayName: 'EcoTrack Admin',
            role: 'admin',
            sustainabilityScore: 78,
            streakCount: 5,
            token: 'admin-token'
          };
          setUser(adminSession);
          localStorage.setItem('ecotrack_session', JSON.stringify(adminSession));
          return adminSession;
        }
        
        // Special mock standard user: user@ecotrack.com with password 'user123'
        if (email === 'user@ecotrack.com' && password === 'user123') {
          const userSession = {
            uid: 'mock-user-uid-123',
            email: 'user@ecotrack.com',
            displayName: 'EcoTrack User',
            role: 'user',
            sustainabilityScore: 85,
            streakCount: 12,
            token: 'user-token-mock-user-uid-123'
          };
          setUser(userSession);
          localStorage.setItem('ecotrack_session', JSON.stringify(userSession));
          return userSession;
        }

        throw new Error('Authentication failed: Invalid credentials.');
      }

      const userSession = {
        uid: foundUser.uid,
        email: foundUser.email,
        displayName: foundUser.displayName,
        role: foundUser.role || 'user',
        sustainabilityScore: foundUser.sustainabilityScore || 100,
        streakCount: foundUser.streakCount || 1,
        token: `user-token-${foundUser.uid}`
      };
      setUser(userSession);
      localStorage.setItem('ecotrack_session', JSON.stringify(userSession));
      return userSession;
    }

    const credentials = await signInWithEmailAndPassword(fbConfig.auth, email, password);
    return credentials.user;
  };

  const register = async (email, password, displayName) => {
    if (fbConfig?.isMock) {
      const users = JSON.parse(localStorage.getItem('ecotrack_registered_users') || '[]');
      if (users.some(u => u.email === email)) {
        throw new Error('Registration failed: Email address already in use.');
      }

      const newUid = `user-${Date.now()}`;
      const newUser = {
        uid: newUid,
        email,
        password, // saved only for local mock auth checks
        displayName,
        role: 'user',
        sustainabilityScore: 100,
        streakCount: 1
      };

      users.push(newUser);
      localStorage.setItem('ecotrack_registered_users', JSON.stringify(users));

      const userSession = {
        uid: newUid,
        email,
        displayName,
        role: 'user',
        sustainabilityScore: 100,
        streakCount: 1,
        token: `user-token-${newUid}`
      };
      setUser(userSession);
      localStorage.setItem('ecotrack_session', JSON.stringify(userSession));
      return userSession;
    }

    const credentials = await createUserWithEmailAndPassword(fbConfig.auth, email, password);
    const userDocRef = doc(fbConfig.db, 'users', credentials.user.uid);
    await setDoc(userDocRef, {
      email,
      displayName,
      role: 'user',
      sustainabilityScore: 100,
      streakCount: 1,
      createdAt: serverTimestamp()
    });
    return credentials.user;
  };

  const loginWithGoogle = async () => {
    if (fbConfig?.isMock) {
      // Mock Google sign-in
      const mockGoogleUser = {
        uid: 'google-user-123',
        email: 'google.user@gmail.com',
        displayName: 'Google Eco Warrior',
        photoURL: 'https://api.dicebear.com/7.x/bottts/svg?seed=google',
        role: 'user',
        sustainabilityScore: 90,
        streakCount: 4,
        token: 'user-token-google-user-123'
      };
      setUser(mockGoogleUser);
      localStorage.setItem('ecotrack_session', JSON.stringify(mockGoogleUser));
      return mockGoogleUser;
    }

    const credentials = await signInWithPopup(fbConfig.auth, fbConfig.googleProvider);
    return credentials.user;
  };

  const logout = async () => {
    if (fbConfig?.isMock) {
      setUser(null);
      localStorage.removeItem('ecotrack_session');
      return;
    }
    await signOut(fbConfig.auth);
    setUser(null);
  };

  const resetPassword = async (email) => {
    if (fbConfig?.isMock) {
      console.log(`Mock reset password email sent to: ${email}`);
      return;
    }
    await sendPasswordResetEmail(fbConfig.auth, email);
  };

  const verifyEmail = async () => {
    if (fbConfig?.isMock) {
      console.log(`Mock verification email sent.`);
      return;
    }
    if (fbConfig.auth.currentUser) {
      await sendEmailVerification(fbConfig.auth.currentUser);
    }
  };

  const updateProfileScoreAndStreak = async (newScore, newStreak) => {
    if (fbConfig?.isMock) {
      const updatedUser = { ...user, sustainabilityScore: newScore, streakCount: newStreak };
      setUser(updatedUser);
      localStorage.setItem('ecotrack_session', JSON.stringify(updatedUser));
      
      // Update registered users list too
      const users = JSON.parse(localStorage.getItem('ecotrack_registered_users') || '[]');
      const index = users.findIndex(u => u.uid === user.uid);
      if (index !== -1) {
        users[index] = { ...users[index], sustainabilityScore: newScore, streakCount: newStreak };
        localStorage.setItem('ecotrack_registered_users', JSON.stringify(users));
      }
      return;
    }

    try {
      const userDocRef = doc(fbConfig.db, 'users', user.uid);
      await setDoc(userDocRef, {
        sustainabilityScore: newScore,
        streakCount: newStreak
      }, { merge: true });
      
      setUser(prev => ({ ...prev, sustainabilityScore: newScore, streakCount: newStreak }));
    } catch (e) {
      console.error("Error updating profile score and streak in db:", e);
    }
  };

  const updateProfileName = async (newDisplayName) => {
    if (fbConfig?.isMock) {
      const updatedUser = { ...user, displayName: newDisplayName };
      setUser(updatedUser);
      localStorage.setItem('ecotrack_session', JSON.stringify(updatedUser));
      
      const users = JSON.parse(localStorage.getItem('ecotrack_registered_users') || '[]');
      const index = users.findIndex(u => u.uid === user.uid);
      if (index !== -1) {
        users[index].displayName = newDisplayName;
        localStorage.setItem('ecotrack_registered_users', JSON.stringify(users));
      }
      return;
    }

    try {
      if (fbConfig.auth.currentUser) {
        await updateProfile(fbConfig.auth.currentUser, { displayName: newDisplayName });
        await updateDoc(doc(fbConfig.db, 'users', user.uid), { displayName: newDisplayName });
      }
      setUser(prev => ({ ...prev, displayName: newDisplayName }));
    } catch (e) {
      console.error("Error updating profile displayName in db:", e);
      throw e;
    }
  };

  const value = {
    user,
    loading,
    isMock: fbConfig?.isMock ?? true,
    db: fbConfig?.db,
    login,
    register,
    loginWithGoogle,
    logout,
    resetPassword,
    verifyEmail,
    updateProfileScoreAndStreak,
    updateProfileName
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
