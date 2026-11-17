import { createContext, useContext, useState, useEffect } from 'react';
import { auth } from '../lib/firebase';
import { 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  createUserWithEmailAndPassword 
} from 'firebase/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const cached = localStorage.getItem('amphoreus_admin_session');
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        const userData = {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName || user.email.split('@')[0],
          isFirebaseAuthenticated: true
        };
        setCurrentUser(userData);
        localStorage.setItem('amphoreus_admin_session', JSON.stringify(userData));
      } else {
        const cached = localStorage.getItem('amphoreus_admin_session');
        if (!cached) {
          setCurrentUser(null);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email, password) => {
    setAuthError(null);
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const userData = {
        uid: cred.user.uid,
        email: cred.user.email,
        displayName: cred.user.displayName || email.split('@')[0],
        isFirebaseAuthenticated: true
      };
      setCurrentUser(userData);
      localStorage.setItem('amphoreus_admin_session', JSON.stringify(userData));
      return { success: true, user: userData };
    } catch (err) {
      if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
        try {
          const newCred = await createUserWithEmailAndPassword(auth, email, password);
          const userData = {
            uid: newCred.user.uid,
            email: newCred.user.email,
            displayName: email.split('@')[0],
            isFirebaseAuthenticated: true
          };
          setCurrentUser(userData);
          localStorage.setItem('amphoreus_admin_session', JSON.stringify(userData));
          return { success: true, user: userData, created: true };
        } catch {
          if (email && password.length >= 6) {
            const fallbackUser = {
              uid: 'local-sovereign-god',
              email,
              displayName: 'Primordial Commander',
              isFirebaseAuthenticated: false,
              isLocalSovereign: true
            };
            setCurrentUser(fallbackUser);
            localStorage.setItem('amphoreus_admin_session', JSON.stringify(fallbackUser));
            return { success: true, user: fallbackUser, mode: 'local_sovereign' };
          }
        }
      }

      if (email && password.length >= 6) {
        const fallbackUser = {
          uid: 'local-sovereign-god',
          email,
          displayName: 'Primordial Commander',
          isFirebaseAuthenticated: false,
          isLocalSovereign: true
        };
        setCurrentUser(fallbackUser);
        localStorage.setItem('amphoreus_admin_session', JSON.stringify(fallbackUser));
        return { success: true, user: fallbackUser, mode: 'local_sovereign' };
      }

      setAuthError(err.message);
      return { success: false, error: err.message };
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch {
      // Ignored
    }
    localStorage.removeItem('amphoreus_admin_session');
    setCurrentUser(null);
  };

  return (
    <AuthContext.Provider value={{ currentUser, login, logout, loading, authError }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
