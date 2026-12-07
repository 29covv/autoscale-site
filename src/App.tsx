import { useEffect } from 'react';
import { siteHtml } from './siteHtml';
import './App.css';

// Prevent two initialisations under React StrictMode in development.
let siteScriptLoaded = false;

/** AutoScale Systems: responsive broker automation website. */
export default function App() {
  useEffect(() => {
    document.title = 'AutoScale Systems | Automation for UK Commercial Mortgage Brokers';
    let description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!description) {
      description = document.createElement('meta');
      description.name = 'description';
      document.head.appendChild(description);
    }
    description.content = 'Practical, security-first workflow automation for UK commercial mortgage brokers. Faster responses, secure document collection and less administration.';

    let favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!favicon) {
      favicon = document.createElement('link');
      favicon.rel = 'icon';
      document.head.appendChild(favicon);
    }
    favicon.type = 'image/png';
    favicon.href = '/autoscale-mark.png';

    // Inject the original browser script once the site HTML is present.
    if (!siteScriptLoaded) {
      siteScriptLoaded = true;
      const script = document.createElement('script');
      script.src = '/autoscale-site.js';
      script.defer = true;
      script.onerror = () => { siteScriptLoaded = false; };
      document.body.appendChild(script);
    }
  }, []);

  // First-party site content only; not untrusted external HTML.
  return <div dangerouslySetInnerHTML={{ __html: siteHtml }} />;
}

