export function Button({
  title,
  iconLeft,
  iconRight,
  href,
  variant = "soft",
  external = false,
  fullWidthOnMobile = false,
}: {
  title: string;
  iconLeft?: string;
  iconRight?: string;
  href?: string;
  variant?: "soft" | "solid";
  /** Opens href in a new tab. */
  external?: boolean;
  /** Stretches to the container width below 640px. */
  fullWidthOnMobile?: boolean;
}) {
  const content = `
      ${iconLeft ? iconLeft : ""}
      <span class="text-sm">${title}</span>
      ${iconRight ? iconRight : ""}
  `;

  const classes =
    (fullWidthOnMobile ? "w-full justify-center sm:w-fit " : "w-fit ") +
    "py-4 px-6 rounded-md flex items-center gap-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 pressable " +
    (variant === "solid"
      ? "bg-emerald-700 text-white hover:bg-emerald-800"
      : "bg-emerald-700/25 text-emerald-500 hover:bg-emerald-700/50");

  return href
    ? /* html */ `<a href="${href}" class="${classes}"${external ? ' target="_blank" rel="noopener noreferrer"' : ""}>${content}</a>`
    : /* html */ `<button type="button" class="${classes}">${content}</button>`;
}
