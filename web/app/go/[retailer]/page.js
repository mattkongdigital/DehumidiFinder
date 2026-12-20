import { notFound } from 'next/navigation';
import { getShopLinks } from '../../../lib/data';
import { getRetailers } from '../../../lib/catalogue';
import { staticParams } from '../../../lib/static-params';
import { Redirect } from './[product]/redirect';

// /go/{retailer}/: the outbound hop to a shop's home page through its
// affiliate link, for the Stores menu. Built only for shops the catalogue
// lists that have a programme (meta.json's `shops`, from src/affiliate.js);
// the menu links any other shop directly. Noindex, and robots.txt blocks /go/.
export const dynamicParams = false;

function shopFor(slug) {
  const s = getRetailers().find((r) => r.slug === slug);
  return s?.link ? s : null;
}

export function generateStaticParams() {
  const listed = new Set(getRetailers().map((r) => r.slug));
  const params = Object.keys(getShopLinks()).filter((slug) => listed.has(slug)).map((retailer) => ({ retailer }));
  return staticParams(params, 'retailer');
}

export function generateMetadata({ params }) {
  const s = shopFor(params.retailer);
  if (!s) return {};
  return { title: `Going to ${s.name}`, robots: { index: false, follow: false } };
}

export default function GoShop({ params }) {
  const s = shopFor(params.retailer);
  if (!s) notFound();
  const { url } = s.link;
  return (
    <div className="wrap go">
      <meta httpEquiv="refresh" content={`0;url=${url}`} />
      <Redirect to={url} />
      <h1>Taking you to {s.name}</h1>
      <p><a className="btn" href={url} rel="sponsored nofollow">Continue to {s.name}</a></p>
    </div>
  );
}
