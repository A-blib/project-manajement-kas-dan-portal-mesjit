export const SESSION_KEY = "system-mosque-session";

export function getStoredSession() {
  if (typeof window === "undefined") {
    return null;
  }

  const rawSession = window.localStorage.getItem(SESSION_KEY);

  if (!rawSession) {
    return null;
  }

  try {
    return JSON.parse(rawSession);
  } catch {
    window.localStorage.removeItem(SESSION_KEY);
    return null;
  }
}

export function storeSession(user) {
  window.localStorage.setItem(
    SESSION_KEY,
    JSON.stringify({
      id: user.id,
      name: user.name,
      username: user.username,
      role: user.role,
      status: user.status,
    }),
  );
}

export function clearSession() {
  window.localStorage.removeItem(SESSION_KEY);
}
