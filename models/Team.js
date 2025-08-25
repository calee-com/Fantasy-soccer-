// models/team.js
import { db } from "../config/firebase.js";
import { ref, push, get, update, remove } from "firebase/database";

const TEAMS_REF = "teams";

// Create team
export async function createTeam(teamData) {
  const teamRef = ref(db, TEAMS_REF);
  const newTeamRef = await push(teamRef, teamData);
  return { id: newTeamRef.key, ...teamData };
}

// Get all teams
export async function getTeams() {
  const snapshot = await get(ref(db, TEAMS_REF));
  if (!snapshot.exists()) return [];
  const data = snapshot.val();
  return Object.keys(data).map(id => ({ id, ...data[id] }));
}

// Get team by ID
export async function getTeamById(teamId) {
  const snapshot = await get(ref(db, `${TEAMS_REF}/${teamId}`));
  return snapshot.exists() ? { id: teamId, ...snapshot.val() } : null;
}

// Update team
export async function updateTeam(teamId, updates) {
  await update(ref(db, `${TEAMS_REF}/${teamId}`), updates);
  return { id: teamId, ...updates };
}

// Delete team
export async function deleteTeam(teamId) {
  await remove(ref(db, `${TEAMS_REF}/${teamId}`));
  return true;
}
