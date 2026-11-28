import { strapi } from "../../../libs/strapi";

export type PromotionImage = {
  id: number;
  url: string;
  alternativeText: string | null;
  width: number;
  height: number;
};

export type Promotion = {
  id: number;
  documentId: string;
  title: string;
  titleHighlight?: string | null;
  leadHighlight?: string | null;
  lead?: string | null;
  /** One benefit per line. */
  items?: string | null;
  note?: string | null;
  ctaLabel: string;
  ctaUrl: string;
  image?: PromotionImage | null;
  startsAt?: string | null;
  endsAt?: string | null;
  publishedAt: string;
};

/**
 * Most recently published promotion whose window (startsAt/endsAt, both
 * optional) contains the current moment. Resolves to null when none is active.
 */
export const getActivePromotion = async (): Promise<Promotion | null> => {
  const now = new Date().toISOString();
  const params = new URLSearchParams({
    "filters[$and][0][$or][0][startsAt][$null]": "true",
    "filters[$and][0][$or][1][startsAt][$lte]": now,
    "filters[$and][1][$or][0][endsAt][$null]": "true",
    "filters[$and][1][$or][1][endsAt][$gte]": now,
    "sort[0]": "publishedAt:desc",
    "pagination[pageSize]": "1",
    "populate[image]": "true",
  });

  const response = await strapi.get<{ data: Promotion[] }>(
    `/promotions?${params}`,
  );

  return response.data.data[0] ?? null;
};
