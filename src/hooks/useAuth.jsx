import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

const AuthContext = createContext(null);

// The Firebase Auth SDK is loaded lazily and only on auth routes
// (/login, /forgot-password, /admin/*) or when login/logout is invoked,
// so public visitors never download it. Behavior on those routes is
// unchanged: a single onAuthStateChanged listener for the whole app.
const isAuthRoute = (pathname) =>
  pathname.startsWith('/admin') ||
  pathname === '/login' ||
  pathname === '/forgot-password';

let authModulePromise = null;
const loadAuth = () => {
  if (!authModulePromise) {
    authModulePromise = Promise.all([
      import('../services/firebaseAuth'),
      import('firebase/auth'),
    ]).then(([{ auth }, authFns]) => ({ auth, ...authFns }));
  }
  return authModulePromise;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const location = useLocation();
  const listenerStartedRef = useRef(false);
  const unsubscribeRef = useRef(null);

  useEffect(() => {
    if (listenerStartedRef.current || !isAuthRoute(location.pathname)) return;
    listenerStartedRef.current = true;
    loadAuth()
      .then(({ auth, onAuthStateChanged }) => {
        unsubscribeRef.current = onAuthStateChanged(auth, (currentUser) => {
          setUser(currentUser);
          setIsEmailVerified(currentUser?.emailVerified || false);
          setLoading(false);
        });
      })
      .catch(() => setLoading(false));
  }, [location.pathname]);

  useEffect(() => () => {
    if (unsubscribeRef.current) unsubscribeRef.current();
  }, []);

  const refreshUser = async () => {
    const { auth } = await loadAuth();
    if (auth.currentUser) {
      await auth.currentUser.reload();
      setIsEmailVerified(auth.currentUser.emailVerified);
      setUser(auth.currentUser);
    }
  };

  const login = async (email, password) => {
    const { auth, signInWithEmailAndPassword } = await loadAuth();
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  };

  const logout = async () => {
    const { auth, signOut } = await loadAuth();
    await signOut(auth);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser, isEmailVerified }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
