import { useEffect } from 'react';

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export interface SeoProps {
  title?: string;
  description?: string;
  image?: string;
  canonicalPath?: string;
  type?: 'website' | 'product' | 'article';
  breadcrumbs?: BreadcrumbItem[];
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
}

const DEFAULT_ORIGIN = 'https://shop.novaticfurniture.com';
const DEFAULT_IMAGE = `${DEFAULT_ORIGIN}/assets/aistudio/PNG_image_709db138.png`;

export const SeoHelmet: React.FC<SeoProps> = ({
  title,
  description,
  image,
  canonicalPath,
  type = 'website',
  breadcrumbs,
  jsonLd,
}) => {
  useEffect(() => {
    const origin =
      typeof window !== 'undefined' && window.location.origin.startsWith('http')
        ? window.location.origin
        : DEFAULT_ORIGIN;

    const fullTitle = title
      ? `${title} | Novatic Furniture`
      : 'Novatic Furniture – Affordable Storage Racks & Home Organizers Online India';

    const defaultDesc =
      'Shop heavy-duty multipurpose racks, kitchen organizers, plant stands with wheels & collapsible wardrobes. Factory prices with free pan-India delivery.';
    const finalDesc = description || defaultDesc;
    const finalImage = image || DEFAULT_IMAGE;

    // 1. Page Title
    document.title = fullTitle;

    // 2. Meta description
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', finalDesc);

    // 3. OpenGraph tags
    const setMetaProp = (property: string, content: string) => {
      let el = document.querySelector(`meta[property="${property}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute('property', property);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMetaProp('og:title', fullTitle);
    setMetaProp('og:description', finalDesc);
    setMetaProp('og:type', type);
    setMetaProp('og:image', finalImage);
    setMetaProp('og:site_name', 'Novatic Furniture');

    const canonicalUrl = canonicalPath
      ? `${origin}${canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`}`
      : typeof window !== 'undefined'
      ? window.location.href.split('#')[0].split('?')[0]
      : `${origin}/`;

    setMetaProp('og:url', canonicalUrl);

    // 4. Twitter tags
    const setMetaName = (name: string, content: string) => {
      let el = document.querySelector(`meta[name="${name}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute('name', name);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMetaName('twitter:title', fullTitle);
    setMetaName('twitter:description', finalDesc);
    setMetaName('twitter:image', finalImage);
    setMetaName('twitter:card', 'summary_large_image');

    // 5. Canonical Link
    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    // 6. Dynamic Page-Level JSON-LD injection
    const scriptId = 'page-seo-jsonld';
    let scriptTag = document.getElementById(scriptId) as HTMLScriptElement | null;

    const graphs: Array<Record<string, unknown>> = [];

    // BreadcrumbList Schema
    if (breadcrumbs && breadcrumbs.length > 0) {
      graphs.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((crumb, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: crumb.name,
          item: crumb.url.startsWith('http') ? crumb.url : `${origin}${crumb.url}`,
        })),
      });
    }

    // Additional Custom JSON-LD
    if (jsonLd) {
      if (Array.isArray(jsonLd)) {
        graphs.push(...jsonLd);
      } else {
        graphs.push(jsonLd);
      }
    }

    if (graphs.length > 0) {
      if (!scriptTag) {
        scriptTag = document.createElement('script');
        scriptTag.id = scriptId;
        scriptTag.type = 'application/ld+json';
        document.head.appendChild(scriptTag);
      }
      scriptTag.textContent = JSON.stringify(
        graphs.length === 1 ? graphs[0] : { '@context': 'https://schema.org', '@graph': graphs }
      );
    } else if (scriptTag) {
      scriptTag.remove();
    }

    return () => {
      // Optional cleanup on unmount
    };
  }, [title, description, image, canonicalPath, type, breadcrumbs, jsonLd]);

  return null;
};
