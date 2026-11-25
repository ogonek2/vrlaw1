import { useEffect } from "react";
import {
  absoluteUrl,
  blogPosts,
  formatPostDate,
  getPostBySlug,
  getRelatedPosts,
  postPath,
  type BlogBlock,
  type BlogPost,
} from "./blog";
import { site } from "./content";

function setPageMeta(options: {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  image?: string;
  publishedAt?: string;
  updatedAt?: string;
}) {
  const { title, description, path, type = "website", image, publishedAt, updatedAt } = options;
  document.title = title;

  const ensureMeta = (attr: "name" | "property", key: string, value: string) => {
    let el = document.querySelector(`meta[${attr}="${key}"]`);
    if (!el) {
      el = document.createElement("meta");
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute("content", value);
  };

  ensureMeta("name", "description", description);
  ensureMeta("property", "og:title", title);
  ensureMeta("property", "og:description", description);
  ensureMeta("property", "og:type", type);
  ensureMeta("property", "og:url", absoluteUrl(path));
  if (image) ensureMeta("property", "og:image", image);

  let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!canonical) {
    canonical = document.createElement("link");
    canonical.rel = "canonical";
    document.head.appendChild(canonical);
  }
  canonical.href = absoluteUrl(path);

  const oldJsonLd = document.getElementById("blog-jsonld");
  if (oldJsonLd) oldJsonLd.remove();

  if (type === "article" && publishedAt) {
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = "blog-jsonld";
    script.text = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: title,
      description,
      image: image ? [image] : undefined,
      datePublished: publishedAt,
      dateModified: updatedAt || publishedAt,
      author: {
        "@type": "Person",
        name: site.brandUa,
        url: absoluteUrl("/"),
      },
      publisher: {
        "@type": "Organization",
        name: site.office,
        url: absoluteUrl("/"),
      },
      mainEntityOfPage: absoluteUrl(path),
      inLanguage: "uk-UA",
    });
    document.head.appendChild(script);
  } else if (path === "/blog") {
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = "blog-jsonld";
    script.text = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Blog",
      name: `Блог | ${site.brandUa}`,
      description,
      url: absoluteUrl("/blog"),
      inLanguage: "uk-UA",
      publisher: {
        "@type": "Person",
        name: site.brandUa,
      },
    });
    document.head.appendChild(script);
  }
}

function BlogBody({ blocks }: { blocks: BlogBlock[] }) {
  return (
    <div className="article-body">
      {blocks.map((block, index) => {
        if (block.type === "p") return <p key={index}>{block.text}</p>;
        if (block.type === "h2") return <h2 key={index}>{block.text}</h2>;
        if (block.type === "h3") return <h3 key={index}>{block.text}</h3>;
        if (block.type === "ul") {
          return (
            <ul key={index}>
              {block.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          );
        }
        return (
          <blockquote key={index}>
            <p>{block.text}</p>
            {block.cite && <cite>— {block.cite}</cite>}
          </blockquote>
        );
      })}
    </div>
  );
}

export function BlogCard({
  post,
  onOpen,
  compact = false,
}: {
  post: BlogPost;
  onOpen: (slug: string) => void;
  compact?: boolean;
}) {
  return (
    <article className={`blog-card ${compact ? "compact" : ""}`}>
      <button className="blog-card-media" onClick={() => onOpen(post.slug)} aria-label={post.title}>
        <img src={post.cover} alt={post.coverAlt} loading="lazy" />
      </button>
      <div className="blog-card-copy">
        <div className="blog-card-meta">
          <span>{post.category}</span>
          <span>{formatPostDate(post.publishedAt)}</span>
          <span>{post.readingMinutes} хв</span>
        </div>
        <h3>
          <button type="button" onClick={() => onOpen(post.slug)}>
            {post.title}
          </button>
        </h3>
        <p>{post.excerpt}</p>
        <button type="button" className="text-link blog-card-link" onClick={() => onOpen(post.slug)}>
          Читати статтю →
        </button>
      </div>
    </article>
  );
}

export function BlogIndexPage({
  onHome,
  onOpenPost,
}: {
  onHome: () => void;
  onOpenPost: (slug: string) => void;
}) {
  const posts = [...blogPosts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  useEffect(() => {
    setPageMeta({
      title: `Блог | ${site.brandUa} — адвокат · медіатор`,
      description:
        "Статті про військове, сімейне право, медіацію та правовий супровід бізнесу. Пояснення простою мовою від адвоката Віолетти Рогової.",
      path: "/blog",
    });
  }, []);

  return (
    <main className="blog-page">
      <div className="container">
        <button type="button" className="text-action dark legal-back" onClick={onHome}>
          ← На головну
        </button>
        <header className="blog-page-header">
          <div className="eyebrow">
            <span /> Блог
          </div>
          <h1>Статті та роз’яснення</h1>
          <p>
            Шаблонна стрічка блогу. Після підключення CMS матеріали редагуватимуться без участі
            програміста. Структура сторінок уже підготовлена під SEO.
          </p>
        </header>
        <div className="blog-list">
          {posts.map((post) => (
            <BlogCard key={post.slug} post={post} onOpen={onOpenPost} />
          ))}
        </div>
      </div>
    </main>
  );
}

export function BlogArticlePage({
  slug,
  onHome,
  onBlog,
  onOpenPost,
  onConsult,
}: {
  slug: string;
  onHome: () => void;
  onBlog: () => void;
  onOpenPost: (slug: string) => void;
  onConsult: () => void;
}) {
  const post = getPostBySlug(slug);
  const related = getRelatedPosts(slug);

  useEffect(() => {
    if (!post) {
      setPageMeta({
        title: `Статтю не знайдено | ${site.brandUa}`,
        description: "Запитувана стаття блогу відсутня або була переміщена.",
        path: `/blog/${slug}`,
      });
      return;
    }
    setPageMeta({
      title: `${post.title} | ${site.brandUa}`,
      description: post.description,
      path: postPath(post.slug),
      type: "article",
      image: post.cover,
      publishedAt: post.publishedAt,
      updatedAt: post.updatedAt,
    });
  }, [slug, post]);

  if (!post) {
    return (
      <main className="blog-page">
        <div className="container">
          <h1>Статтю не знайдено</h1>
          <p>Можливо, посилання застаріле. Перейдіть до стрічки блогу.</p>
          <button type="button" className="button button-gold" onClick={onBlog}>
            До блогу
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="article-page">
      <article className="container article-layout">
        <nav className="breadcrumbs" aria-label="Навігаційний шлях">
          <button type="button" onClick={onHome}>
            Головна
          </button>
          <span>/</span>
          <button type="button" onClick={onBlog}>
            Блог
          </button>
          <span>/</span>
          <span>{post.title}</span>
        </nav>

        <header className="article-header">
          <div className="blog-card-meta">
            <span>{post.category}</span>
            <time dateTime={post.publishedAt}>{formatPostDate(post.publishedAt)}</time>
            <span>{post.readingMinutes} хв читання</span>
          </div>
          <h1>{post.title}</h1>
          <p className="article-lead">{post.excerpt}</p>
          <div className="article-author">
            <strong>{site.brandUa}</strong>
            <span>{site.role}</span>
            {post.updatedAt !== post.publishedAt && (
              <span>Оновлено {formatPostDate(post.updatedAt)}</span>
            )}
          </div>
        </header>

        <div className="article-cover">
          <img src={post.cover} alt={post.coverAlt} />
        </div>

        <BlogBody blocks={post.body} />

        <div className="article-tags">
          {post.tags.map((tag) => (
            <span key={tag}>#{tag}</span>
          ))}
        </div>

        <aside className="article-cta">
          <h2>Потрібна консультація з цього питання?</h2>
          <p>Опишіть ситуацію — підкажу можливий формат допомоги та наступні кроки.</p>
          <button type="button" className="button button-gold" onClick={onConsult}>
            Записатися на консультацію
          </button>
        </aside>

        <section className="related-posts">
          <div className="section-heading">
            <div className="eyebrow">
              <span /> Далі читайте
            </div>
            <h2>Схожі матеріали</h2>
          </div>
          <div className="blog-grid">
            {related.map((item) => (
              <BlogCard key={item.slug} post={item} onOpen={onOpenPost} compact />
            ))}
          </div>
        </section>
      </article>
    </main>
  );
}
