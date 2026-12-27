import { getAuth } from 'firebase/auth';
import { app } from './firebase';

// Split out of firebase.js so the Auth SDK (~88 kB chunk) is not in the
// visitor preload path: only auth routes (login / forgot-password /
// admin) import this module, and useAuth loads it dynamically.
export const auth = getAuth(app);
