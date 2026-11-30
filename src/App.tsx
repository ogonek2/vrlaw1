import { FormEvent, useEffect, useId, useRef, useState } from "react";
import {
  getCookieConsent,
  initAnalytics,
  setCookieConsent,
  trackEvent,
} from "./analytics";
import { getLatestPosts } from "./blog";
import { BlogArticlePage, BlogCard, BlogIndexPage } from "./BlogPages";
import {
  buildFormWhatsAppMessage,
  directionOptions,
  extraPractices,
  featuredPractices,
  nav,
  practices,
  pricing,
  site,
  whatsappUrl,
  workFormats,
  workSteps,
  type IconName,
  type Practice,
} from "./content";
import { legalNav, legalPages, type LegalSlug } from "./legal";

const iconPaths: Record<IconName, React.ReactNode> = {
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  briefcase: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" />
    </>
  ),
  check: <path d="m5 12 4 4L19 6" />,
  chevron: <path d="m6 9 6 6 6-6" />,
  family: (
    <>
      <circle cx="9" cy="7" r="3" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M3 20a6 6 0 0 1 12 0M14 15.5a5 5 0 0 1 7 4.5" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  map: (
    <>
      <path d="M9 18 3 21V6l6-3 6 3 6-3v15l-6 3-6-3Z" />
      <path d="M9 3v15M15 6v15" />
    </>
  ),
  mediation: (
    <>
      <path d="M12 3v18M5 7h14" />
      <path d="m5 7-3 6h6L5 7Zm14 0-3 6h6l-3-6ZM8 21h8" />
    </>
  ),
  menu: (
    <>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </>
  ),
  phone: (
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.69 2.8a2 2 0 0 1-.45 2.11L8.08 9.9a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.33 1.84.56 2.8.69A2 2 0 0 1 22 16.92Z" />
  ),
  scale: (
    <>
      <path d="M12 3v18M5 7h14" />
      <path d="m5 7-3 6h6L5 7Zm14 0-3 6h6l-3-6ZM7 21h10" />
    </>
  ),
  shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Zm-3-10 2 2 4-5" />,
  time: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  whatsapp: (
    <>
      <path d="M20.5 11.6a8.5 8.5 0 0 1-12.6 7.5L3 20.5l1.4-4.7A8.5 8.5 0 1 1 20.5 11.6Z" />
      <path d="M8.3 7.7c.4 3 2.2 4.8 5.1 6l1.3-1.2 2 .9c-.3 1.7-1.4 2.6-3 2.4-4.5-.6-7.1-3.2-7.5-7.4-.1-1.2.6-2.1 2.1-2.5l.8 1.8-.8 0Z" />
    </>
  ),
  x: (
    <>
      <path d="M6 6l12 12M18 6 6 18" />
    </>
  ),
};

function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {iconPaths[name]}
    </svg>
  );
}

type CtaMode = "chooser" | "form" | null;

type AppRoute =
  | { kind: "home" }
  | { kind: "legal"; slug: LegalSlug }
  | { kind: "blog" }
  | { kind: "article"; slug: string };

function parseRoute(pathname: string): AppRoute {
  if (pathname === "/privacy" || pathname === "/terms" || pathname === "/cookies") {
    return { kind: "legal", slug: pathname.slice(1) as LegalSlug };
  }
  if (pathname === "/blog" || pathname === "/blog/") return { kind: "blog" };
  const article = pathname.match(/^\/blog\/([^/]+)\/?$/);
  if (article?.[1]) return { kind: "article", slug: decodeURIComponent(article[1]) };
  return { kind: "home" };
}

function routeToPath(route: AppRoute) {
  if (route.kind === "home") return "/";
  if (route.kind === "blog") return "/blog";
  if (route.kind === "article") return `/blog/${route.slug}`;
  return `/${route.slug}`;
}

function useRoute() {
  const [route, setRoute] = useState<AppRoute>(() => parseRoute(window.location.pathname));
  const scrollPositions = useRef<Map<string, number>>(new Map());
  const pathRef = useRef(window.location.pathname);
  const navigationType = useRef<"push" | "pop" | "init">("init");

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    const onPop = () => {
      // pathname уже новий, а scrollY ще від попередньої сторінки
      scrollPositions.current.set(pathRef.current, window.scrollY || window.pageYOffset);
      pathRef.current = window.location.pathname;
      navigationType.current = "pop";
      setRoute(parseRoute(window.location.pathname));
    };

    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    const path = window.location.pathname;
    const type = navigationType.current;

    const applyScroll = () => {
      if (type === "pop") {
        const saved = scrollPositions.current.get(path) ?? 0;
        window.scrollTo({ top: saved, left: 0, behavior: "auto" });
      } else if (type === "push") {
        window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      }
      navigationType.current = "init";
    };

    const outer = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(applyScroll);
    });

    return () => window.cancelAnimationFrame(outer);
  }, [route]);

  const navigate = (to: string, options?: { replace?: boolean }) => {
    scrollPositions.current.set(pathRef.current, window.scrollY || window.pageYOffset);

    const next = parseRoute(to);
    const path = routeToPath(next);
    pathRef.current = path;
    navigationType.current = "push";

    if (options?.replace) window.history.replaceState({}, "", path);
    else window.history.pushState({}, "", path);

    setRoute(next);
  };

  return { route, navigate };
}

function setPageMeta(title: string, description: string) {
  document.title = title;
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute("content", description);
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) ogTitle.setAttribute("content", title);
  const ogDescription = document.querySelector('meta[property="og:description"]');
  if (ogDescription) ogDescription.setAttribute("content", description);
}

function Brand({
  light = false,
  onHome,
}: {
  light?: boolean;
  onHome?: () => void;
}) {
  return (
    <a
      className={`brand ${light ? "footer-brand" : ""}`}
      href="/"
      aria-label={`${site.brandName} — ${site.office}`}
      onClick={(e) => {
        if (!onHome) return;
        e.preventDefault();
        onHome();
      }}
    >
      <img className="brand-mark" src={site.logoMark} alt="" width={48} height={48} />
      <span className="brand-text">
        <strong>{site.brandName}</strong>
        <small className="brand-office">{site.office}</small>
        <small className="brand-role">{site.role}</small>
      </span>
    </a>
  );
}

function ConsultationForm({
  compact = false,
  presetDirection = "",
  onClose,
  onOpenPrivacy,
}: {
  compact?: boolean;
  presetDirection?: string;
  onClose?: () => void;
  onOpenPrivacy?: () => void;
}) {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [waMessage, setWaMessage] = useState("");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (String(data.get("company") || "").trim()) return;

    const name = String(data.get("name") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const direction = String(data.get("direction") || "");
    const message = String(data.get("message") || "").trim();
    const nextErrors: Record<string, string> = {};

    if (!name) nextErrors.name = "Вкажіть прізвище та ім’я";
    if (phone.replace(/\D/g, "").length < 10) nextErrors.phone = "Вкажіть коректний телефон";
    if (!direction) nextErrors.direction = "Оберіть напрям";
    if (!data.get("privacy")) nextErrors.privacy = "Потрібна ваша згода";

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setLoading(true);
    const payload = { name, phone, direction, message };
    window.setTimeout(() => {
      setWaMessage(buildFormWhatsAppMessage(payload));
      setLoading(false);
      setSent(true);
      trackEvent("form_submit", { direction });
    }, 700);
  };

  if (sent) {
    return (
      <div className="success-message" role="status">
        <span className="success-icon">
          <Icon name="check" size={28} />
        </span>
        <h3>Заявку прийнято</h3>
        <p>
          Дякую за звернення. Після підключення бекенду заявка також надходитиме на{" "}
          {site.email}. Зараз можете надіслати копію у WhatsApp Business.
        </p>
        <a
          className="button button-gold form-submit"
          href={whatsappUrl(waMessage)}
          target="_blank"
          rel="noreferrer"
          onClick={() => trackEvent("whatsapp_click", { source: "form_success" })}
        >
          Надіслати також у WhatsApp <Icon name="whatsapp" size={19} />
        </a>
        <button
          className="text-link"
          onClick={() => {
            setSent(false);
            setWaMessage("");
          }}
        >
          Надіслати ще одну заявку
        </button>
        {onClose && (
          <button className="text-link" onClick={onClose}>
            Закрити
          </button>
        )}
      </div>
    );
  }

  return (
    <form className={`consultation-form ${compact ? "compact" : ""}`} onSubmit={submit} noValidate>
      <div className="form-row">
        <label>
          Прізвище та ім’я <span>*</span>
          <input name="name" placeholder="Як до вас звертатися" aria-invalid={!!errors.name} />
          {errors.name && <small>{errors.name}</small>}
        </label>
        <label>
          Телефон <span>*</span>
          <input
            name="phone"
            inputMode="tel"
            placeholder="+380 (___) ___-__-__"
            aria-invalid={!!errors.phone}
          />
          {errors.phone && <small>{errors.phone}</small>}
        </label>
      </div>
      <label>
        Напрям <span>*</span>
        <select name="direction" defaultValue={presetDirection} aria-invalid={!!errors.direction}>
          <option value="">Оберіть напрям</option>
          {directionOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {errors.direction && <small>{errors.direction}</small>}
      </label>
      <label>
        Суть звернення
        <textarea
          name="message"
          rows={compact ? 3 : 4}
          placeholder="Коротко опишіть вашу ситуацію"
        />
      </label>
      <input
        className="honeypot"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />
      <label className="privacy">
        <input type="checkbox" name="privacy" />
        <span className="custom-check">
          <Icon name="check" size={13} />
        </span>
        <span>
          Погоджуюсь з{" "}
          <button type="button" className="inline-link" onClick={onOpenPrivacy}>
            політикою конфіденційності
          </button>
        </span>
      </label>
      {errors.privacy && <small className="privacy-error">{errors.privacy}</small>}
      <button className="button button-gold form-submit" disabled={loading}>
        {loading ? "Надсилаємо…" : "Надіслати звернення"} <Icon name="arrow" size={19} />
      </button>
    </form>
  );
}

function PracticeServices({
  practice,
  onConsult,
}: {
  practice: Practice;
  onConsult: (id: string) => void;
}) {
  return (
    <div className="practice-details">
      <ul>
        {practice.services.map((service) => (
          <li key={service}>{service}</li>
        ))}
      </ul>
      <button
        className="button button-small button-gold"
        type="button"
        onClick={() => onConsult(practice.id)}
      >
        Консультація з цього питання
      </button>
    </div>
  );
}

function ContactDropdown({
  open,
  onToggle,
  onClose,
  onOpenForm,
  source = "header",
}: {
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
  onOpenForm: () => void;
  source?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) onClose();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <div className={`contact-dropdown ${open ? "open" : ""}`} ref={rootRef}>
      <button
        type="button"
        className="phone-link contact-dropdown-trigger"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={onToggle}
      >
        <Icon name="phone" size={17} />
        <span className="phone-text">{site.phoneDisplay}</span>
        <span className="phone-caret">
          <Icon name="chevron" size={16} />
        </span>
      </button>
      {open && (
        <div className="contact-menu" role="menu">
          <a
            role="menuitem"
            href={`tel:${site.phoneTel}`}
            onClick={() => trackEvent("call_click", { source })}
          >
            <Icon name="phone" size={18} />
            <span>
              <strong>Зателефонувати</strong>
              <small>{site.phoneDisplay}</small>
            </span>
          </a>
          <a
            role="menuitem"
            href={whatsappUrl("Доброго дня! Хочу записатися на консультацію.")}
            target="_blank"
            rel="noreferrer"
            onClick={() => trackEvent("whatsapp_click", { source })}
          >
            <Icon name="whatsapp" size={18} />
            <span>
              <strong>WhatsApp</strong>
              <small>Написати у Business-чат</small>
            </span>
          </a>
          <a role="menuitem" href={`mailto:${site.email}`}>
            <Icon name="mail" size={18} />
            <span>
              <strong>Email</strong>
              <small>{site.email}</small>
            </span>
          </a>
          <button role="menuitem" type="button" onClick={onOpenForm}>
            <Icon name="mail" size={18} />
            <span>
              <strong>Форма на сайті</strong>
              <small>Залишити заявку</small>
            </span>
          </button>
        </div>
      )}
    </div>
  );
}

function FloatingContactDock({
  open,
  onToggle,
  onOpenForm,
  onOpenChooser,
}: {
  open: boolean;
  onToggle: () => void;
  onOpenForm: () => void;
  onOpenChooser: () => void;
}) {
  return (
    <div className={`contact-dock ${open ? "open" : ""}`}>
      <div className="contact-dock-panel" aria-hidden={!open}>
        <a
          className="dock-item whatsapp"
          href={whatsappUrl("Доброго дня! Хочу записатися на консультацію.")}
          target="_blank"
          rel="noreferrer"
          onClick={() => trackEvent("whatsapp_click", { source: "dock" })}
        >
          <Icon name="whatsapp" size={20} />
          <span>WhatsApp</span>
        </a>
        <a
          className="dock-item call"
          href={`tel:${site.phoneTel}`}
          onClick={() => trackEvent("call_click", { source: "dock" })}
        >
          <Icon name="phone" size={20} />
          <span>Дзвінок</span>
        </a>
        <button
          type="button"
          className="dock-item form"
          onClick={() => {
            onToggle();
            onOpenForm();
          }}
        >
          <Icon name="mail" size={20} />
          <span>Форма</span>
        </button>
        <button
          type="button"
          className="dock-item more"
          onClick={() => {
            onToggle();
            onOpenChooser();
          }}
        >
          <Icon name="chevron" size={18} />
          <span>Усі способи</span>
        </button>
      </div>
      <button
        type="button"
        className="contact-dock-toggle"
        aria-expanded={open}
        aria-label={open ? "Закрити швидкий зв’язок" : "Відкрити швидкий зв’язок"}
        onClick={onToggle}
      >
        <Icon name={open ? "x" : "phone"} size={22} />
        <span className="dock-label">{open ? "Закрити" : "Зв’язок"}</span>
      </button>
    </div>
  );
}

function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(getCookieConsent() === null);
    if (getCookieConsent() === "accepted") initAnalytics();
  }, []);

  if (!visible) return null;

  return (
    <div className="cookie-banner" role="dialog" aria-label="Повідомлення про cookies">
      <div className="cookie-banner-inner">
        <p>
          Ми використовуємо необхідні cookies і, за вашою згодою, Google Analytics 4 для статистики
          відвідувань і натискань на WhatsApp, дзвінок і форму.{" "}
          <a href="/cookies">Детальніше</a>
        </p>
        <div className="cookie-actions">
          <button
            className="button button-small button-outline cookie-reject"
            onClick={() => {
              setCookieConsent("rejected");
              setVisible(false);
            }}
          >
            Лише необхідні
          </button>
          <button
            className="button button-small button-gold"
            onClick={() => {
              setCookieConsent("accepted");
              setVisible(false);
            }}
          >
            Прийняти
          </button>
        </div>
      </div>
    </div>
  );
}

function LegalPageView({
  slug,
  onHome,
  onNavigateLegal,
}: {
  slug: LegalSlug;
  onHome: () => void;
  onNavigateLegal: (slug: LegalSlug) => void;
}) {
  const page = legalPages[slug];

  useEffect(() => {
    setPageMeta(page.title, page.description);
  }, [page]);

  return (
    <main className="legal-page">
      <div className="container legal-page-inner">
        <button className="text-action dark legal-back" onClick={onHome}>
          <span>
            <Icon name="arrow" size={18} />
          </span>
          На головну
        </button>
        <div className="eyebrow">
          <span /> Юридична інформація
        </div>
        <h1>{page.heading}</h1>
        <p className="legal-updated">Оновлено: {page.updated}. Шаблон для перевірки юристом.</p>
        {page.sections.map((section) => (
          <section key={section.title} className="legal-section">
            <h2>{section.title}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </section>
        ))}
        <nav className="legal-page-nav" aria-label="Інші юридичні сторінки">
          {legalNav
            .filter((item) => item.slug !== slug)
            .map((item) => (
              <button key={item.slug} onClick={() => onNavigateLegal(item.slug)}>
                {item.label}
              </button>
            ))}
        </nav>
      </div>
    </main>
  );
}

export default function App() {
  const { route, navigate } = useRoute();
  const [menuOpen, setMenuOpen] = useState(false);
  const [openPractice, setOpenPractice] = useState<string | null>(null);
  const [ctaMode, setCtaMode] = useState<CtaMode>(null);
  const [formPreset, setFormPreset] = useState("");
  const [phoneMenuOpen, setPhoneMenuOpen] = useState(false);
  const [dockOpen, setDockOpen] = useState(false);
  const detailsId = useId();

  useEffect(() => {
    document.body.style.overflow = menuOpen || ctaMode ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen, ctaMode]);

  const isHome = route.kind === "home";

  useEffect(() => {
    setPhoneMenuOpen(false);
    setDockOpen(false);
  }, [route]);

  useEffect(() => {
    if (!isHome) {
      setMenuOpen(false);
      setCtaMode(null);
      return;
    }
    setPageMeta(
      "Віолетта Рогова — адвокат · медіатор | Law & Mediation Office",
      "Віолетта Рогова — адвокат і медіатор. Правовий захист, стратегічний підхід та ефективне вирішення складних спорів. Київ та онлайн по Україні.",
    );
  }, [isHome, route]);

  useEffect(() => {
    if (!isHome) return;

    const applyHash = () => {
      const hash = window.location.hash.replace("#", "");
      if (!hash) return;
      const match = practices.find((p) => p.id === hash);
      if (!match) return;
      setOpenPractice(match.id);
      window.requestAnimationFrame(() => {
        document.getElementById(match.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    };

    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, [isHome, route]);

  const goHome = (hash = "") => {
    navigate("/");
    if (hash) {
      window.setTimeout(() => {
        window.location.hash = hash;
      }, 0);
    }
  };

  const openBlog = () => {
    setCtaMode(null);
    navigate("/blog");
  };

  const openArticle = (slug: string) => {
    setCtaMode(null);
    navigate(`/blog/${slug}`);
  };

  const openChooser = (directionId = "") => {
    setDockOpen(false);
    setPhoneMenuOpen(false);
    setFormPreset(directionId);
    setCtaMode("chooser");
    trackEvent("consultation_cta", { direction: directionId || "general" });
  };

  const openForm = (directionId = formPreset) => {
    setDockOpen(false);
    setPhoneMenuOpen(false);
    setFormPreset(directionId);
    setCtaMode("form");
    trackEvent("form_open", { direction: directionId || "general" });
  };

  const togglePractice = (id: string) => {
    const next = openPractice === id ? null : id;
    setOpenPractice(next);
    if (next) window.history.replaceState(null, "", `/#${next}`);
  };

  const openLegal = (slug: LegalSlug) => {
    setCtaMode(null);
    navigate(`/${slug}`);
  };

  return (
    <div className="site-shell">
      <header className="site-header">
        <div className="container header-inner">
          <Brand onHome={() => goHome()} />
          {isHome && (
            <nav className="desktop-nav" aria-label="Основна навігація">
              {nav.map((item) =>
                "page" in item && item.page ? (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      openBlog();
                    }}
                  >
                    {item.label}
                  </a>
                ) : (
                  <a key={item.href} href={item.href}>
                    {item.label}
                  </a>
                ),
              )}
            </nav>
          )}
          <div className="header-actions">
            <ContactDropdown
              open={phoneMenuOpen}
              onToggle={() => setPhoneMenuOpen((value) => !value)}
              onClose={() => setPhoneMenuOpen(false)}
              onOpenForm={() => {
                setPhoneMenuOpen(false);
                openForm();
              }}
              source="header_dropdown"
            />
            <button
              className="button button-small button-outline header-cta"
              onClick={() => openChooser()}
            >
              Записатися на консультацію
            </button>
            {isHome && (
              <button
                className="menu-button"
                onClick={() => setMenuOpen(true)}
                aria-label="Відкрити меню"
              >
                <Icon name="menu" size={26} />
              </button>
            )}
          </div>
        </div>
      </header>

      {isHome && (
        <div className={`mobile-menu ${menuOpen ? "open" : ""}`} aria-hidden={!menuOpen}>
          <div className="mobile-menu-top">
            <div className="mobile-menu-brand">
              <img className="brand-mark brand-mark-light" src={site.logoMark} alt="" width={44} height={44} />
              <span>
                <strong>{site.brandName}</strong>
                <small>{site.office}</small>
              </span>
            </div>
            <button onClick={() => setMenuOpen(false)} aria-label="Закрити меню">
              <Icon name="x" size={28} />
            </button>
          </div>
          <nav>
            <a onClick={() => setMenuOpen(false)} href="#top">
              Головна
            </a>
            {nav.map((item) =>
              "page" in item && item.page ? (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    setMenuOpen(false);
                    openBlog();
                  }}
                >
                  {item.label}
                </a>
              ) : (
                <a key={item.href} onClick={() => setMenuOpen(false)} href={item.href}>
                  {item.label}
                </a>
              ),
            )}
          </nav>
          <div className="mobile-menu-contact">
            <small>Прямий зв’язок</small>
            <a
              href={`tel:${site.phoneTel}`}
              onClick={() => trackEvent("call_click", { source: "mobile_menu" })}
            >
              {site.phoneDisplay}
            </a>
            <div className="mobile-contact-actions">
              <a
                className="button button-gold"
                href={whatsappUrl("Доброго дня! Хочу записатися на консультацію.")}
                target="_blank"
                rel="noreferrer"
                onClick={() => trackEvent("whatsapp_click", { source: "mobile_menu" })}
              >
                <Icon name="whatsapp" size={18} /> WhatsApp
              </a>
              <button
                type="button"
                className="button button-outline"
                onClick={() => {
                  setMenuOpen(false);
                  openForm();
                }}
              >
                <Icon name="mail" size={18} /> Форма
              </button>
              <a className="button button-outline" href={`mailto:${site.email}`}>
                <Icon name="mail" size={18} /> Email
              </a>
            </div>
          </div>
        </div>
      )}

      {isHome ? (
        <main>
          <section className="hero" id="top">
            <div className="hero-media" aria-hidden="true">
              <img src={site.portraitImage} alt="" />
            </div>
            <div className="hero-scrim" aria-hidden="true" />
            <div className="hero-frame" aria-hidden="true" />
            <div className="hero-rail" aria-hidden="true">
              <span>{site.office}</span>
            </div>

            <div className="container hero-content">
              <h1 className="hero-name">{site.brandName}</h1>
              <p className="hero-office">{site.office}</p>
              <p className="hero-role">{site.role}</p>
              <div className="hero-rule" aria-hidden="true" />
              <p className="hero-lead">{site.positioning}</p>
              <p className="hero-intro">{site.heroIntro}</p>
              <p className="hero-experience">{site.experienceLine}</p>
              <div className="hero-actions">
                <button className="button button-gold hero-cta" onClick={() => openChooser()}>
                  Записатися на консультацію <Icon name="arrow" size={19} />
                </button>
                <div className="hero-badges">
                  <span>
                    <Icon name="map" size={15} /> {site.locationLine}
                  </span>
                  <span className="hero-badge-dot" aria-hidden="true" />
                  <span>
                    <Icon name="globe" size={15} /> {site.online}
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section className="section practices-section" id="napryamy">
            <div className="container">
              <div className="section-intro">
                <div className="section-intro-copy">
                  <div className="eyebrow">
                    <span /> Практика
                  </div>
                  <h2>Основні напрями</h2>
                  <p>
                    Натисніть на напрям, щоб відкрити перелік послуг. Кожен напрям має власне
                    посилання для зручної передачі клієнту.
                  </p>
                </div>
                <p className="section-watermark" aria-hidden="true">
                  01—06
                </p>
              </div>

              <div className="practice-grid featured-grid">
                {featuredPractices.map((practice) => {
                  const isOpen = openPractice === practice.id;
                  return (
                    <article
                      className={`practice-card ${isOpen ? "open" : ""}`}
                      key={practice.id}
                      id={practice.id}
                    >
                      <button
                        className="practice-trigger"
                        onClick={() => togglePractice(practice.id)}
                        aria-expanded={isOpen}
                        aria-controls={`${detailsId}-${practice.id}`}
                      >
                        <div
                          className="practice-media"
                          style={{ backgroundImage: `url('${practice.image}')` }}
                        >
                          <span className="card-number">{practice.number}</span>
                          <span className="practice-media-frame" aria-hidden="true" />
                        </div>
                        <div className="practice-copy">
                          <h3>
                            {practice.title}
                            <Icon name="arrow" size={18} />
                          </h3>
                          <p>{practice.summary}</p>
                          <span className="practice-more">
                            {isOpen ? "Згорнути" : "Перелік послуг"}
                          </span>
                        </div>
                      </button>
                      <div
                        className={`practice-panel ${isOpen ? "expanded" : ""}`}
                        id={`${detailsId}-${practice.id}`}
                      >
                        <PracticeServices practice={practice} onConsult={openChooser} />
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="extra-practices" id="dodatkovi-napryamy">
                <div className="section-intro compact">
                  <div className="section-intro-copy">
                    <div className="eyebrow">
                      <span /> Додатково
                    </div>
                    <h2>Додаткові напрями</h2>
                  </div>
                </div>
                <div className="extra-list">
                  {extraPractices.map((practice) => {
                    const isOpen = openPractice === practice.id;
                    return (
                      <article
                        className={`extra-item ${isOpen ? "open" : ""}`}
                        key={practice.id}
                        id={practice.id}
                      >
                        <button
                          onClick={() => togglePractice(practice.id)}
                          aria-expanded={isOpen}
                          aria-controls={`${detailsId}-extra-${practice.id}`}
                        >
                          <span className="extra-number">{practice.number}</span>
                          <span className="extra-copy">
                            <strong>{practice.title}</strong>
                            <small>{practice.summary}</small>
                          </span>
                          <span className="faq-toggle">{isOpen ? "−" : "+"}</span>
                        </button>
                        <div
                          className={`extra-panel ${isOpen ? "expanded" : ""}`}
                          id={`${detailsId}-extra-${practice.id}`}
                        >
                          <PracticeServices practice={practice} onConsult={openChooser} />
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          <section className="section pricing-section" id="vartist">
            <div className="container">
              <div className="section-intro centered">
                <div className="section-intro-copy">
                  <div className="eyebrow">
                    <span /> Вартість
                  </div>
                  <h2>Вартість консультацій</h2>
                  <p>
                    Прозорі умови співпраці та попереднє погодження вартості правової допомоги.
                  </p>
                </div>
              </div>
              <div className="pricing-grid">
                {pricing.map((item, index) => (
                  <article
                    className={`pricing-card ${index === 1 ? "featured" : ""}`}
                    key={item.title}
                  >
                    <h3>{item.title}</h3>
                    <p className="pricing-value">{item.price}</p>
                    {item.duration ? (
                      <p className="pricing-duration">Тривалість: {item.duration}</p>
                    ) : null}
                    <p className="pricing-note">{item.note}</p>
                    <button
                      type="button"
                      className="button button-outline pricing-cta-btn"
                      onClick={() => openChooser()}
                    >
                      {item.cta}
                    </button>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section className="section about-section" id="pro-mene">
            <div className="container about-grid">
              <div className="about-portrait">
                <img
                  loading="lazy"
                  src={site.aboutImage}
                  alt={site.portraitAlt}
                />
              </div>
              <div className="about-copy">
                <div className="eyebrow">
                  <span /> Про мене
                </div>
                <p className="about-sign">
                  <strong>{site.brandUa}</strong>
                  <span>{site.role}</span>
                </p>
                <p className="about-lead">{site.aboutLead}</p>
                {site.aboutText.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
                <div className="about-qualifications">
                  <h3 className="about-block-title">Професійна кваліфікація</h3>
                  <div className="about-qual-grid">
                    {site.aboutQualifications.map((item) => (
                      <article key={item.title}>
                        <strong>{item.title}</strong>
                        {item.text ? <p>{item.text}</p> : null}
                      </article>
                    ))}
                  </div>
                </div>
                <div className="about-principles">
                  <h3 className="about-block-title">Мої принципи роботи</h3>
                  <div className="about-principles-grid">
                    {site.aboutPrinciples.map((item) => (
                      <article key={item.title}>
                        <h4>{item.title}</h4>
                        <p>{item.text}</p>
                      </article>
                    ))}
                  </div>
                </div>
                <button className="button button-gold" onClick={() => openChooser()}>
                  Обговорити вашу ситуацію <Icon name="arrow" size={19} />
                </button>
              </div>
            </div>
          </section>

          <section className="section process-section" id="yak-ya-pratsyuyu">
            <div className="container">
              <div className="section-intro">
                <div className="section-intro-copy">
                  <div className="eyebrow">
                    <span /> Процес
                  </div>
                  <h2>Як я працюю</h2>
                  <p>
                    Від першого звернення до супроводу справи. Сертифікати, свідоцтва й відгуки на
                    сайті не публікуються.
                  </p>
                </div>
                <div className="work-formats">
                  {workFormats.map((format) => (
                    <span key={format}>{format}</span>
                  ))}
                </div>
              </div>
              <div className="process-grid">
                {workSteps.map((step, index) => (
                  <div className="process-item" key={step.title}>
                    <span className="process-index">0{index + 1}</span>
                    <div className="process-line" aria-hidden="true" />
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="section blog-feed-section" id="blog">
            <div className="container">
              <div className="section-intro">
                <div className="section-intro-copy">
                  <div className="eyebrow">
                    <span /> Блог
                  </div>
                  <h2>Корисні матеріали</h2>
                  <p>
                    Короткі роз’яснення з практики. Шаблони статей уже з SEO-структурою — після CMS
                    залишається замінити тексти.
                  </p>
                </div>
                <button type="button" className="button button-outline" onClick={openBlog}>
                  Усі статті <Icon name="arrow" size={18} />
                </button>
              </div>
              <div className="blog-grid home-blog-grid">
                {getLatestPosts(3).map((post, index) => (
                  <BlogCard
                    key={post.slug}
                    post={post}
                    onOpen={openArticle}
                    compact={index !== 0}
                  />
                ))}
              </div>
            </div>
          </section>

          <section className="contact-section" id="kontakty">
            <div className="container contact-shell">
              <div className="contact-copy">
                <div className="eyebrow light">
                  <span /> Контакти
                </div>
                <h2>
                  Записатися
                  <br />
                  на консультацію
                </h2>
                <p>
                  Один робочий номер для дзвінка та WhatsApp Business. Також можете залишити заявку
                  через форму — я відповім особисто.
                </p>
                <div className="contact-quick">
                  <a
                    className="contact-chip whatsapp"
                    href={whatsappUrl()}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => trackEvent("whatsapp_click", { source: "contacts" })}
                  >
                    <Icon name="whatsapp" size={18} /> WhatsApp
                  </a>
                  <a
                    className="contact-chip call"
                    href={`tel:${site.phoneTel}`}
                    onClick={() => trackEvent("call_click", { source: "contacts_button" })}
                  >
                    <Icon name="phone" size={18} /> Зателефонувати
                  </a>
                  <a className="contact-chip mail" href={`mailto:${site.email}`}>
                    <Icon name="mail" size={18} /> Email
                  </a>
                </div>
                <div className="contact-list">
                  <a
                    href={`tel:${site.phoneTel}`}
                    onClick={() => trackEvent("call_click", { source: "contacts" })}
                  >
                    <span>
                      <Icon name="phone" />
                    </span>
                    <div>
                      <small>Телефон</small>
                      {site.phoneDisplay}
                    </div>
                  </a>
                  <div>
                    <span>
                      <Icon name="time" />
                    </span>
                    <div>
                      <small>Графік</small>
                      {site.schedule}
                    </div>
                  </div>
                  <div>
                    <span>
                      <Icon name="map" />
                    </span>
                    <div>
                      <small>Офіс</small>
                      {site.address}
                    </div>
                  </div>
                </div>
                <div className="map-wrap">
                  <iframe
                    title="Карта офісу"
                    src={site.mapEmbed}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </div>
              <div className="form-card">
                <div className="form-card-head">
                  <h3>Форма звернення</h3>
                  <p>Відповідь у робочий час</p>
                </div>
                <ConsultationForm onOpenPrivacy={() => openLegal("privacy")} />
              </div>
            </div>
          </section>
        </main>
      ) : route.kind === "blog" ? (
        <BlogIndexPage onHome={() => goHome()} onOpenPost={openArticle} />
      ) : route.kind === "article" ? (
        <BlogArticlePage
          slug={route.slug}
          onHome={() => goHome()}
          onBlog={openBlog}
          onOpenPost={openArticle}
          onConsult={() => openChooser()}
        />
      ) : (
        <LegalPageView
          slug={route.slug}
          onHome={() => goHome()}
          onNavigateLegal={openLegal}
        />
      )}

      <footer className="site-footer">
        <div className="container footer-top">
          <div>
            <a
              className="footer-logo"
              href="/"
              onClick={(e) => {
                e.preventDefault();
                goHome();
              }}
            >
              <img src={site.logoFull} alt={`${site.brandName} — ${site.office}`} />
            </a>
            <div className="footer-brand-copy">
              <strong>{site.brandName}</strong>
              <span>{site.office}</span>
              <small>{site.role}</small>
            </div>
            <p>
              {site.locationLine} · {site.online}
            </p>
          </div>
          <div>
            <h3>Навігація</h3>
            {nav.map((item) => (
              <a
                key={item.href}
                href={"page" in item && item.page ? item.href : isHome ? item.href : `/`}
                onClick={(e) => {
                  if ("page" in item && item.page) {
                    e.preventDefault();
                    openBlog();
                    return;
                  }
                  if (isHome) return;
                  e.preventDefault();
                  goHome(item.href.replace("#", ""));
                }}
              >
                {item.label}
              </a>
            ))}
          </div>
          <div>
            <h3>Послуги</h3>
            {featuredPractices.slice(0, 4).map((practice) => (
              <a
                key={practice.id}
                href={`/#${practice.id}`}
                onClick={(e) => {
                  if (isHome) return;
                  e.preventDefault();
                  goHome(practice.id);
                }}
              >
                {practice.title}
              </a>
            ))}
          </div>
          <div>
            <h3>Контакти</h3>
            <a href={`tel:${site.phoneTel}`}>{site.phoneDisplay}</a>
            <a href={`mailto:${site.email}`}>{site.email}</a>
            <p>
              {site.address}
              <br />
              {site.schedule}
            </p>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>
            © {new Date().getFullYear()} {site.brandUa}
          </span>
          <div className="footer-legal">
            <a
              href="/blog"
              onClick={(e) => {
                e.preventDefault();
                openBlog();
              }}
            >
              Блог
            </a>
            {legalNav.map((item) => (
              <a
                key={item.slug}
                href={`/${item.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  openLegal(item.slug);
                }}
              >
                {item.label}
              </a>
            ))}
          </div>
          <span>Інформація на сайті не є публічною офертою</span>
        </div>
      </footer>

      <FloatingContactDock
        open={dockOpen}
        onToggle={() => setDockOpen((value) => !value)}
        onOpenForm={() => openForm()}
        onOpenChooser={() => openChooser()}
      />

      <CookieBanner />

      {ctaMode === "chooser" && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setCtaMode(null);
          }}
          role="presentation"
        >
          <div className="modal cta-modal" role="dialog" aria-modal="true" aria-labelledby="cta-title">
            <button className="modal-close" onClick={() => setCtaMode(null)} aria-label="Закрити">
              <Icon name="x" />
            </button>
            <div className="eyebrow">
              <span /> Консультація
            </div>
            <h2 id="cta-title">Оберіть зручний спосіб</h2>
            <p>WhatsApp, дзвінок або форма звернення — один робочий номер для зв’язку.</p>
            <div className="cta-options">
              <a
                className="cta-option"
                href={whatsappUrl(
                  formPreset
                    ? `Доброго дня! Хочу консультацію щодо напряму: ${
                        practices.find((p) => p.id === formPreset)?.title || ""
                      }`
                    : "Доброго дня! Хочу записатися на консультацію.",
                )}
                target="_blank"
                rel="noreferrer"
                onClick={() => trackEvent("whatsapp_click", { source: "cta_chooser" })}
              >
                <Icon name="whatsapp" />
                <span>
                  <strong>WhatsApp</strong>
                  <small>Написати у чат Business</small>
                </span>
              </a>
              <a
                className="cta-option"
                href={`tel:${site.phoneTel}`}
                onClick={() => trackEvent("call_click", { source: "cta_chooser" })}
              >
                <Icon name="phone" />
                <span>
                  <strong>Зателефонувати</strong>
                  <small>{site.phoneDisplay}</small>
                </span>
              </a>
              <button className="cta-option" onClick={() => openForm()}>
                <Icon name="mail" />
                <span>
                  <strong>Форма на сайті</strong>
                  <small>Залишити заявку</small>
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {ctaMode === "form" && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setCtaMode(null);
          }}
          role="presentation"
        >
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="form-modal-title">
            <button className="modal-close" onClick={() => setCtaMode(null)} aria-label="Закрити">
              <Icon name="x" />
            </button>
            <div className="eyebrow">
              <span /> Заявка
            </div>
            <h2 id="form-modal-title">Форма звернення</h2>
            <p>Заповніть поля — після відправлення зможете також надіслати копію у WhatsApp.</p>
            <ConsultationForm
              compact
              presetDirection={formPreset}
              onClose={() => setCtaMode(null)}
              onOpenPrivacy={() => openLegal("privacy")}
            />
          </div>
        </div>
      )}
    </div>
  );
}
