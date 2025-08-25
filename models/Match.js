// models/match.js
import { db } from "../config/firebase.js";
import { ref, push, get, update, remove } from "firebase/database";

/**
 * Match Model
 * Each match represents a real-world soccer game
 * Structure:
 * {
 *   homeTeam: "Manchester United",
 *   awayTeam: "Chelsea",
 *   date: "2025-08-21T18:00:00Z",
 *   status: "upcoming" | "live" | "finished",
 *   score: { home: 0, away: 0 },
 *   players: {
 *      playerId: {
 *         name: "Cristiano Ronaldo",
 *         team: "home",
 *         goals: 0,
 *         assists: 0,
 *         yellowCards: 0,
 *         redCards: 0,
 *         rating: 0
 *      }
 *   }
 * }
 */

const MATCHES_REF = ref(db, "matches");

/**
 * Create a new match
 */
export const createMatch = async (matchData) => {
  const newMatchRef = await push(MATCHES_REF, {
    ...matchData,
    status: matchData.status || "upcoming",
    score: matchData.score || { home: 0, away: 0 },
    players: matchData.players || {}
  });
  return newMatchRef.key;
};

/**
 * Get all matches
 */
export const getMatches = async () => {
  const snapshot = await get(MATCHES_REF);
  return snapshot.exists() ? snapshot.val() : {};
};

/**
 * Get a single match by ID
 */
export const getMatchById = async (matchId) => {
  const snapshot = await get(ref(db, `matches/${matchId}`));
  return snapshot.exists() ? snapshot.val() : null;
};

/**
 * Update a match
 */
export const updateMatch = async (matchId, updates) => {
  await update(ref(db, `matches/${matchId}`), updates);
};

/**
 * Delete a match
 */
export const deleteMatch = async (matchId) => {
  await remove(ref(db, `matches/${matchId}`));
};

export default {
  createMatch,
  getMatches,
  getMatchById,
  updateMatch,
  deleteMatch
};
