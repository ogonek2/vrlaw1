export type BlogCategory =
  | "Військове право"
  | "Сімейне право"
  | "Медіація"
  | "Бізнес"
  | "Корисне";

export type BlogBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "quote"; text: string; cite?: string };

export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  description: string;
  category: BlogCategory;
  tags: string[];
  cover: string;
  coverAlt: string;
  publishedAt: string;
  updatedAt: string;
  readingMinutes: number;
  featured?: boolean;
  body: BlogBlock[];
};

export const blogPosts: BlogPost[] = [
  {
    slug: "vidstrochka-vid-pryzovu-shcho-varto-znaty",
    title: "Відстрочка від призову: що варто знати до звернення",
    excerpt:
      "Короткий огляд підстав, документів і типових помилок при оформленні відстрочки від призову.",
    description:
      "Відстрочка від призову: підстави, документи, поширені помилки та коли варто звернутися до адвоката. Пояснення простою мовою.",
    category: "Військове право",
    tags: ["відстрочка", "мобілізація", "ТЦК"],
    cover:
      "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1400&q=80",
    coverAlt: "Юридичні документи на столі",
    publishedAt: "2026-11-05",
    updatedAt: "2026-11-05",
    readingMinutes: 6,
    featured: true,
    body: [
      {
        type: "p",
        text: "Це шаблонна стаття для блогу. Після підключення CMS текст замінюється редакційними матеріалами адвоката. Нижче — структура, зручна для SEO і читання.",
      },
      {
        type: "h2",
        text: "Коли виникає потреба в правовій оцінці",
      },
      {
        type: "p",
        text: "Перед поданням документів важливо зрозуміти, яка саме підстава застосовується у вашій ситуації, які підтвердження потрібні та які строки варто врахувати.",
      },
      {
        type: "ul",
        items: [
          "Перевірити актуальність підстави за законодавством",
          "Зібрати повний пакет підтверджувальних документів",
          "Зафіксувати дати звернень і відповідей органів",
          "Оцінити ризики відмови та варіанти оскарження",
        ],
      },
      {
        type: "h2",
        text: "Типові помилки",
      },
      {
        type: "p",
        text: "Найчастіше проблеми виникають через неповний пакет документів, застарілі довідки або відсутність чіткої аргументації у заяві.",
      },
      {
        type: "quote",
        text: "Чим раніше зібрано докази і зрозуміла стратегія, тим менше простору для формальних відмов.",
        cite: "Віолетта Рогова",
      },
      {
        type: "h3",
        text: "Коли потрібна консультація",
      },
      {
        type: "p",
        text: "Якщо є відмова, суперечливі документи або стислі строки — доцільно отримати індивідуальну консультацію до наступних дій.",
      },
    ],
  },
  {
    slug: "mediatsiya-chy-sud-yak-obraty",
    title: "Медіація чи суд: як обрати формат вирішення спору",
    excerpt:
      "Порівняння позасудового врегулювання та судового шляху: строки, конфіденційність і контроль над результатом.",
    description:
      "Медіація чи суд: коли доречне позасудове врегулювання, а коли потрібен судовий захист. Практичні критерії вибору.",
    category: "Медіація",
    tags: ["медіація", "переговори", "спір"],
    cover:
      "https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=1400&q=80",
    coverAlt: "Переговори за столом",
    publishedAt: "2026-10-28",
    updatedAt: "2026-10-30",
    readingMinutes: 5,
    featured: true,
    body: [
      {
        type: "p",
        text: "Шаблонна стаття. Мета сторінки — показати SEO-структуру матеріалу: зрозумілий H1, підзаголовки H2/H3, короткий lead і практичні висновки.",
      },
      {
        type: "h2",
        text: "Коли медіація дає перевагу",
      },
      {
        type: "ul",
        items: [
          "Сторони готові говорити і шукати компроміс",
          "Важливі конфіденційність і збереження відносин",
          "Потрібен контроль над умовами домовленості",
        ],
      },
      {
        type: "h2",
        text: "Коли доречніший судовий захист",
      },
      {
        type: "p",
        text: "Якщо інша сторона ухиляється від діалогу, є ризик втрати майна або потрібні забезпечувальні заходи — судовий шлях може бути ефективнішим.",
      },
      {
        type: "quote",
        text: "Правильний формат — той, що реально вирішує задачу клієнта, а не лише «веде справу».",
      },
    ],
  },
  {
    slug: "rozirvannya-shlyubu-ta-podil-mayna",
    title: "Розірвання шлюбу та поділ майна: з чого почати",
    excerpt:
      "Базовий алгоритм дій: документи, домовленість сторін, аліменти та ризики самостійного поділу майна.",
    description:
      "Розірвання шлюбу та поділ майна: з чого почати, які документи підготувати і коли потрібна правова допомога.",
    category: "Сімейне право",
    tags: ["розлучення", "поділ майна", "аліменти"],
    cover:
      "https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=1400&q=80",
    coverAlt: "Сім’я на прогулянці",
    publishedAt: "2026-10-12",
    updatedAt: "2026-10-18",
    readingMinutes: 7,
    featured: true,
    body: [
      {
        type: "p",
        text: "Шаблонний матеріал для сімейно-правової тематики. Після запуску CMS тут з’являться авторські тексти адвоката.",
      },
      {
        type: "h2",
        text: "Перший крок — зібрати факти",
      },
      {
        type: "p",
        text: "Дата реєстрації шлюбу, склад спільного майна, наявність дітей, попередні домовленості — це основа для будь-якої стратегії.",
      },
      {
        type: "h2",
        text: "Домовленість або суд",
      },
      {
        type: "p",
        text: "Якщо сторони готові зафіксувати умови письмово, можна уникнути тривалого процесу. Інакше готується судовий захист інтересів.",
      },
      {
        type: "h3",
        text: "На що звернути увагу",
      },
      {
        type: "ul",
        items: [
          "Підтвердження права власності та джерела коштів",
          "Питання проживання і спілкування з дитиною",
          "Аліменти та можлива заборгованість",
        ],
      },
    ],
  },
  {
    slug: "dogovirna-robota-dlya-biznesu",
    title: "Договірна робота для бізнесу: мінімум ризиків на старті",
    excerpt:
      "Чому шаблонний договір «з інтернету» часто дорожчий за правку юриста до підписання.",
    description:
      "Договірна робота для бізнесу: як зменшити юридичні ризики до підписання договору та що перевірити в контракті.",
    category: "Бізнес",
    tags: ["договори", "бізнес", "ризики"],
    cover:
      "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1400&q=80",
    coverAlt: "Бізнес-документи та ноутбук",
    publishedAt: "2026-09-20",
    updatedAt: "2026-09-22",
    readingMinutes: 4,
    body: [
      {
        type: "p",
        text: "Шаблонна стаття про договірну роботу. Структура розрахована під пошукові запити та швидке сканування тексту.",
      },
      {
        type: "h2",
        text: "Що перевірити до підписання",
      },
      {
        type: "ul",
        items: [
          "Предмет договору і результат робіт",
          "Строки, оплата, відповідальність сторін",
          "Порядок зміни і розірвання",
          "Підсудність і спосіб врегулювання спорів",
        ],
      },
      {
        type: "h2",
        text: "Висновок",
      },
      {
        type: "p",
        text: "Коротка правова експертиза до підписання зазвичай дешевша за спір після порушення умов.",
      },
    ],
  },
];

export function getPostBySlug(slug: string) {
  return blogPosts.find((post) => post.slug === slug);
}

export function getRelatedPosts(slug: string, limit = 3) {
  const current = getPostBySlug(slug);
  if (!current) return blogPosts.slice(0, limit);
  return blogPosts
    .filter((post) => post.slug !== slug)
    .sort((a, b) => {
      const sameCategory =
        Number(b.category === current.category) - Number(a.category === current.category);
      if (sameCategory !== 0) return sameCategory;
      return b.publishedAt.localeCompare(a.publishedAt);
    })
    .slice(0, limit);
}

export function getLatestPosts(limit = 3) {
  return [...blogPosts]
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, limit);
}

export function formatPostDate(iso: string) {
  return new Intl.DateTimeFormat("uk-UA", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${iso}T12:00:00`));
}

export function postPath(slug: string) {
  return `/blog/${slug}`;
}

export function absoluteUrl(path: string) {
  return `https://vrlawmediation.com${path}`;
}
