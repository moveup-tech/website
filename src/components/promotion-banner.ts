import { createIcons, icons } from "lucide";

import {
  getActivePromotion,
  type Promotion,
} from "../http/requests/strapi/promotions";
import { escapeHtml } from "../libs/html";
import { getStrapiMediaUrl } from "../libs/strapi";
import { Button } from "./button";

const DISMISSED_PREFIX = "moveup-promo-dismissed:";
const OPEN_DELAY_MS = 700;

const isDismissed = (id: string) => {
  try {
    return localStorage.getItem(DISMISSED_PREFIX + id) === "true";
  } catch {
    return false;
  }
};

const markDismissed = (id: string) => {
  try {
    localStorage.setItem(DISMISSED_PREFIX + id, "true");
  } catch {
    // Storage blocked (private mode, policy): the banner just closes for now.
  }
};

/** Accepts in-page anchors, site-relative paths and http(s) URLs only. */
const resolveCta = (value: string) => {
  const raw = value.trim();
  if (raw.startsWith("#") || (raw.startsWith("/") && !raw.startsWith("//"))) {
    return { href: raw, external: false };
  }

  try {
    const url = new URL(raw);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return { href: url.href, external: url.origin !== window.location.origin };
  } catch {
    return null;
  }
};

/** Wraps the first occurrence of `highlight` in the title, or appends it. */
const renderTitle = (title: string, highlight?: string | null) => {
  const mark = (text: string) =>
    `<span class="text-emerald-400">${escapeHtml(text)}</span>`;
  const accent = highlight?.trim();

  if (!accent) return escapeHtml(title);

  const index = title.indexOf(accent);
  if (index === -1) return `${escapeHtml(title)} ${mark(accent)}`;

  return (
    escapeHtml(title.slice(0, index)) +
    mark(accent) +
    escapeHtml(title.slice(index + accent.length))
  );
};

const toItems = (value?: string | null) =>
  (value ?? "")
    .split("\n")
    .map((line) => line.replace(/^\s*[-•*]\s*/, "").trim())
    .filter(Boolean);

function PromotionBanner(promotion: Promotion, cta: { href: string; external: boolean }) {
  const items = toItems(promotion.items);
  const note = promotion.note?.trim();
  const hasDetails = items.length > 0 || Boolean(note);
  const hasLead = Boolean(
    promotion.leadHighlight?.trim() || promotion.lead?.trim(),
  );
  // Below lg the banner opens compact: lead and details sit behind a toggle.
  const collapsible = [
    hasLead && "promotion-banner-lead",
    hasDetails && "promotion-banner-details",
  ]
    .filter(Boolean)
    .join(" ");
  const imageUrl = getStrapiMediaUrl(promotion.image?.url || "");
  const hasImage = Boolean(imageUrl);

  // Column 1 holds the image when present; the text columns shift right.
  const grid = hasImage
    ? hasDetails
      ? "lg:grid-cols-[10rem_minmax(0,0.8fr)_minmax(0,1.2fr)]"
      : "lg:grid-cols-[10rem_minmax(0,1fr)]"
    : hasDetails
      ? "lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]"
      : "";
  const textCol = hasImage ? "lg:col-start-2" : "lg:col-start-1";
  const detailsCol = hasImage ? "lg:col-start-3" : "lg:col-start-2";

  const lead = hasLead
      ? /* html */ `
        <p id="promotion-banner-lead" class="promotion-banner-extra mt-3 max-w-md text-sm leading-6 text-zinc-400 lg:text-base lg:leading-7">
          ${promotion.leadHighlight?.trim() ? `<strong class="font-semibold text-white">${escapeHtml(promotion.leadHighlight.trim())}</strong> ` : ""}${escapeHtml(promotion.lead?.trim() ?? "")}
        </p>`
      : "";

  const list = items.length
    ? /* html */ `
      <ul class="grid border-t border-zinc-800 sm:grid-cols-2 sm:gap-x-8" aria-label="${escapeHtml(promotion.title)}">
        ${items
          .map(
            (item) => /* html */ `
          <li class="flex items-start gap-3 border-b border-zinc-800 py-2.5 sm:py-3">
            <i data-lucide="check" class="mt-1 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true"></i>
            <span class="text-sm leading-6 text-zinc-300">${escapeHtml(item)}</span>
          </li>`,
          )
          .join("")}
      </ul>`
    : "";

  return /* html */ `
    <aside id="promotion-banner" class="promotion-banner fixed inset-x-0 bottom-0 z-40 border-t border-zinc-800 bg-zinc-950 text-white" aria-labelledby="promotion-banner-title" hidden>
      <div class="promotion-banner-body relative mx-auto grid w-full max-w-7xl overflow-y-auto px-4 pt-4 sm:px-6 sm:pt-5 ${grid} lg:gap-x-12 lg:py-8">
        <button type="button" data-promo-close class="pressable absolute right-2 top-2 z-10 grid h-11 w-11 place-items-center rounded-md text-zinc-400 hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 sm:right-4 lg:top-4" aria-label="Fechar promoção">
          <i data-lucide="x" class="h-5 w-5" aria-hidden="true"></i>
        </button>

        ${
          hasImage
            ? `<img src="${escapeHtml(imageUrl)}" alt="${escapeHtml(promotion.image?.alternativeText || "")}" width="${promotion.image?.width || 320}" height="${promotion.image?.height || 400}" class="hidden aspect-[4/5] w-full self-center border border-zinc-800 object-cover lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:block" loading="lazy" />`
            : ""
        }

        <div class="pr-12 ${textCol} lg:row-start-1 lg:pr-0">
          <h2 id="promotion-banner-title" class="text-xl font-bold leading-[1.15] tracking-[-0.03em] text-balance sm:text-2xl lg:text-3xl lg:leading-[1.1]">
            ${renderTitle(promotion.title, promotion.titleHighlight)}
          </h2>
          ${
            collapsible
              ? /* html */ `
          <button type="button" data-promo-toggle aria-expanded="false" aria-controls="${collapsible}" class="mt-1 -ml-1 inline-flex min-h-11 items-center gap-1.5 px-1 text-sm font-medium text-zinc-300 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 lg:hidden">
            <span data-promo-toggle-label>Ver detalhes</span>
            <i data-lucide="chevron-down" class="promotion-banner-chevron h-4 w-4 text-emerald-400" aria-hidden="true"></i>
          </button>`
              : ""
          }
          ${lead}
        </div>

        ${
          hasDetails
            ? /* html */ `
          <div id="promotion-banner-details" class="promotion-banner-extra mt-4 ${detailsCol} lg:row-span-2 lg:row-start-1 lg:mt-0 lg:pr-12">
            ${list}
            ${note ? `<p class="mt-3 text-sm leading-6 text-zinc-400">${escapeHtml(note)}</p>` : ""}
          </div>`
            : ""
        }

        <div class="sticky bottom-0 -mx-4 mt-2 flex flex-col items-stretch gap-1 border-t border-zinc-800 bg-zinc-950 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 sm:pb-[calc(1rem+env(safe-area-inset-bottom))] sm:pt-4 sm:-mx-6 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6 sm:gap-y-0 sm:px-6 lg:static ${textCol} lg:row-start-2 lg:mx-0 lg:mt-6 lg:self-end lg:border-t-0 lg:p-0">
          <span data-promo-cta class="block sm:inline-block">${Button({ title: escapeHtml(promotion.ctaLabel), href: escapeHtml(cta.href), external: cta.external, variant: "solid", fullWidthOnMobile: true })}</span>
          <button type="button" data-promo-dismiss class="min-h-11 self-center text-sm sm:self-auto text-zinc-400 underline decoration-zinc-700 underline-offset-4 transition-colors hover:text-white hover:decoration-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-400">
            Não mostrar esta promoção de novo
          </button>
        </div>
      </div>
    </aside>
  `;
}

/**
 * Fetches the active promotion from Strapi and opens it as a banner, unless
 * the visitor chose "Não mostrar novamente" for that promotion. The opt-out is
 * stored per promotion, so a new campaign shows up again. Closing any other
 * way (X, Esc, CTA) only hides it for the current page view. No active
 * promotion, invalid CTA or a failed request: no banner.
 */
export async function loadPromotionBanner() {
  const startedAt = performance.now();

  let promotion: Promotion | null;
  try {
    promotion = await getActivePromotion();
  } catch {
    return;
  }

  if (!promotion?.title?.trim() || !promotion.ctaLabel?.trim()) return;
  if (isDismissed(promotion.documentId)) return;

  const cta = resolveCta(promotion.ctaUrl || "");
  if (!cta) return;

  document
    .querySelector("#app")
    ?.insertAdjacentHTML("beforeend", PromotionBanner(promotion, cta));
  const banner = document.querySelector<HTMLElement>("#promotion-banner");
  if (!banner) return;

  createIcons({ icons, root: banner });

  const close = (forever: boolean) => {
    if (forever) markDismissed(promotion.documentId);

    const hadFocus = banner.contains(document.activeElement);
    banner.classList.remove("is-open");
    banner.addEventListener("transitionend", () => banner.remove(), {
      once: true,
    });
    // Fallback when no transition runs (reduced motion, hidden tab).
    window.setTimeout(() => banner.remove(), 400);
    if (hadFocus) document.querySelector<HTMLElement>("main")?.focus();
  };

  banner
    .querySelector("[data-promo-close]")
    ?.addEventListener("click", () => close(false));
  banner
    .querySelector("[data-promo-dismiss]")
    ?.addEventListener("click", () => close(true));
  banner
    .querySelector("[data-promo-cta] a")
    ?.addEventListener("click", () => close(false));

  const toggle = banner.querySelector<HTMLButtonElement>("[data-promo-toggle]");
  toggle?.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(expanded));
    banner.classList.toggle("is-expanded", expanded);
    const label = toggle.querySelector("[data-promo-toggle-label]");
    if (label) label.textContent = expanded ? "Ocultar detalhes" : "Ver detalhes";
  });

  banner.addEventListener("keydown", (event) => {
    if (event.key === "Escape") close(false);
  });

  banner.hidden = false;
  // Let the hero entrance land first, then slide the banner in.
  const wait = Math.max(0, OPEN_DELAY_MS - (performance.now() - startedAt));
  window.setTimeout(() => {
    window.requestAnimationFrame(() => banner.classList.add("is-open"));
  }, wait);
}
