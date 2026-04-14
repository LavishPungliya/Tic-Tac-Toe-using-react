// =============================================
// FAKE USER DATABASE
// In a real app, this would be a real server.
// For now, we store users right here in code.
// =============================================

export const USERS = [
  { id: "user_1", username: "Lavish", password: "Lavish@1" },
  { id: "user_2", username: "Aditya",   password: "Aditya213"   },
  { id: "user_3", username: "carol", password: "carol123" },
];

// Check if username + password match a real user
// Returns the user object if found, or null if not found
export function findUser(username, password) {
  return USERS.find(
    (u) => u.username === username && u.password === password
  ) || null;
}
