import { buildRobots } from '../lib/robots';
import { getSiteUrl, isIndexable } from '../lib/site';

export const GET = () => {
  const site = getSiteUrl();
  return new Response(buildRobots(site, isIndexable(site)), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
