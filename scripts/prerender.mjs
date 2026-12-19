import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const PRERENDER_DIR = path.join(DIST_DIR, '_prerender');

const ORIGIN = 'https://shop.novaticfurniture.com';
const STORE_API_BASE = 'https://novaticfurniture.com/wp-json/wc/store/v1';
const DEFAULT_IMAGE = `${ORIGIN}/assets/aistudio/PNG_image_709db138.png`;

const KNOWN_CATEGORIES = [
  { id: 39, name: 'Multipurpose Racks', slug: 'racks', description: 'Versatile heavy-duty storage racks for every room.' },
  { id: 82, name: 'Kitchen Utility & Organizers', slug: 'kitchen_utility', description: 'Spice racks, sink caddies, dish drainers & rolling kitchen trolleys.' },
  { id: 84, name: 'Bookshelves & Study Trolleys', slug: 'bookshelves', description: 'Multi-tier bookshelves & modular study organizers.' },
  { id: 81, name: 'Foldable Cabinets & Drawers', slug: 'foldable-cabinets', description: 'Foldable storage drawers & acrylic cabinets for compact Indian homes.' },
  { id: 93, name: 'Collapsible Wardrobes', slug: 'collapsible-wardrobe', description: 'Dust-proof portable closets & heavy-duty fabric wardrobes.' },
  { id: 80, name: 'Shoe Racks & Stands', slug: 'shoe-racks', description: 'Movable shoe racks & compact entryway stands.' },
  { id: 83, name: 'Cloth Drying Stands & Ladders', slug: 'ladders', description: 'Anti-slip household step ladders & stainless steel drying racks.' },
  { id: 346, name: 'Plant Stands with Wheels', slug: 'plant-stand', description: '360-degree lockable heavy-duty gamla pot trolleys for balcony and garden.' },
];

const STATIC_PAGES = [
  {
    slug: 'about-us',
    title: 'About Us – Novatic Furniture India',
    description: 'Learn about Novatic Furniture, an Indian direct-to-home manufacturer of rust-proof heavy-duty storage racks, kitchen organizers, and modular furniture.',
    heading: 'About Novatic Furniture',
    body: '<p>Novatic Furniture designs and manufactures heavy-duty, rust-proof storage racks, kitchen trolleys, plant stands with 360-degree wheels, and collapsible wardrobes engineered for modern Indian homes.</p><p>Showroom &amp; Office: C-155, Backside Basement, Phase 2, Mayapuri Industrial Area, New Delhi - 110064.</p>',
  },
  {
    slug: 'contact',
    title: 'Contact Us & Support – Novatic Furniture India',
    description: 'Contact Novatic Furniture support on WhatsApp (+91 80760 08913), phone (+91 9873131758), or email info@novaticfurniture.com for orders and bulk inquiries.',
    heading: 'Contact Novatic Furniture',
    body: '<p>WhatsApp Support &amp; Bulk Orders: +91 80760 08913. Phone Support: +91 9873131758. Email: info@novaticfurniture.com / support@novaticfurniture.com.</p><p>Address: C-155, Backside Basement, Phase 2, Mayapuri Industrial Area, New Delhi - 110064.</p>',
  },
  {
    slug: 'shipping-policy',
    title: 'Shipping & Delivery Policy – Novatic Furniture India',
    description: 'Read Novatic Furniture pan-India free doorstep shipping policy, dispatch timelines, and 19,000+ pincode coverage.',
    heading: 'Shipping & Delivery Policy',
    body: '<p>We offer free pan-India doorstep delivery across 19,000+ serviceable pincodes. Orders are typically dispatched within 24–48 business hours and delivered in 3–6 working days.</p>',
  },
  {
    slug: 'refund-return-policy',
    title: '7-Day Refund & Return Policy – Novatic Furniture India',
    description: 'Easy 7-day replacement and refund guarantee on damaged, defective, or mismatched storage furniture orders from Novatic Furniture.',
    heading: 'Refund & Return Policy',
    body: '<p>Novatic Furniture provides a hassle-free 7-day replacement or refund guarantee for any transit-damaged, defective, or incorrect items.</p>',
  },
  {
    slug: 'privacy-policy',
    title: 'Privacy Policy – Novatic Furniture India',
    description: 'Privacy policy explaining how Novatic Furniture protects your personal details, shipping address, and PhonePe / UPI payment security.',
    heading: 'Privacy Policy',
    body: '<p>Novatic Furniture respects your privacy. All transactions are SSL-encrypted and processed securely via authorized payment gateways.</p>',
  },
  {
    slug: 'terms-and-conditions',
    title: 'Terms & Conditions – Novatic Furniture India',
    description: 'Official terms and conditions governing purchases, pricing, delivery, and warranties on shop.novaticfurniture.com.',
    heading: 'Terms & Conditions',
    body: '<p>Official terms of sale and website usage for Novatic Furniture (shop.novaticfurniture.com).</p>',
  },
  {
    slug: 'faqs',
    title: 'Frequently Asked Questions & Assembly Guides – Novatic Furniture',
    description: 'Answers on weight capacity, anti-rust powder coating, tool-free DIY assembly, shipping times, and bulk orders.',
    heading: 'FAQs & Assembly Guides',
    body: '<p>Find answers about weight capacity (up to 50kg), dual-stage anti-rust electro-powder coating, tool-free snap-fit assembly, and pan-India free shipping.</p>',
  },
  {
    slug: 'policies',
    title: 'Store Policies & Customer Information – Novatic Furniture India',
    description: 'Official shipping, 7-day return, privacy, and terms policies for Novatic Furniture.',
    heading: 'Novatic Furniture Store Policies',
    body: '<p>Review our shipping, refund, privacy, and customer support policies.</p>',
  },
  {
    slug: 'blog',
    title: 'Home Organization Tips & Storage Guides – Novatic Furniture',
    description: 'Practical guides on organizing compact Indian kitchens, balconies, wardrobes, and study rooms with multipurpose racks.',
    heading: 'Home Organization & Storage Guides',
    body: '<p>Discover smart space-saving tips for Indian apartments, kitchens, and balconies.</p>',
  },
];

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function decodeBasicEntities(str) {
  return String(str ?? '')
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(Number(dec)))
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

function cleanText(html) {
  return decodeBasicEntities(String(html ?? '').replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function truncateText(text, max = 156) {
  const clean = cleanText(text);
  if (clean.length <= max) return clean;
  return clean.slice(0, max - 1).trimEnd() + '…';
}

async function fetchJson(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6500);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json', 'User-Agent': 'Novatic-Prerender/1.0' },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function injectSeo(templateHtml, opts) {
  const {
    title,
    description,
    canonical,
    image = DEFAULT_IMAGE,
    type = 'website',
    robots = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    jsonLd = null,
    bodyHtml = '',
  } = opts;

  let html = templateHtml;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(description)}" />`
  );
  html = html.replace(
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="robots" content="${escapeHtml(robots)}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"[^>]*\/?>/i,
    `<link rel="canonical" href="${escapeHtml(canonical)}" id="canonical-url" />`
  );
  html = html.replace(
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:type" content="${escapeHtml(type)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtml(title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtml(description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image" content="${escapeHtml(image)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:image" content="${escapeHtml(image)}" />`
  );

  if (jsonLd) {
    const ldJson = JSON.stringify(jsonLd).replace(/<\/script/gi, '<\\/script');
    html = html.replace(
      /<\/head>/i,
      `    <script id="page-seo-jsonld" type="application/ld+json">${ldJson}</script>\n  </head>`
    );
  }

  const brandedShell = `<div style="min-height:100vh;background:#FAF9F6;color:#242424;font-family:'Plus Jakarta Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif"><div style="background:#2D2A26;height:28px"></div><header style="height:72px;background:#FAF9F6;border-bottom:1px solid #E7E2D8;display:flex;align-items:center"><div style="max-width:1280px;width:100%;margin:0 auto;padding:0 24px;display:flex;align-items:center;justify-content:space-between"><img src="/assets/aistudio/novatic-brand-logo.png" alt="Novatic Furniture" style="height:44px;width:auto;object-fit:contain" /></div></header><div style="max-width:1280px;margin:24px auto;padding:0 24px"><div style="height:210px;border-radius:24px;background:#EFECE6;opacity:0.75"></div></div></div>`;

  if (bodyHtml) {
    html = html.replace(
      /<div\s+id="root"\s*>[\s\S]*?<\/div>/i,
      `<div id="root">${brandedShell}<noscript>${bodyHtml}</noscript></div>`
    );
  }

  return html;
}

function writeSnapshot(relPath, html) {
  const fullPath = path.join(PRERENDER_DIR, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, html, 'utf8');
}

function buildNavHtml(categories) {
  const catLinks = categories
    .map((c) => `<a href="${ORIGIN}/category/${escapeHtml(c.slug)}">${escapeHtml(cleanText(c.name))}</a>`)
    .join(' | ');
  return `<header style="padding:16px 24px;border-bottom:1px solid #e7e2d8"><a href="${ORIGIN}/"><strong>Novatic Furniture</strong></a> &mdash; <a href="${ORIGIN}/shop">Shop All</a> | ${catLinks}</header>`;
}

function buildFooterHtml() {
  return `<footer style="padding:24px;border-top:1px solid #e7e2d8;margin-top:32px"><p>Novatic Furniture &bull; Organised Home is Sweet Home &bull; Free Pan-India Delivery</p><p><a href="${ORIGIN}/about-us">About Us</a> | <a href="${ORIGIN}/contact">Contact Us</a> | <a href="${ORIGIN}/shipping-policy">Shipping Policy</a> | <a href="${ORIGIN}/refund-return-policy">Refund Policy</a> | <a href="${ORIGIN}/privacy-policy">Privacy Policy</a> | <a href="${ORIGIN}/terms-and-conditions">Terms</a> | <a href="${ORIGIN}/faqs">FAQs</a></p></footer>`;
}

async function run() {
  const indexHtmlPath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(indexHtmlPath)) {
    console.warn('[prerender] dist/index.html not found, skipping prerender.');
    return;
  }

  const rawTemplate = fs.readFileSync(indexHtmlPath, 'utf8');
  fs.mkdirSync(PRERENDER_DIR, { recursive: true });
  writeSnapshot('_shell.html', rawTemplate);

  // Attempt to fetch live categories and products from WooCommerce Store API
  const liveCatsRaw = await fetchJson(`${STORE_API_BASE}/products/categories?per_page=100`);
  const categories =
    Array.isArray(liveCatsRaw) && liveCatsRaw.length > 0
      ? liveCatsRaw.filter((c) => (c.count ?? 0) > 0)
      : KNOWN_CATEGORIES;

  const allProducts = [];
  if (Array.isArray(liveCatsRaw)) {
    for (let page = 1; page <= 10; page++) {
      const batch = await fetchJson(`${STORE_API_BASE}/products?per_page=100&page=${page}`);
      if (!Array.isArray(batch) || batch.length === 0) break;
      allProducts.push(...batch);
      if (batch.length < 100) break;
    }
  }

  const navHtml = buildNavHtml(categories);
  const footerHtml = buildFooterHtml();

  const productListHtml =
    allProducts.length > 0
      ? `<ul>${allProducts
          .slice(0, 48)
          .map((p) => {
            const pName = cleanText(p.name);
            const pSlug = p.slug || p.id;
            const minor = Number(p.prices?.currency_minor_unit ?? 2);
            const price = (Number(p.prices?.price ?? 0) / Math.pow(10, minor)).toFixed(0);
            return `<li><a href="${ORIGIN}/product/${escapeHtml(pSlug)}">${escapeHtml(pName)}</a> &mdash; ₹${escapeHtml(price)}</li>`;
          })
          .join('')}</ul>`
      : `<ul>${categories
          .map(
            (c) =>
              `<li><a href="${ORIGIN}/category/${escapeHtml(c.slug)}">${escapeHtml(cleanText(c.name))}</a> &mdash; ${escapeHtml(cleanText(c.description || ''))}</li>`
          )
          .join('')}</ul>`;

  // 1. Prerender Homepage (also written directly into dist/index.html for instant root crawlability)
  const homeBody = `${navHtml}<main style="max-width:1100px;margin:24px auto;padding:16px"><h1>Organised Home is Sweet Home – Novatic Furniture</h1><p>Direct factory-crafted heavy-duty multipurpose racks, kitchen organizers, plant stands with 360-degree wheels, collapsible wardrobes, bookshelves, and shoe racks with free pan-India delivery.</p><h2>Shop by Category</h2><ul>${categories
    .map((c) => `<li><a href="${ORIGIN}/category/${escapeHtml(c.slug)}">${escapeHtml(cleanText(c.name))}</a></li>`)
    .join('')}</ul><h2>Featured Storage Organizers</h2>${productListHtml}</main>${footerHtml}`;

  const homeHtml = injectSeo(rawTemplate, {
    title: 'Novatic Furniture – Affordable Storage Racks & Home Organizers Online India',
    description:
      'Shop heavy-duty multipurpose racks, kitchen organizers, plant stands with wheels & collapsible wardrobes. Factory prices with free pan-India delivery.',
    canonical: `${ORIGIN}/`,
    bodyHtml: homeBody,
  });

  // Update dist/index.html with clean root prerendered HTML while keeping a clean copy for dynamic fallback
  fs.writeFileSync(indexHtmlPath, homeHtml, 'utf8');
  writeSnapshot('index.html', homeHtml);

  // 2. Prerender /shop
  const shopBody = `${navHtml}<main style="max-width:1100px;margin:24px auto;padding:16px"><h1>All Storage &amp; Organization Furniture</h1><p>Browse heavy duty storage racks, kitchen shelves, collapsible wardrobes, plant stands, and shoe racks with free delivery across India.</p>${productListHtml}</main>${footerHtml}`;
  writeSnapshot(
    'shop.html',
    injectSeo(rawTemplate, {
      title: 'Buy Multipurpose Storage Racks & Organizers Online – Novatic Furniture India',
      description:
        'Browse heavy duty storage racks, kitchen shelves, collapsible wardrobes, plant stands, and shoe racks with free delivery across India.',
      canonical: `${ORIGIN}/shop`,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'Novatic Furniture Storage Catalog',
        url: `${ORIGIN}/shop`,
      },
      bodyHtml: shopBody,
    })
  );

  // 3. Prerender Categories
  for (const cat of categories) {
    const catName = cleanText(cat.name);
    const catProds = allProducts.filter((p) =>
      Array.isArray(p.categories) && p.categories.some((c) => c.slug === cat.slug || c.id === cat.id)
    );
    const catList =
      catProds.length > 0
        ? `<ul>${catProds
            .map((p) => `<li><a href="${ORIGIN}/product/${escapeHtml(p.slug || p.id)}">${escapeHtml(cleanText(p.name))}</a></li>`)
            .join('')}</ul>`
        : '';
    const catBody = `${navHtml}<main style="max-width:1100px;margin:24px auto;padding:16px"><nav><a href="${ORIGIN}/">Home</a> &rsaquo; <a href="${ORIGIN}/shop">Categories</a> &rsaquo; <span>${escapeHtml(catName)}</span></nav><h1>${escapeHtml(catName)} – Storage &amp; Home Organization</h1><p>${escapeHtml(cleanText(cat.description || `Explore our collection of ${catName} storage and organization furniture with free delivery across India.`))}</p>${catList}</main>${footerHtml}`;

    writeSnapshot(
      `category/${cat.slug}.html`,
      injectSeo(rawTemplate, {
        title: `${catName} – Multipurpose Storage & Home Organization | Novatic Furniture`,
        description: `Explore our collection of ${catName} storage and organization furniture. Heavy duty rust-proof designs with free delivery across India.`,
        canonical: `${ORIGIN}/category/${cat.slug}`,
        image: cat.image?.src || DEFAULT_IMAGE,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
                { '@type': 'ListItem', position: 2, name: 'Shop', item: `${ORIGIN}/shop` },
                { '@type': 'ListItem', position: 3, name: catName, item: `${ORIGIN}/category/${cat.slug}` },
              ],
            },
            {
              '@type': 'CollectionPage',
              name: `${catName} – Storage Furniture Collection`,
              url: `${ORIGIN}/category/${cat.slug}`,
            },
          ],
        },
        bodyHtml: catBody,
      })
    );
  }

  // 4. Prerender Static Pages
  for (const pg of STATIC_PAGES) {
    const pgBody = `${navHtml}<main style="max-width:960px;margin:24px auto;padding:16px"><h1>${escapeHtml(pg.heading)}</h1>${pg.body}</main>${footerHtml}`;
    writeSnapshot(
      `${pg.slug}.html`,
      injectSeo(rawTemplate, {
        title: pg.title,
        description: pg.description,
        canonical: `${ORIGIN}/${pg.slug}`,
        bodyHtml: pgBody,
      })
    );
  }

  // 5. Prerender Individual Products & Refresh dist/sitemap.xml when live catalog is available
  const validProducts = allProducts.filter(
    (p) => p.slug && !/^\d+$/.test(String(p.slug)) && !String(p.slug).toLowerCase().includes('-test')
  );

  for (const prod of validProducts) {
    const pName = cleanText(prod.name);
    const pSlug = prod.slug;
    const pUrl = `${ORIGIN}/product/${pSlug}`;
    const pShort = cleanText(prod.short_description);
    const pFull = cleanText(prod.description);
    const metaDesc = truncateText(
      pShort || pFull || `Buy ${pName} online from Novatic Furniture with free pan-India delivery.`,
      156
    );
    const pImg = prod.images?.[0]?.src || DEFAULT_IMAGE;
    const minor = Number(prod.prices?.currency_minor_unit ?? 2);
    const priceNum = (Number(prod.prices?.price ?? 0) / Math.pow(10, minor)).toFixed(2);
    const inStock = Boolean(prod.is_in_stock);
    const primaryCat = prod.categories?.[0];

    const productSchema = {
      '@type': 'Product',
      name: pName,
      image: (prod.images || []).map((im) => im.src),
      description: pShort || pName,
      sku: prod.sku || `NOV-${prod.id}`,
      brand: { '@type': 'Brand', name: 'Novatic Furniture' },
      offers: {
        '@type': 'Offer',
        price: priceNum,
        priceCurrency: 'INR',
        availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        itemCondition: 'https://schema.org/NewCondition',
        url: pUrl,
        seller: { '@type': 'Organization', name: 'Novatic Furniture' },
      },
    };

    if (Number(prod.average_rating) > 0 && Number(prod.review_count) > 0) {
      productSchema.aggregateRating = {
        '@type': 'AggregateRating',
        ratingValue: String(prod.average_rating),
        reviewCount: String(prod.review_count),
      };
    }

    const breadcrumbItems = [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: 'Shop', item: `${ORIGIN}/shop` },
      ...(primaryCat
        ? [
            {
              '@type': 'ListItem',
              position: 3,
              name: cleanText(primaryCat.name),
              item: `${ORIGIN}/category/${primaryCat.slug}`,
            },
            { '@type': 'ListItem', position: 4, name: pName, item: pUrl },
          ]
        : [{ '@type': 'ListItem', position: 3, name: pName, item: pUrl }]),
    ];

    const pBody = `${navHtml}<main style="max-width:1100px;margin:24px auto;padding:16px"><h1>${escapeHtml(pName)}</h1><img src="${escapeHtml(pImg)}" alt="${escapeHtml(pName)}" style="max-width:420px;height:auto" /><p><strong>Price: ₹${escapeHtml(priceNum)}</strong> &bull; ${inStock ? 'In Stock' : 'Out of Stock'} &bull; Free Pan-India Delivery</p>${pShort ? `<p>${escapeHtml(pShort)}</p>` : ''}${pFull ? `<p>${escapeHtml(pFull)}</p>` : ''}</main>${footerHtml}`;

    writeSnapshot(
      `product/${pSlug}.html`,
      injectSeo(rawTemplate, {
        title: `${pName} – Buy Online | Novatic Furniture India`,
        description: metaDesc,
        canonical: pUrl,
        image: pImg,
        type: 'product',
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [{ '@type': 'BreadcrumbList', itemListElement: breadcrumbItems }, productSchema],
        },
        bodyHtml: pBody,
      })
    );
  }

  if (validProducts.length > 0) {
    const today = new Date().toISOString().slice(0, 10);
    const urls = [
      { loc: `${ORIGIN}/`, changefreq: 'daily', priority: '1.0' },
      { loc: `${ORIGIN}/shop`, changefreq: 'daily', priority: '0.9' },
      ...categories.map((c) => ({
        loc: `${ORIGIN}/category/${c.slug}`,
        changefreq: 'weekly',
        priority: '0.85',
      })),
      ...validProducts.map((p) => ({
        loc: `${ORIGIN}/product/${p.slug}`,
        changefreq: 'weekly',
        priority: '0.80',
      })),
      ...STATIC_PAGES.filter((pg) => pg.slug !== 'policies' && pg.slug !== 'blog').map((pg) => ({
        loc: `${ORIGIN}/${pg.slug}`,
        changefreq: 'monthly',
        priority: '0.65',
      })),
    ];

    const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map(
        (u) =>
          `  <url>\n    <loc>${escapeHtml(u.loc)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
      )
      .join('\n')}\n</urlset>\n`;

    fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');
  }

  console.log(
    `[prerender] Generated SEO snapshots in dist/_prerender (${categories.length} categories, ${validProducts.length} products, ${STATIC_PAGES.length} static pages).`
  );
}

run().catch((err) => {
  console.warn('[prerender] Non-fatal error during prerender:', err?.message || err);
});
