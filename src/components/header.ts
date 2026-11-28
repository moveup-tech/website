import Logo from "../assets/logo/dark.svg";
const themeOptions = [
  { value: "light", label: "Tema claro", icon: "sun" },
  { value: "dark", label: "Tema escuro", icon: "moon" },
  { value: "system", label: "Tema do sistema", icon: "monitor" },
];

/** Segmented light/dark/system control; rendered once per breakpoint. */
function ThemeSwitch(display: string, labelling: string) {
  const options = themeOptions
    .map(
      ({ value, label, icon }) => /* html */ `
        <button type="button" role="radio" data-theme-value="${value}" aria-checked="false" tabindex="-1" aria-label="${label}" title="${label}" class="relative z-10 grid h-9 w-9 place-items-center rounded-full text-zinc-400 outline-none pressable hover:text-white aria-checked:text-white focus-visible:ring-2 focus-visible:ring-emerald-400">
          <i data-lucide="${icon}" class="h-4 w-4" aria-hidden="true"></i>
        </button>`,
    )
    .join("");

  return /* html */ `
    <div class="theme-switch relative ${display} items-center rounded-full border border-white/10 bg-white/5 p-1" role="radiogroup" ${labelling} data-active="system">
      <span class="theme-switch-indicator pointer-events-none absolute left-1 top-1 h-9 w-9 rounded-full bg-zinc-700" aria-hidden="true"></span>
      ${options}
    </div>
  `;
}

export function Header() {
  const sections = [
    { href: "#home", label: "Início" },
    { href: "#process", label: "Método" },
    { href: "#services", label: "Serviços" },
    { href: "#testimonials", label: "Depoimentos" },
    { href: "#contact", label: "Contato" },
  ];

  const desktopLinks = sections
    .map(
      ({ href, label }) =>
        `<li><a href="${href}" data-section-link="${href.slice(1)}" class="text-zinc-300 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-400 aria-[current=location]:text-emerald-400">${label}</a></li>`,
    )
    .join("");

  const mobileLinks = sections
    .map(
      ({ href, label }) =>
        `<li><a href="${href}" data-section-link="${href.slice(1)}" class="mobile-menu-link flex min-h-12 items-center border-b border-zinc-700/60 py-3 text-zinc-300 transition-colors last:border-b-0 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-emerald-400 aria-[current=location]:text-emerald-400">${label}</a></li>`,
    )
    .join("");

  return /* html */ `
    <header class="site-header fixed left-0 top-0 z-50 w-full">
      <nav class="relative mx-auto flex w-full max-w-7xl items-center justify-between gap-3 p-4 sm:p-6" aria-label="Navegação principal">
        <a href="#home" aria-label="Ir para o início">
          <img src="${Logo}" alt="Move Up Tecnologia" class="h-auto w-40 opacity-85 transition-opacity hover:opacity-100 sm:w-52">
        </a>
        <ul class="hidden items-center gap-4 text-sm text-black dark:text-white xl:flex">
          ${desktopLinks}
        </ul>
        ${ThemeSwitch("hidden xl:inline-flex", 'aria-label="Tema"')}
        <button type="button" class="mobile-menu-trigger ml-auto inline-flex h-12 w-12 items-center justify-center rounded-md text-zinc-300 outline-none pressable hover:bg-white/5 hover:text-white focus-visible:ring-2 focus-visible:ring-emerald-400 xl:hidden" aria-expanded="false" aria-controls="mobile-navigation" aria-label="Abrir menu">
          <i data-lucide="menu" class="menu-open-icon h-6 w-6" aria-hidden="true"></i>
          <i data-lucide="x" class="menu-close-icon hidden h-6 w-6" aria-hidden="true"></i>
        </button>
      </nav>
      <div id="mobile-navigation" class="mobile-menu xl:hidden" aria-hidden="true" inert>
        <div class="mx-auto max-w-7xl px-4 py-3 sm:px-6">
          <ul class="flex flex-col" aria-label="Navegação mobile">
            ${mobileLinks}
          </ul>
          <div class="flex min-h-14 items-center justify-between gap-4 border-t border-zinc-700/60 pt-3">
            <span id="mobile-theme-label" class="text-sm text-zinc-400">Tema</span>
            ${ThemeSwitch("inline-flex", 'aria-labelledby="mobile-theme-label"')}
          </div>
        </div>
      </div>
    </header>
  `;
}
