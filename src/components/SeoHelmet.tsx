import { useEffect } from 'react';

interface SeoProps {
  title?: string;
  description?: string;
}

export const SeoHelmet: React.FC<SeoProps> = ({ title, description }) => {
  useEffect(() => {
    const fullTitle = title
      ? `${title} | Novatic Furniture`
      : 'Novatic Furniture | Affordable Storage Furniture & Organization Solutions';

    document.title = fullTitle;

    if (description) {
      let metaDesc = document.querySelector('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.setAttribute('name', 'description');
        document.head.appendChild(metaDesc);
      }
      metaDesc.setAttribute('content', description);

      let ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogDesc) {
        ogDesc.setAttribute('content', description);
      }
    }

    let ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) {
      ogTitle.setAttribute('content', fullTitle);
    }
  }, [title, description]);

  return null;
};
