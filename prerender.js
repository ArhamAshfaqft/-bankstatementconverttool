import {financeTools} from './src/data/financeTools.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import React from 'react';
import { renderToReadableStream } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { createServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const distDir = path.join(__dirname, 'dist');
const templatePath = path.join(distDir, 'index.html');

// Route mapping for standard pages
const pageRoutes = {
  'AmexPage.jsx': 'american-express',
  'AuditPage.jsx': 'audit-statement',
  'BlogIndexPage.jsx': 'blog',
  'BofAPage.jsx': 'bank-of-america',
  'CapitalOnePage.jsx': 'capital-one',
  'ChasePage.jsx': 'chase',
  'CitiPage.jsx': 'citibank',
  'CreditCardPage.jsx': 'credit-card-parser',
  'CsvToQboPage.jsx': 'csv-to-qbo-converter',
  'DecryptPage.jsx': 'unlock-pdf',
  'MergePage.jsx': 'merge',
  'OfxPage.jsx': 'ofx-converter',
  'PdfToExcelPage.jsx': 'pdf-to-excel-converter',
  'PncPage.jsx': 'pnc',
  'PrivacyPage.jsx': 'privacy',
  'ProtectPage.jsx': 'protect-pdf',
  'QboPage.jsx': 'quickbooks-qbo-converter',
  'QboToCsvPage.jsx': 'qbo-to-csv-converter',
  'QfxToCsvPage.jsx': 'qfx-to-csv-converter',
  'QifToQboPage.jsx': 'qif-to-qbo-converter',
  'ReceiptPage.jsx': 'receipt-scanner',
  'RedactPage.jsx': 'redact',
  'SplitPage.jsx': 'split',
  'TdPage.jsx': 'td-bank',
  'TermsPage.jsx': 'terms',
  'VisualizerPage.jsx': 'visualizer',
  'WellsFargoPage.jsx': 'wells-fargo',
};

async function run() {
  if (!fs.existsSync(templatePath)) {
    console.error('Built template dist/index.html not found! Run npm run build first.');
    process.exit(1);
  }

  const templateHtml = fs.readFileSync(templatePath, 'utf8');
  const { blogPosts } = await import('./src/data/blogPosts.js');
  const { workflowPages } = await import('./src/data/workflowPages.js');
  const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
  const { default: App } = await vite.ssrLoadModule('/src/App.jsx');
  const renderAppRoute = route => renderToReadableStream(
    React.createElement(HelmetProvider, null,
      React.createElement(MemoryRouter, { initialEntries: [route] }, React.createElement(App)))
  );


  const routes = [
    '', ...Object.values(pageRoutes), ...financeTools.map(t=>t.slug),
    ...blogPosts.map(post => 'blog/' + post.slug),
    ...workflowPages.map(page => page.slug)
  ];
  const sitemap = fs.readFileSync(path.join(distDir, 'sitemap.xml'), 'utf8');
  const pending = new Set(Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), match => match[1]));
  if (!pending.size) throw new Error('No URLs found in sitemap');
  try {
    for (const route of routes) {
      // Use the same React metadata for direct visits and client navigation.
      const tags = [];
      const stream = await renderAppRoute('/' + route);
      await stream.allReady;
      const markup = await new Response(stream).text();
      if (markup.includes('<!--$!-->')) throw new Error('Rendering failed for ' + route);
      const body = markup.replace(
        /<title>.*?<\/title>|<meta [^>]*>|<link rel="canonical"[^>]*>|<script type="application\/ld\+json">.*?<\/script>/gs,
        tag => {
          tags.push(tag.replace(/^<(\w+)/, '<$1 data-prerendered'));
          return '';
        }
      );
      const head = tags.join('\n    ');
      const canonical = 'https://www.bankstatementconverttool.com/' + route;
      if (tags.filter(tag => tag.includes('rel="canonical"')).length !== 1 ||
          !head.includes('href="' + canonical + '"') ||
          tags.filter(tag => tag.startsWith('<title ')).length !== 1 ||
          tags.filter(tag => tag.includes('name="description"')).length !== 1) {
        throw new Error('Invalid route metadata for ' + canonical);
      }
      if (pending.delete(canonical) && head.includes('noindex')) {
        throw new Error('Sitemap contains a noindex page: ' + canonical);
      }
      if ((body.match(/<h1[ >]/g) || []).length !== 1) throw new Error('Check heading for ' + canonical);
      const html = templateHtml.replace('<!-- route-head -->', () => head)
        .replace('<div id="root"></div>', () => '<div id="root">' + body + '</div>');
      const dir = path.join(distDir, route);
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, 'index.html'), html);
    }
    if (pending.size) throw new Error('Unmatched sitemap URLs: ' + [...pending].join(', '));
    console.log('Pre-rendered ' + routes.length + ' pages.');
  } finally {
    await vite.close();
  }
}

await run();
