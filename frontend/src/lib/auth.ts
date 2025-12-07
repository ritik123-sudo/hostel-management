// frontend/src/lib/auth.ts
export function getAccessToken() {
  return sessionStorage.getItem("accessToken");
}

export function setAccessToken(token: string) {
  sessionStorage.setItem("accessToken", token);
}

export function clearAccessToken() {
  sessionStorage.removeItem("accessToken");
}

export function authFetch(url: string, opts: RequestInit = {}) {
  const token = getAccessToken();
  const headers = (opts.headers ? opts.headers as Record<string,string> : {});
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return fetch(url, {
    credentials: "include", // ensures cookies (refresh) are sent
    ...opts,
    headers,
  });
}
