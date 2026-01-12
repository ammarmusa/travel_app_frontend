// JWT token utilities

export interface TokenData {
  access_token: string;
  token_type: string;
}

// Decode JWT token (without verification - just to read payload)
export function decodeJWT(token: string): any {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error("Error decoding JWT:", error);
    return null;
  }
}

// Check if token is expired
export function isTokenExpired(token: string): boolean {
  try {
    const decoded = decodeJWT(token);
    if (!decoded || !decoded.exp) {
      return true;
    }

    // exp is in seconds, Date.now() is in milliseconds
    const currentTime = Date.now() / 1000;
    return decoded.exp < currentTime;
  } catch (error) {
    return true;
  }
}

// Get user ID from token
export function getUserIdFromToken(token: string): string | null {
  try {
    const decoded = decodeJWT(token);
    return decoded?.sub || null;
  } catch (error) {
    return null;
  }
}

// Store token in localStorage
export function setToken(tokenData: TokenData): void {
  if (typeof window !== "undefined") {
    localStorage.setItem("access_token", tokenData.access_token);
    localStorage.setItem("token_type", tokenData.token_type);
  }
}

// Get token from localStorage
export function getToken(): string | null {
  if (typeof window !== "undefined") {
    return localStorage.getItem("access_token");
  }
  return null;
}

// Remove token from localStorage
export function removeToken(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem("access_token");
    localStorage.removeItem("token_type");
  }
}

// Check if user is authenticated (has valid token)
export function isAuthenticated(): boolean {
  const token = getToken();
  if (!token) {
    return false;
  }

  if (isTokenExpired(token)) {
    removeToken(); // Clean up expired token
    return false;
  }

  return true;
}
