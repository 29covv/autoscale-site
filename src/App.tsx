import { useEffect } from 'react';
import { siteHtml } from './siteHtml';
import './App.css';

// Prevent two initialisations under React StrictMode in development.
let siteScriptLoaded = false;

// Only correct public-facing AI terminology. Keep existing HTML structure,
// styling, script contents, URL destinations, and Calendly prefill unchanged.
function removeAiFromVisibleText(html: string): string {
  const template = document.createElement('template');
  template.innerHTML = html;
  const tidy = (value: string): string => value
    .replace(/\bAI automation\b/gi, match => match === match.toUpperCase() ? 'AUTOMATION' : 'automation')
    .replace(/\bAI solutions\b/gi, 'automation solutions')
    .replace(/\bAI experts\b/gi, 'automation specialists')
    .replace(/Use your clients' data to train AI/gi, "Use your clients' data for unapproved purposes")
    .replace(/\bAI-powered\b/gi, 'automated')
    .replace(/\bAI\b/g, 'automation');

  const walker = document.createTreeWalker(template.content, NodeFilter.SHOW_TEXT);
  let node: Node | null;
  while ((node = walker.nextNode())) {
    const parentTag = node.parentElement?.tagName.toLowerCase();
    if (parentTag === 'script' || parentTag === 'style' || parentTag === 'noscript') continue;
    if (node.textContent && /\bAI\b/i.test(node.textContent)) {
      node.textContent = tidy(node.textContent);
    }
  }
  template.content.querySelectorAll('*').forEach(element => {
    for (const name of ['alt', 'title', 'aria-label', 'placeholder']) {
      const oldValue = element.getAttribute(name);
      if (oldValue && /\bAI\b/i.test(oldValue)) element.setAttribute(name, tidy(oldValue));
    }
  });
  return template.innerHTML;
}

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
  return <div dangerouslySetInnerHTML={{ __html: removeAiFromVisibleText(siteHtml) }} />;
}
