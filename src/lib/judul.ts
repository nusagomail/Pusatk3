/**
 * Page title for <title>, og:title and twitter:title. Google shows about 60–65 characters of a title, so a long
 * title drops its " | brand" suffix instead of getting cut off in search results. Titles that fit keep it.
 */
export const batasJudul = 65;

export const judulHalaman = (title: string): string => {
  if (title.length <= batasJudul) return title;
  const m = title.match(/^(.+?) \| [^|]+$/);
  return m ? m[1]! : title;
};
