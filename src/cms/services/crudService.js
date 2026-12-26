import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  setDoc,
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  orderBy, 
  where, 
  limit, 
  onSnapshot,
  serverTimestamp 
} from 'firebase/firestore';
import { db } from '../../services/firebase';

/**
 * Shared subscription cache (one Firestore listener per collection+options
 * or per document, refcounted). The public page previously opened duplicate
 * listeners for hero/main (Hero+Footer), profile/main (Navbar+Footer),
 * socials (FloatingSocial+AirplaneSocial) and settings/general
 * (AppearanceContext+PortfolioGate); subscribers now share one listener and
 * late subscribers immediately receive the last snapshot.
 */
const subscriptionCache = new Map();

const stableStringify = (value) => {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
  return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${stableStringify(value[k])}`).join(',')}}`;
};

const sharedSubscribe = (key, start, callback, onError) => {
  let entry = subscriptionCache.get(key);
  if (!entry) {
    entry = { listeners: new Set(), unsubscribe: null, hasData: false, lastData: undefined };
    subscriptionCache.set(key, entry);
    try {
      entry.unsubscribe = start(
      (data) => {
        entry.hasData = true;
        entry.lastData = data;
        entry.listeners.forEach((listener) => listener.onData(data));
      },
      (error) => {
        const listeners = [...entry.listeners];
        if (subscriptionCache.get(key) === entry) subscriptionCache.delete(key);
        if (entry.unsubscribe) entry.unsubscribe();
        listeners.forEach((listener) => listener.onError && listener.onError(error));
      }
      );
    } catch (error) {
      if (subscriptionCache.get(key) === entry) subscriptionCache.delete(key);
      throw error;
    }
  }
  const listener = { onData: callback, onError };
  entry.listeners.add(listener);
  if (entry.hasData) {
    const { lastData } = entry;
    queueMicrotask(() => {
      if (entry.listeners.has(listener)) callback(lastData);
    });
  }
  return () => {
    entry.listeners.delete(listener);
    if (entry.listeners.size === 0 && subscriptionCache.get(key) === entry) {
      subscriptionCache.delete(key);
      if (entry.unsubscribe) entry.unsubscribe();
    }
  };
};

/**
 * Firestore orderBy('order') silently excludes documents that lack the
 * 'order' field (the trap fixed earlier in Projects.jsx). For orderByField
 * 'order' we fetch unordered and sort client-side instead: numeric order
 * first (numeric strings like journey's "01" coerced), documents without an
 * order last, ties broken by createdAt ascending.
 */
const getCreatedAtMillis = (item) => {
  const value = item?.createdAt;
  if (!value) return Number.MAX_SAFE_INTEGER;
  if (typeof value.toMillis === 'function') return value.toMillis();
  if (typeof value.seconds === 'number') return value.seconds * 1000;
  const parsed = new Date(value).getTime();
  return Number.isNaN(parsed) ? Number.MAX_SAFE_INTEGER : parsed;
};

const numericOrder = (item) => {
  const value = item?.order;
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
};

export const sortByOrderField = (list, direction = 'asc') => {
  const dir = direction === 'desc' ? -1 : 1;
  return [...list].sort((a, b) => {
    const orderA = numericOrder(a);
    const orderB = numericOrder(b);
    if (orderA === null && orderB === null) return getCreatedAtMillis(a) - getCreatedAtMillis(b);
    if (orderA === null) return 1;
    if (orderB === null) return -1;
    if (orderA !== orderB) return (orderA - orderB) * dir;
    return getCreatedAtMillis(a) - getCreatedAtMillis(b);
  });
};

const applyClientOrder = (data, options) => {
  let result = sortByOrderField(data, options.orderDirection || 'asc');
  if (options.limitCount) result = result.slice(0, options.limitCount);
  return result;
};

/**
 * Generic CRUD Service for Firestore Collections
 */
export const crudService = {
  /**
   * Internal helper to log activity
   */
  async _logActivity(type, collectionName, id, title = '') {
    try {
      if (collectionName === 'activityLog') return; // Prevent infinite loops
      const payload = {
        type, // 'create', 'update', 'delete', 'set'
        collectionName,
        documentId: id,
        title: title || `${type} in ${collectionName}`,
        timestamp: serverTimestamp(),
      };
      await addDoc(collection(db, 'activityLog'), payload);
      
      // Dispatch global event so DashboardContext can refetch counts, activity, and tasks automatically
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('dashboard-update'));
      }
    } catch (error) {
      console.warn('Failed to log activity, non-fatal:', error);
    }
  },

  /**
   * Get total count of documents in a collection efficiently
   */
  async getCollectionCounts(collectionsArray) {
    try {
      const counts = {};
      const { getCountFromServer } = await import('firebase/firestore');
      
      const promises = collectionsArray.map(async (colName) => {
        try {
          const snapshot = await getCountFromServer(collection(db, colName));
          counts[colName] = snapshot.data().count;
        } catch {
          counts[colName] = 0; // fallback if collection is missing/permission denied
        }
      });
      await Promise.all(promises);
      return counts;
    } catch (error) {
      console.error('Error fetching counts:', error);
      throw error;
    }
  },

  /**
   * Fetch all documents from a collection, with optional ordering and filtering.
   * @param {string} collectionName 
   * @param {Object} options - { orderByField, orderDirection, filters, limitCount }
   */
  async getAll(collectionName, options = {}) {
    try {
      let q = collection(db, collectionName);
      
      if (options.filters && Array.isArray(options.filters)) {
        options.filters.forEach(f => {
          q = query(q, where(f.field, f.operator, f.value));
        });
      }
      
      const clientOrder = options.orderByField === 'order';
      if (options.orderByField && !clientOrder) {
        q = query(q, orderBy(options.orderByField, options.orderDirection || 'desc'));
      }

      if (options.limitCount && !clientOrder) {
        q = query(q, limit(options.limitCount));
      }

      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      return clientOrder ? applyClientOrder(data, options) : data;
    } catch (error) {
      console.error(`Error fetching from ${collectionName}:`, error);
      throw error;
    }
  },

  /**
   * Get a single document by ID
   */
  async getOne(collectionName, id) {
    try {
      const docRef = doc(db, collectionName, id);
      const snapshot = await getDoc(docRef);
      if (snapshot.exists()) {
        return { id: snapshot.id, ...snapshot.data() };
      }
      return null;
    } catch (error) {
      console.error(`Error fetching document ${id} from ${collectionName}:`, error);
      throw error;
    }
  },

  /**
   * Create a new document in a collection
   */
  async create(collectionName, data) {
    try {
      const payload = { ...data, createdAt: serverTimestamp() };
      const docRef = await addDoc(collection(db, collectionName), payload);
      const title = data.title || data.name || data.label || 'New item';
      await this._logActivity('create', collectionName, docRef.id, `Created ${title}`);
      return { id: docRef.id, ...payload };
    } catch (error) {
      console.error(`Error creating document in ${collectionName}:`, error);
      throw error;
    }
  },

  /**
   * Set a document with a specific ID (creates if not exists, overwrites if exists)
   */
  async set(collectionName, id, data) {
    try {
      const payload = { ...data, updatedAt: serverTimestamp() };
      const docRef = doc(db, collectionName, id);
      await setDoc(docRef, payload, { merge: true });
      const title = data.title || data.name || data.label || 'Item';
      await this._logActivity('update', collectionName, id, `Updated ${title}`);
      return { id, ...payload };
    } catch (error) {
      console.error(`Error setting document ${id} in ${collectionName}:`, error);
      throw error;
    }
  },

  /**
   * Update an existing document
   */
  async update(collectionName, id, data) {
    try {
      const payload = { ...data, updatedAt: serverTimestamp() };
      const docRef = doc(db, collectionName, id);
      await updateDoc(docRef, payload);
      const title = data.title || data.name || data.label || 'Item';
      await this._logActivity('update', collectionName, id, `Updated ${title}`);
      return { id, ...payload };
    } catch (error) {
      console.error(`Error updating document ${id} in ${collectionName}:`, error);
      throw error;
    }
  },

  /**
   * Delete a document
   */
  async delete(collectionName, id) {
    try {
      const docRef = doc(db, collectionName, id);
      
      // Try to get document title before deleting if possible, for better logs
      let title = 'Item';
      try {
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          const d = snap.data();
          title = d.title || d.name || d.label || 'Item';
        }
      } catch { /* ignore: keep fallback */ }

      await deleteDoc(docRef);
      await this._logActivity('delete', collectionName, id, `Deleted ${title}`);
      return id;
    } catch (error) {
      console.error(`Error deleting document ${id} from ${collectionName}:`, error);
      throw error;
    }
  },

  subscribe(collectionName, callback, onError, options = {}) {
    const key = `collection:${collectionName}:${stableStringify(options)}`;
    return sharedSubscribe(key, (onData, onErr) => {
      let q = collection(db, collectionName);

      if (options.filters && Array.isArray(options.filters)) {
        options.filters.forEach(f => {
          q = query(q, where(f.field, f.operator, f.value));
        });
      }

      const clientOrder = options.orderByField === 'order';
      if (options.orderByField && !clientOrder) {
        q = query(q, orderBy(options.orderByField, options.orderDirection || 'desc'));
      }

      if (options.limitCount && !clientOrder) {
        q = query(q, limit(options.limitCount));
      }

      return onSnapshot(q, (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        onData(clientOrder ? applyClientOrder(data, options) : data);
      }, (error) => {
        console.error(`Realtime subscription error for ${collectionName}:`, error);
        onErr(error);
      });
    }, callback, onError);
  },

  /**
   * Subscribe to real-time updates for a single document
   */
  subscribeOne(collectionName, id, callback, onError) {
    const key = `doc:${collectionName}/${id}`;
    return sharedSubscribe(key, (onData, onErr) => {
      const docRef = doc(db, collectionName, id);
      return onSnapshot(docRef, (snapshot) => {
        onData(snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null);
      }, (error) => {
        console.error(`Realtime subscription error for ${collectionName}/${id}:`, error);
        onErr(error);
      });
    }, callback, onError);
  }
};
