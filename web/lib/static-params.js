// lib/static-params.js — `output: 'export'` refuses to build a dynamic route
// whose generateStaticParams() returns nothing. With no shop approved, the
// deployed catalogue is empty, so every dynamic route would fail the build.
// An empty list becomes one placeholder, whose page calls notFound(): the
// export writes it as a not-found page (noindex), and nothing links to it.
export const PLACEHOLDER = '_';

export function staticParams(list, ...keys) {
  if (list.length) return list;
  return [Object.fromEntries(keys.map((k) => [k, PLACEHOLDER]))];
}
