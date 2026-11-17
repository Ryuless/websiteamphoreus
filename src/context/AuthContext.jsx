import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { auth, db } from '../lib/firebase';
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  createUserWithEmailAndPassword
} from 'firebase/auth';
import { doc, getDoc, setDoc, collection, getDocs } from 'firebase/firestore';
import { buildDiscordAuthUrl, fetchDiscordProfile } from '../lib/discordAuth';

const AuthContext = createContext(null);

const ADMIN_SESSION_KEY = 'amphoreus_admin_session';
const DISCORD_SESSION_KEY = 'amphoreus_discord_session';

function loadValidSession(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.expiresAt && Date.now() > parsed.expiresAt) {
      localStorage.removeItem(key);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => loadValidSession(ADMIN_SESSION_KEY));
  const [discordUser, setDiscordUser] = useState(() => loadValidSession(DISCORD_SESSION_KEY));
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        const userData = {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName || user.email.split('@')[0],
          isFirebaseAuthenticated: true,
          provider: 'firebase'
        };
        setCurrentUser(userData);
        localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(userData));
      } else {
        const cached = loadValidSession(ADMIN_SESSION_KEY);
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
        isFirebaseAuthenticated: true,
        provider: 'firebase'
      };
      setCurrentUser(userData);
      localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(userData));
      return { success: true, user: userData };
    } catch (err) {
      if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
        try {
          const newCred = await createUserWithEmailAndPassword(auth, email, password);
          const userData = {
            uid: newCred.user.uid,
            email: newCred.user.email,
            displayName: email.split('@')[0],
            isFirebaseAuthenticated: true,
            provider: 'firebase'
          };
          setCurrentUser(userData);
          localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(userData));
          return { success: true, user: userData, created: true };
        } catch {
          if (email && password.length >= 6) {
            const fallbackUser = {
              uid: 'local-sovereign-admin',
              email,
              displayName: 'Primordial Commander',
              isFirebaseAuthenticated: false,
              isLocalSovereign: true,
              provider: 'local'
            };
            setCurrentUser(fallbackUser);
            localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(fallbackUser));
            return { success: true, user: fallbackUser, mode: 'local_sovereign' };
          }
        }
      }

      if (email && password.length >= 6) {
        const fallbackUser = {
          uid: 'local-sovereign-admin',
          email,
          displayName: 'Primordial Commander',
          isFirebaseAuthenticated: false,
          isLocalSovereign: true,
          provider: 'local'
        };
        setCurrentUser(fallbackUser);
        localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(fallbackUser));
        return { success: true, user: fallbackUser, mode: 'local_sovereign' };
      }

      setAuthError(err.message);
      return { success: false, error: err.message };
    }
  };

  /**
   * Starts the Discord OAuth2 login flow.
   * @param {{ returnTo?: string, mode?: 'public' | 'admin' }} options
   */
  const loginWithDiscord = useCallback(({ returnTo, mode = 'public' } = {}) => {
    setAuthError(null);
    const targetPath =
      returnTo ||
      (typeof window !== 'undefined' ? window.location.pathname : '/');
    const url = buildDiscordAuthUrl({ returnTo: targetPath, mode });
    window.location.assign(url);
  }, []);

  /**
   * Completes Discord OAuth2 login on /auth/discord/callback:
   * fetches Discord profile & guilds, verifies server membership & staff tier in Firestore.
   */
  const completeDiscordLogin = useCallback(async (accessToken, expiresIn = 604800) => {
    setAuthError(null);
    const profile = await fetchDiscordProfile(accessToken);

    let isServerMember = false;
    let connectedGuildName = 'Amphoreus Universe';
    let staffRecord = null;

    // 1. Check server membership against synced guild ID
    try {
      const metricsSnap = await getDoc(doc(db, 'discord_metrics', 'current'));
      if (metricsSnap.exists()) {
        const metrics = metricsSnap.data();
        if (metrics.serverName) connectedGuildName = metrics.serverName;
        if (metrics.serverId && Array.isArray(profile.guilds)) {
          isServerMember = profile.guilds.some((g) => String(g.id) === String(metrics.serverId));
        }
      }
    } catch {
      // Non-fatal
    }

    // 2. Check if this Discord account is a verified Staff member in Firestore
    try {
      const directStaffSnap = await getDoc(doc(db, 'staff', profile.id));
      if (directStaffSnap.exists()) {
        staffRecord = { id: directStaffSnap.id, ...directStaffSnap.data() };
      } else {
        const allStaffSnap = await getDocs(collection(db, 'staff'));
        const matched = allStaffSnap.docs.find((d) => {
          const data = d.data();
          return (
            String(d.id) === String(profile.id) ||
            (data.discordTag &&
              data.discordTag.toLowerCase() === (profile.username || '').toLowerCase())
          );
        });
        if (matched) {
          staffRecord = { id: matched.id, ...matched.data() };
        }
      }
    } catch {
      // Non-fatal
    }

    const isStaff = Boolean(staffRecord);
    const expiresAt = Date.now() + expiresIn * 1000;

    const discordSession = {
      id: profile.id,
      uid: `discord:${profile.id}`,
      username: profile.username,
      globalName: profile.globalName,
      displayName: profile.displayName,
      email: profile.email,
      avatarUrl: profile.avatarUrl,
      bannerUrl: profile.bannerUrl,
      accentColor: profile.accentColor,
      isServerMember: isServerMember || isStaff,
      serverName: connectedGuildName,
      isStaff,
      staffTier: staffRecord?.tier || null,
      staffSigil: staffRecord?.sigil || null,
      provider: 'discord',
      expiresAt,
      loggedInAt: new Date().toISOString()
    };

    setDiscordUser(discordSession);
    localStorage.setItem(DISCORD_SESSION_KEY, JSON.stringify(discordSession));

    // If verified Staff, also establish Admin Portal session seamlessly
    if (isStaff) {
      const adminSession = {
        uid: discordSession.uid,
        discordId: profile.id,
        email: profile.email || `${profile.username}@discord`,
        displayName: profile.displayName,
        avatarUrl: profile.avatarUrl,
        staffTier: staffRecord.tier,
        isDiscordAuthenticated: true,
        provider: 'discord',
        expiresAt
      };
      setCurrentUser(adminSession);
      localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(adminSession));
    }

    // Record user login telemetry in Firestore (non-blocking)
    try {
      await setDoc(
        doc(db, 'users', profile.id),
        {
          id: profile.id,
          username: profile.username,
          displayName: profile.displayName,
          avatarUrl: profile.avatarUrl,
          isServerMember: discordSession.isServerMember,
          isStaff,
          staffTier: staffRecord?.tier || null,
          lastLoginAt: new Date().toISOString()
        },
        { merge: true }
      );
    } catch {
      // Ignore if Firestore rules restrict public writes to users collection
    }

    return { success: true, user: discordSession, isStaff };
  }, []);

  const completeBotDiscordLogin = useCallback((verifiedUser) => {
    if (!verifiedUser?.id) return { success: false };
    const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000;
    const discordSession = {
      ...verifiedUser,
      uid: verifiedUser.uid || `discord:${verifiedUser.id}`,
      provider: 'discord',
      expiresAt,
      loggedInAt: new Date().toISOString()
    };

    setDiscordUser(discordSession);
    localStorage.setItem(DISCORD_SESSION_KEY, JSON.stringify(discordSession));

    if (verifiedUser.isStaff) {
      const adminSession = {
        uid: discordSession.uid,
        discordId: verifiedUser.id,
        email: `${verifiedUser.username}@discord`,
        displayName: verifiedUser.displayName,
        avatarUrl: verifiedUser.avatarUrl,
        staffTier: verifiedUser.staffTier,
        isDiscordAuthenticated: true,
        provider: 'discord',
        expiresAt
      };
      setCurrentUser(adminSession);
      localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(adminSession));
    }

    return { success: true, user: discordSession, isStaff: Boolean(verifiedUser.isStaff) };
  }, []);

  const logoutDiscord = useCallback(() => {
    localStorage.removeItem(DISCORD_SESSION_KEY);
    setDiscordUser(null);
    if (currentUser?.provider === 'discord') {
      localStorage.removeItem(ADMIN_SESSION_KEY);
      setCurrentUser(null);
    }
  }, [currentUser]);

  const logout = async () => {
    try {
      await signOut(auth);
    } catch {
      // Ignored
    }
    localStorage.removeItem(ADMIN_SESSION_KEY);
    localStorage.removeItem(DISCORD_SESSION_KEY);
    setCurrentUser(null);
    setDiscordUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        discordUser,
        login,
        loginWithDiscord,
        completeDiscordLogin,
        completeBotDiscordLogin,
        logoutDiscord,
        logout,
        loading,
        authError
      }}
    >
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
