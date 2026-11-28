import { icons, createIcons } from "lucide";

import { router } from "./routes";
import { motionAllowed, reveal } from "./libs/motion";
import { loadPromotionBanner } from "./components/promotion-banner";

router.resolve();

createIcons({ icons });

type ThemePreference = "light" | "dark" | "system";

function setupTheme() {
  const switchers = Array.from(
    document.querySelectorAll<HTMLElement>(".theme-switch"),
  );
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
  const themeColor = document.querySelector<HTMLMetaElement>(
    'meta[name="theme-color"]',
  );

  if (!switchers.length) return;

  const getPreference = (): ThemePreference => {
    const stored = localStorage.getItem("moveup-theme");
    return stored === "light" || stored === "dark" ? stored : "system";
  };

  const applyTheme = (preference: ThemePreference) => {
    const dark =
      preference === "dark" ||
      (preference === "system" && systemTheme.matches);

    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.dataset.theme = preference;
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
    themeColor?.setAttribute("content", dark ? "#09090b" : "#ffffff");

    switchers.forEach((switcher) => {
      switcher.dataset.active = preference;
      switcher
        .querySelectorAll<HTMLButtonElement>("[data-theme-value]")
        .forEach((option) => {
          const checked = option.dataset.themeValue === preference;
          option.setAttribute("aria-checked", String(checked));
          option.tabIndex = checked ? 0 : -1;
        });
    });
  };

  // Swap the theme instantly: without this, every element with a color
  // transition fades on its own and the page changes in a ragged wave.
  const applyThemeInstantly = (preference: ThemePreference) => {
    const root = document.documentElement;
    root.classList.add("theme-switching");
    applyTheme(preference);
    void window.getComputedStyle(root).color;
    window.requestAnimationFrame(() => root.classList.remove("theme-switching"));
  };

  const select = (preference: ThemePreference) => {
    localStorage.setItem("moveup-theme", preference);
    applyThemeInstantly(preference);
  };

  applyTheme(getPreference());

  switchers.forEach((switcher) => {
    const options = Array.from(
      switcher.querySelectorAll<HTMLButtonElement>("[data-theme-value]"),
    );

    options.forEach((option, index) => {
      option.addEventListener("click", () => {
        select(option.dataset.themeValue as ThemePreference);
      });
      option.addEventListener("keydown", (event) => {
        const step =
          event.key === "ArrowRight" || event.key === "ArrowDown"
            ? 1
            : event.key === "ArrowLeft" || event.key === "ArrowUp"
              ? -1
              : 0;
        if (!step) return;
        event.preventDefault();
        const next = options[(index + step + options.length) % options.length];
        select(next.dataset.themeValue as ThemePreference);
        next.focus();
      });
    });
  });
  systemTheme.addEventListener("change", () => {
    if (getPreference() === "system") applyThemeInstantly("system");
  });
}

setupTheme();

function setupHeaderScroll() {
  const header = document.querySelector<HTMLElement>(".site-header");

  if (!header) return;

  let ticking = false;

  const updateHeader = () => {
    header.classList.toggle("is-scrolled", window.scrollY >= 200);
    ticking = false;
  };

  const requestUpdate = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(updateHeader);
  };

  updateHeader();
  window.addEventListener("scroll", requestUpdate, { passive: true });
}

setupHeaderScroll();

function setupSectionNavigation() {
  const links = Array.from(
    document.querySelectorAll<HTMLAnchorElement>("[data-section-link]"),
  );
  const sections = links
    .map((link) => document.getElementById(link.dataset.sectionLink || ""))
    .filter((section): section is HTMLElement => Boolean(section));

  if (!links.length || !sections.length || !("IntersectionObserver" in window))
    return;

  const setCurrent = (id: string) => {
    links.forEach((link) => {
      if (link.dataset.sectionLink === id) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  const visible = new Map<string, number>();
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          visible.set(entry.target.id, entry.intersectionRatio);
        } else {
          visible.delete(entry.target.id);
        }
      });

      const current = [...visible.entries()].sort((a, b) => b[1] - a[1])[0];
      if (current) setCurrent(current[0]);
    },
    { rootMargin: "-20% 0px -55%", threshold: [0, 0.2, 0.5, 0.8] },
  );

  sections.forEach((section) => observer.observe(section));
  setCurrent(window.location.hash.slice(1) || "home");
}

setupSectionNavigation();

function setupMobileMenu() {
  const header = document.querySelector<HTMLElement>(".site-header");
  const trigger = document.querySelector<HTMLButtonElement>(
    ".mobile-menu-trigger",
  );
  const menu = document.querySelector<HTMLElement>("#mobile-navigation");

  if (!header || !trigger || !menu) return;

  const openIcon = trigger.querySelector<HTMLElement>(".menu-open-icon");
  const closeIcon = trigger.querySelector<HTMLElement>(".menu-close-icon");

  const setOpen = (open: boolean) => {
    trigger.setAttribute("aria-expanded", String(open));
    trigger.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    menu.setAttribute("aria-hidden", String(!open));
    menu.toggleAttribute("inert", !open);
    menu.classList.toggle("is-open", open);
    openIcon?.classList.toggle("hidden", open);
    closeIcon?.classList.toggle("hidden", !open);
  };

  trigger.addEventListener("click", () => {
    setOpen(trigger.getAttribute("aria-expanded") !== "true");
  });

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });

  document.addEventListener("click", (event) => {
    if (!header.contains(event.target as Node)) setOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (
      event.key !== "Escape" ||
      trigger.getAttribute("aria-expanded") !== "true"
    )
      return;
    setOpen(false);
    trigger.focus();
  });

  window.matchMedia("(min-width: 1280px)").addEventListener("change", (event) => {
    if (event.matches) setOpen(false);
  });
}

setupMobileMenu();

function setupMotion() {
  if (!motionAllowed()) return;

  const groups = [
    "#partners h2, #partners li",
    "#about h2, #about h2 ~ p, #about ul > li",
    "#process h2, #process .process-intro, #process [data-process-step], #process .process-timeline-shell + p",
    "#pain h2, #pain h2 + p, #pain li",
    "#benefits h2, #benefits li",
    "#services h2, #services h2 + p",
    "#contact h2, #contact h2 ~ p, #contact form",
    "#objections h2, #objections li",
    "#faq h2, #faq li",
    "#testimonials h2, #testimonials h2 ~ p, #testimonials figure",
  ];

  groups.forEach((selector) =>
    reveal(document.querySelectorAll<HTMLElement>(selector)),
  );

  const serviceObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add("is-active");
        serviceObserver.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -20%", threshold: 0.35 },
  );

  document
    .querySelectorAll<HTMLElement>("[data-service-step]")
    .forEach((step) => serviceObserver.observe(step));

  document.documentElement.classList.add("motion-ready");
}

setupMotion();
void loadPromotionBanner();

function setupTimelineProgress() {
  const timeline = document.querySelector<HTMLElement>(
    ".process-timeline-shell",
  );
  const markers = Array.from(
    document.querySelectorAll<HTMLElement>("[data-timeline-marker]"),
  );

  if (!timeline || markers.length === 0) return;

  const setProgress = (progress: number) => {
    timeline.style.setProperty("--timeline-progress", progress.toFixed(4));
    markers.forEach((marker, index) => {
      const markerProgress = index / (markers.length - 1);
      marker.dataset.complete = String(progress >= markerProgress);
    });
  };

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    setProgress(1);
    return;
  }

  let ticking = false;

  const updateProgress = () => {
    const bounds = timeline.getBoundingClientRect();
    const activationLine = window.innerHeight * 0.78;
    const completionLine = window.innerHeight * 0.38;
    const travel = bounds.height + activationLine - completionLine;
    const progress = Math.min(
      1,
      Math.max(0, (activationLine - bounds.top) / travel),
    );

    setProgress(progress);
    ticking = false;
  };

  const requestUpdate = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(updateProgress);
  };

  updateProgress();
  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate, { passive: true });
}

setupTimelineProgress();

type FormField = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

/** What is wrong with a field and how to fix it, or "" when it is valid. */
function fieldError(field: FormField) {
  const { validity } = field;
  if (validity.valid) return "";

  switch (field.name) {
    case "name":
      return "Informe seu nome.";
    case "email":
      return validity.valueMissing
        ? "Informe seu e-mail."
        : "Confira o e-mail: ele precisa ter @ e domínio, como voce@empresa.com.br.";
    case "phone":
      return validity.valueMissing
        ? "Informe um WhatsApp ou telefone."
        : "O número precisa de DDD: pelo menos 10 dígitos.";
    case "projectType":
      return "Escolha o tipo de projeto. Se ainda não sabe, selecione “Não sei ainda”.";
    default:
      return "Revise este campo.";
  }
}

function setupContactForm() {
  const form = document.querySelector<HTMLFormElement>("#contact-form");
  const status = document.querySelector<HTMLElement>("#contact-status");

  if (!form || !status) return;

  const fields = Array.from(
    form.querySelectorAll<FormField>("input, select, textarea"),
  );
  const phone = form.querySelector<HTMLInputElement>('input[name="phone"]');

  // Count digits, not characters: "(41) 9999-999" has 13 characters but only 9 digits.
  const checkPhone = () => {
    if (!phone) return;
    const digits = phone.value.replace(/\D/g, "").length;
    phone.setCustomValidity(phone.value && digits < 10 ? "short" : "");
  };

  const showError = (field: FormField) => {
    const message = fieldError(field);
    const slot = form.querySelector<HTMLElement>(`#${field.name}-error`);
    field.setAttribute("aria-invalid", String(Boolean(message)));
    if (slot) {
      slot.textContent = message;
      slot.classList.toggle("hidden", !message);
    }
  };

  fields.forEach((field) => {
    const refresh = () => {
      if (field === phone) checkPhone();
      // Only re-check fields already flagged, so nothing turns red while typing.
      if (field.getAttribute("aria-invalid") === "true") showError(field);
      if (form.checkValidity()) status.textContent = "";
    };
    field.addEventListener("input", refresh);
    field.addEventListener("change", refresh);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    checkPhone();

    if (!form.checkValidity()) {
      fields.forEach(showError);
      const invalid = fields.filter((field) => !field.validity.valid);
      status.textContent =
        invalid.length === 1
          ? "Falta corrigir 1 campo para continuar."
          : `Falta corrigir ${invalid.length} campos para continuar.`;
      invalid[0]?.focus();
      return;
    }

    const data = new FormData(form);
    const message = [
      "Olá! Gostaria de conversar sobre um projeto.",
      "",
      `Nome: ${data.get("name")}`,
      `E-mail: ${data.get("email")}`,
      `WhatsApp/Telefone: ${data.get("phone")}`,
      `Tipo de projeto: ${data.get("projectType")}`,
      `Descrição: ${data.get("description") || "Não informada"}`,
    ].join("\n");

    const whatsappUrl = `https://wa.me/5541999320954?text=${encodeURIComponent(message)}`;
    const conversation = window.open(whatsappUrl, "_blank");

    if (conversation) {
      conversation.opener = null;
      status.textContent =
        "O WhatsApp abriu em outra aba com sua mensagem pronta. Revise e envie por lá.";
      return;
    }

    status.replaceChildren(
      "O navegador bloqueou a nova aba. ",
      Object.assign(document.createElement("a"), {
        href: whatsappUrl,
        target: "_blank",
        rel: "noopener noreferrer",
        textContent: "Abrir a conversa no WhatsApp",
        className:
          "font-semibold text-emerald-700 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-500 dark:text-emerald-400",
      }),
      ".",
    );
  });
}

setupContactForm();
