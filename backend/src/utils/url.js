/** Strip trailing slashes so CORS origins and redirect URLs match browser values exactly. */
export const normalizeBaseUrl = (url, fallback = "") => {
  const value = (url || fallback).trim();
  return value.replace(/\/+$/, "");
};

export const getClientUrl = () =>
  normalizeBaseUrl(process.env.CLIENT_URL, "http://localhost:5173");

/** CLIENT_URL plus www / non-www variant for browser CORS and OAuth redirects. */
export const getAllowedClientOrigins = () => {
  const origins = new Set([getClientUrl()]);

  try {
    const parsed = new URL(getClientUrl());
    const { protocol, hostname, port } = parsed;
    const portSuffix = port ? `:${port}` : "";

    if (hostname.startsWith("www.")) {
      origins.add(normalizeBaseUrl(`${protocol}//${hostname.slice(4)}${portSuffix}`));
    } else {
      origins.add(normalizeBaseUrl(`${protocol}//www.${hostname}${portSuffix}`));
    }
  } catch {
    // ignore invalid CLIENT_URL
  }

  return origins;
};

export const getApiUrl = () =>
  normalizeBaseUrl(
    process.env.API_URL,
    `http://localhost:${process.env.PORT || 5000}`
  );
