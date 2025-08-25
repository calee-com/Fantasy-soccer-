// models/index.js
import { initializeApp } from "firebase/app";
import { getDatabase, ref, set, get, update, remove, push } from "firebase/database";

// ✅ Firebase config (replace with your project config)
const firebaseConfig = {
  apiKey: "AIzaSyDMGqW6WH0ErWrvEyTUMnDVtvutP6eD2K0",
  authDomain: "f-game-252a2.firebaseapp.com",
  projectId: "f-game-252a2",
  storageBucket: "f-game-252a2.firebasestorage.app",
  messagingSenderId: "456254688337",
  appId: "1:456254688337:web:091a7517432dce4a8b7c70",
  measurementId: "G-KEPGNM005T"
};

// ✅ Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// ================== DATA MODELS ================== //
// These are just structured helpers to make CRUD cleaner

// Users
const User = {
  create: (userId, data) => set(ref(db, `users/${userId}`), data),
  get: (userId) => get(ref(db, `users/${userId}`)),
  update: (userId, data) => update(ref(db, `users/${userId}`), data),
  delete: (userId) => remove(ref(db, `users/${userId}`))
};

// Wallet
const Wallet = {
  create: (userId, data) => set(ref(db, `wallets/${userId}`), data),
  get: (userId) => get(ref(db, `wallets/${userId}`)),
  update: (userId, data) => update(ref(db, `wallets/${userId}`), data)
};

// Transactions
const Txn = {
  create: (txnId, data) => set(ref(db, `transactions/${txnId}`), data),
  get: (txnId) => get(ref(db, `transactions/${txnId}`)),
  listByUser: (userId) => get(ref(db, `transactions`)).then(snap => {
    if (!snap.exists()) return [];
    return Object.values(snap.val()).filter(tx => tx.user_id === userId);
  })
};

// Contests
const Contest = {
  create: (contestId, data) => set(ref(db, `contests/${contestId}`), data),
  get: (contestId) => get(ref(db, `contests/${contestId}`)),
  update: (contestId, data) => update(ref(db, `contests/${contestId}`), data)
};

// Entries
const Entry = {
  add: (contestId, entryData) => {
    const entryRef = push(ref(db, `entries/${contestId}`));
    return set(entryRef, entryData);
  },
  listByContest: (contestId) => get(ref(db, `entries/${contestId}`))
};

// Players
const Player = {
  create: (playerId, data) => set(ref(db, `players/${playerId}`), data),
  get: (playerId) => get(ref(db, `players/${playerId}`)),
  update: (playerId, data) => update(ref(db, `players/${playerId}`), data)
};

// Payouts
const Payout = {
  create: (payoutId, data) => set(ref(db, `payouts/${payoutId}`), data),
  get: (payoutId) => get(ref(db, `payouts/${payoutId}`)),
  listByUser: (userId) => get(ref(db, `payouts`)).then(snap => {
    if (!snap.exists()) return [];
    return Object.values(snap.val()).filter(po => po.user_id === userId);
  })
};

// Export all
export {
  db,
  User,
  Wallet,
  Txn,
  Contest,
  Entry,
  Player,
  Payout
};
