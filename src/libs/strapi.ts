import axios from "axios";

export const strapi = axios.create({
  baseURL: import.meta.env.STRAPI_API_URL!,
  timeout: 10_000,
  headers: {
    Authorization: `Bearer ${import.meta.env.STRAPI_API_TOKEN!}`,
  },
});

/** Resolves a Strapi media path (e.g. /uploads/x.png) to an absolute URL. */
export const getStrapiMediaUrl = (path: string) => {
  if (!path) return "";

  try {
    return new URL(path, strapi.defaults.baseURL).href;
  } catch {
    return "";
  }
};
