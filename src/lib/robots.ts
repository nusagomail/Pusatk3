const AI_BOTS = ['GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended'];

/** robots.txt body. Non-indexable (preview/dev) hosts disallow everything. */
export function buildRobots(site: URL, indexable: boolean): string {
  if (!indexable) return 'User-agent: *\nDisallow: /\n';
  const blocks = ['*', ...AI_BOTS].map((ua) => `User-agent: ${ua}\nAllow: /`);
  return `${blocks.join('\n\n')}\n\nSitemap: ${new URL('/sitemap-index.xml', site).href}\n`;
}
