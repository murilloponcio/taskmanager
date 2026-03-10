export const TOKEN_COOKIE = "taskmanager_token";
const TOKEN_MAX_AGE = 60 * 60 * 24 * 7;

export function setAuthToken(token: string) {
  if (typeof document === "undefined") {
    return;
  }

  document.cookie = `${TOKEN_COOKIE}=${encodeURIComponent(token)}; path=/; max-age=${TOKEN_MAX_AGE}; samesite=lax`;
}

export function clearAuthToken() {
  if (typeof document === "undefined") {
    return;
  }

  document.cookie = `${TOKEN_COOKIE}=; path=/; max-age=0; samesite=lax`;
}

export function getAuthToken() {
  if (typeof document === "undefined") {
    return null;
  }

  const match = document.cookie
    .split("; ")
    .find((part) => part.startsWith(`${TOKEN_COOKIE}=`));

  return match ? decodeURIComponent(match.split("=")[1] ?? "") : null;
}
