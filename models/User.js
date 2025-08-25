// models/user.js
import { getDatabase, ref, set, get, child, update } from "firebase/database";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";

// Create a new user
export async function createUser(userData) {
  const db = getDatabase();
  const userId = uuidv4();

  let passwordHash = null;
  if (userData.password) {
    const salt = await bcrypt.genSalt(10);
    passwordHash = await bcrypt.hash(userData.password, salt);
  }

  const userRef = ref(db, `users/${userId}`);
  await set(userRef, {
    id: userId,
    phone: userData.phone,
    email: userData.email || null,
    username: userData.username || null,
    password_hash: passwordHash,
    kyc_tier: 0,
    status: "active",
    dob: userData.dob || null,
    id_number: userData.id_number || null,
    selfie_url: userData.selfie_url || null,
    createdAt: Date.now()
  });

  return { id: userId, ...userData };
}

// Get user by ID
export async function getUserById(userId) {
  const db = getDatabase();
  const snapshot = await get(child(ref(db), `users/${userId}`));
  return snapshot.exists() ? snapshot.val() : null;
}

// Get user by phone
export async function getUserByPhone(phone) {
  const db = getDatabase();
  const snapshot = await get(ref(db, "users"));
  if (snapshot.exists()) {
    const users = snapshot.val();
    for (let id in users) {
      if (users[id].phone === phone) {
        return users[id];
      }
    }
  }
  return null;
}

// Validate user password
export async function validatePassword(user, password) {
  if (!user.password_hash) return false;
  return await bcrypt.compare(password, user.password_hash);
}

// Update user
export async function updateUser(userId, updates) {
  const db = getDatabase();
  const userRef = ref(db, `users/${userId}`);
  await update(userRef, updates);
  return true;
}
