"use client";

import { defaultUsers } from "@/data/auth";

const FALLBACK_USERS_KEY = "system-mosque-fallback-users";

export function getStoredFallbackUsers() {
  if (typeof window === "undefined") {
    return [];
  }

  const rawUsers = window.localStorage.getItem(FALLBACK_USERS_KEY);

  if (!rawUsers) {
    return [];
  }

  try {
    return JSON.parse(rawUsers);
  } catch {
    window.localStorage.removeItem(FALLBACK_USERS_KEY);
    return [];
  }
}

export function getFallbackUsers() {
  return [...defaultUsers, ...getStoredFallbackUsers()];
}

export function createFallbackUser(payload) {
  const users = getFallbackUsers();
  const usernameExists = users.some((user) => user.username === payload.username);
  const emailExists = users.some((user) => user.email === payload.email);

  if (usernameExists) {
    throw new Error("Username sudah digunakan.");
  }

  if (emailExists) {
    throw new Error("Email sudah digunakan.");
  }

  const user = {
    id: Date.now(),
    name: payload.name,
    username: payload.username,
    email: payload.email,
    password: payload.password,
    role: payload.role,
    status: "Aktif",
  };
  const storedUsers = getStoredFallbackUsers();

  window.localStorage.setItem(
    FALLBACK_USERS_KEY,
    JSON.stringify([user, ...storedUsers]),
  );

  return user;
}

export function updateFallbackUser(id, payload) {
  const users = getFallbackUsers();
  const targetUser = users.find((user) => String(user.id) === String(id));

  if (!targetUser) {
    throw new Error("User tidak ditemukan.");
  }

  const usernameExists = users.some(
    (user) =>
      String(user.id) !== String(id) && user.username === payload.username,
  );
  const emailExists = users.some(
    (user) => String(user.id) !== String(id) && user.email === payload.email,
  );

  if (usernameExists) {
    throw new Error("Username sudah digunakan.");
  }

  if (emailExists) {
    throw new Error("Email sudah digunakan.");
  }

  const updatedUser = {
    ...targetUser,
    name: payload.name,
    username: payload.username,
    email: payload.email,
    role: payload.role,
    status: payload.status,
    password: payload.password || targetUser.password,
  };
  const storedUsers = getStoredFallbackUsers();
  const nextStoredUsers = storedUsers.map((user) =>
    String(user.id) === String(id) ? updatedUser : user,
  );

  window.localStorage.setItem(
    FALLBACK_USERS_KEY,
    JSON.stringify(nextStoredUsers),
  );

  return updatedUser;
}

export function deleteFallbackUser(id) {
  const targetUser = getFallbackUsers().find(
    (user) => String(user.id) === String(id),
  );

  if (!targetUser) {
    throw new Error("User tidak ditemukan.");
  }

  if (targetUser.role === "Super Admin") {
    throw new Error(
      "Super admin default tidak bisa dihapus di mode development.",
    );
  }

  const storedUsers = getStoredFallbackUsers();
  const nextStoredUsers = storedUsers.filter(
    (user) => String(user.id) !== String(id),
  );

  window.localStorage.setItem(
    FALLBACK_USERS_KEY,
    JSON.stringify(nextStoredUsers),
  );
}

export function authenticateFallbackUser(username, password) {
  return getFallbackUsers().find(
    (user) => user.username === username && user.password === password,
  );
}
