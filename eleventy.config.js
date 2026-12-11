import fs from "node:fs";

const readJSON = (f) => JSON.parse(fs.readFileSync(new URL(`./src/_data/${f}.json`, import.meta.url), "utf8"));

export default function (cfg) {
  const i18n = readJSON("i18n");
  const site = readJSON("site");
  const icons = readJSON("icons");
  const langs = readJSON("langs");

  /* ---------- static files ---------- */
  cfg.addPassthroughCopy({ "src/assets/clients": "assets/clients" });
  cfg.addPassthroughCopy({ "src/assets/js": "assets/js" });
  cfg.addPassthroughCopy({ "src/assets/og": "assets/og" });
  cfg.addPassthroughCopy({ "src/assets/fonts": "assets/fonts" });
  cfg.addPassthroughCopy({ "src/assets/favicon.png": "assets/favicon.png" });
  cfg.addPassthroughCopy({ "src/assets/mark.webp": "assets/mark.webp" });
  cfg.addPassthroughCopy({ "src/assets/lenis.min.js": "assets/lenis.min.js" });
  cfg.addPassthroughCopy({ "src/google7a8284ec8b69542d.html": "google7a8284ec8b69542d.html" });
  cfg.addWatchTarget("src/assets/css/");

  /* ---------- helpers ---------- */
  const isTodo = (v) => v === undefined || v === null || v === "" || v === "TODO-LM" || (typeof v === "object" && !Array.isArray(v) && Object.values(v).every((x) => x === "TODO-LM"));
  const pick = (v, lang) => (v && typeof v === "object" && !Array.isArray(v) && ("ar" in v || "en" in v) ? v[lang] ?? v.en : v);

  cfg.addFilter("t", (v, lang) => pick(v, lang));
  cfg.addFilter("tr", (key, lang) => {
    const e = i18n[key];
    if (!e) {
      console.warn(`[i18n] missing key: ${key}`);
      return key;
    }
    return e[lang] ?? e.en;
  });
  cfg.addFilter("isTodo", isTodo);
  cfg.addFilter("orTodo", (v, lang, label) => (isTodo(pick(v, lang)) ? label : pick(v, lang)));
  cfg.addFilter("lurl", (path, lang) => `/${lang}${path}`);
  cfg.addFilter("pathKey", (url) => {
    if (!url) return "/";
    const m = url.match(/^\/(ar|en)(\/.*)$/);
    return m ? m[2] : url;
  });
  cfg.addFilter("abs", (url) => site.url + url);
  cfg.addFilter("wa", (msg) => `https://wa.me/${site.whatsapp}${msg ? `?text=${encodeURIComponent(msg)}` : ""}`);
  cfg.addFilter("mailto", (subject, body) => `mailto:${site.email}?subject=${encodeURIComponent(subject || "")}${body ? `&body=${encodeURIComponent(body)}` : ""}`);
  cfg.addFilter("bySlug", (arr, slug) => (arr || []).find((x) => x.slug === slug || x.id === slug));
  cfg.addFilter("bySlugs", (arr, slugs) => (slugs || []).map((s) => (arr || []).find((x) => x.slug === s || x.id === s)).filter(Boolean));
  cfg.addFilter("where", (arr, key, val) => (arr || []).filter((x) => x[key] === val));
  cfg.addFilter("whereTrue", (arr, key) => (arr || []).filter((x) => x[key]));
  cfg.addFilter("flatFaq", (groups) => (groups || []).flatMap((g) => g.items));
  cfg.addFilter("slice2", (arr, a, b) => (arr || []).slice(a, b));
  cfg.addFilter("json", (v) => JSON.stringify(v).replace(/</g, "\\u003c"));
  cfg.addFilter("pad2", (n) => String(n).padStart(2, "0"));
  cfg.addFilter("other", (lang) => (lang === "ar" ? "en" : "ar"));
  cfg.addFilter("dateFmt", (d, lang) => {
    const date = new Date(d);
    if (isNaN(date)) return d;
    return new Intl.DateTimeFormat(lang === "ar" ? "ar-SD-u-nu-latn" : "en-GB", { day: "numeric", month: "long", year: "numeric" }).format(date);
  });
  cfg.addFilter("isoDate", (d) => new Date(d).toISOString().slice(0, 10));
  cfg.addFilter("readTime", (html) => {
    const words = String(html).replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 200));
  });
  cfg.addFilter("wordCount", (html) => String(html).replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length);
  /* add ids to h2 in rendered markdown and expose a table of contents */
  const slugify = (s, i) => "s-" + (i + 1);
  cfg.addFilter("withIds", (html) => {
    let i = 0;
    return String(html).replace(/<h2>(.*?)<\/h2>/g, (_, t) => `<h2 id="${slugify(t, i++)}">${t}</h2>`);
  });
  cfg.addFilter("toc", (html) => {
    const out = [];
    let i = 0;
    String(html).replace(/<h2>(.*?)<\/h2>/g, (_, t) => {
      out.push({ id: slugify(t, i++), text: t.replace(/<[^>]+>/g, "") });
      return "";
    });
    return out;
  });

  cfg.addFilter("mapLinks", (arr, base, lang) => (arr || []).map((x) => ({ title: pick(x.short || x.title, lang), url: `/${lang}/${base}/${x.slug}/`, icon: x.icon })));

  /* ---------- structured data ---------- */
  const languages = readJSON("languages");
  cfg.addFilter("orgLd", (lang) => ({
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${site.url}/#business`,
    name: site.name.en,
    alternateName: site.name.ar,
    slogan: site.tagline[lang],
    url: `${site.url}/${lang}/`,
    logo: `${site.url}/assets/mark.webp`,
    image: `${site.url}/assets/og/home-${lang}.png`,
    telephone: site.phoneE164,
    email: site.email,
    address: { "@type": "PostalAddress", streetAddress: lang === "ar" ? "شارع المطار" : "Airport Street", addressLocality: lang === "ar" ? "بورتسودان" : "Port Sudan", addressCountry: "SD" },
    openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: site.hoursSchema.days, opens: site.hoursSchema.opens, closes: site.hoursSchema.closes }],
    sameAs: Object.values(site.social),
    areaServed: [{ "@type": "Country", name: "Sudan" }, { "@type": "Place", name: "Worldwide (remote)" }],
    knowsLanguage: languages.map((l) => l.code),
    description: lang === "ar" ? "مكتب ترجمة معتمدة في بورتسودان للمستندات القانونية والطبية والأكاديمية والرسمية بأكثر من 20 لغة." : "Certified translation office in Port Sudan for legal, medical, academic and official documents in more than 20 languages."
  }));
  cfg.addFilter("crumbLd", (crumbs, lang) => ({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: i18n["nav.home"][lang], url: `/${lang}/` }, ...crumbs].map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: site.url + c.url }))
  }));
  cfg.addFilter("faqLd", (items, lang) => ({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({ "@type": "Question", name: pick(f.q, lang), acceptedAnswer: { "@type": "Answer", text: String(pick(f.a, lang)).replace(/<[^>]+>/g, "") } }))
  }));
  cfg.addFilter("serviceLd", (svc, lang, url) => ({
    "@context": "https://schema.org",
    "@type": "Service",
    name: pick(svc.title, lang),
    description: pick(svc.summary, lang),
    serviceType: pick(svc.title, lang),
    url: site.url + url,
    provider: { "@id": `${site.url}/#business` },
    areaServed: [{ "@type": "Country", name: "Sudan" }, { "@type": "Place", name: "Worldwide (remote)" }],
    availableLanguage: languages.map((l) => l.code)
  }));

  /* inline SVG icon */
  cfg.addShortcode("icon", (name, cls = "") => {
    const p = icons[name];
    if (!p) console.warn(`[icon] missing: ${name}`);
    return `<svg${cls ? ` class="${cls}"` : ""} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${p || ""}</svg>`;
  });

  /* ---------- generated page lists (language x item) ---------- */
  const cross = (file) => () => {
    const items = readJSON(file);
    return langs.flatMap((lang) => items.map((item) => ({ lang, item })));
  };
  cfg.addGlobalData("servicePages", cross("services"));
  cfg.addGlobalData("documentPages", cross("documents"));
  cfg.addGlobalData("embassyPages", cross("embassies"));
  cfg.addGlobalData("homeVariants", [
    { lang: "ar", url: "/ar/" },
    { lang: "en", url: "/en/" },
    { lang: "ar", url: "/", root: true }
  ]);
  /* reading time per guide and language, from the Markdown source */
  cfg.addGlobalData("guideMinutes", () => {
    const out = {};
    for (const g of readJSON("guides").items) {
      out[g.slug] = {};
      for (const lang of langs) {
        const f = new URL(`./src/guides/${lang}/${g.slug}.md`, import.meta.url);
        const words = fs.existsSync(f) ? fs.readFileSync(f, "utf8").replace(/^---[\s\S]*?---/, "").split(/\s+/).filter(Boolean).length : 1000;
        out[g.slug][lang] = Math.max(1, Math.round(words / (lang === "ar" ? 160 : 210)));
      }
    }
    return out;
  });
  /* the estimator only appears once every document price and the urgent surcharge are real numbers */
  cfg.addGlobalData("estimatorReady", () => {
    const pr = readJSON("pricing");
    const num = (v) => typeof v === "number" || (typeof v === "string" && v !== "TODO-LM" && !isNaN(parseFloat(v)));
    const docs = pr.groups.find((g) => g.id === "documents").rows;
    const urgent = pr.groups.find((g) => g.id === "urgent").rows[0];
    return docs.every((r) => num(r.sdg)) && num(urgent.percent);
  });
  cfg.addGlobalData("buildDate", () => new Date().toISOString().slice(0, 10));

  cfg.addCollection("guides_ar", (api) => api.getFilteredByGlob("src/guides/ar/*.md").sort((a, b) => (a.data.order || 0) - (b.data.order || 0)));
  cfg.addCollection("guides_en", (api) => api.getFilteredByGlob("src/guides/en/*.md").sort((a, b) => (a.data.order || 0) - (b.data.order || 0)));

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    templateFormats: ["njk", "md", "11ty.js"],
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk"
  };
}
