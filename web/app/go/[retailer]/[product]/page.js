import { notFound } from 'next/navigation';
import { getModels, getModel } from '../../../../lib/data';
import { staticParams } from '../../../../lib/static-params';
import { AMAZON_TAG } from '../../../../lib/config';
import { AMAZON_RETAILER, amazonUrl, showAmazon } from '../../../../lib/urls';
import { Redirect } from './redirect';

// /go/{retailer}/{product}/: the outbound hop to a shop. GitHub Pages can't
// send a server redirect, so this is a page that forwards at once (meta
// refresh, then location.replace) and shows a plain link meanwhile. robots.txt
// blocks /go/, and the page is noindex besides. One page per offer.
export const dynamicParams = false;

export function generateStaticParams() {
  const params = getModels().flatMap((m) => [
    ...m.offers.map((o) => ({ retailer: o.retailerSlug, product: m.slug })),
    ...(showAmazon(m, AMAZON_TAG) ? [{ retailer: AMAZON_RETAILER, product: m.slug }] : []),
  ]);
  return staticParams(params, 'retailer', 'product');
}

function offerFor(params) {
  const m = getModel(params.product);
  if (m && showAmazon(m, AMAZON_TAG) && params.retailer === AMAZON_RETAILER) {
    return { m, o: { retailer: 'Amazon', url: amazonUrl(m, AMAZON_TAG) } };
  }
  const o = m?.offers.find((x) => x.retailerSlug === params.retailer);
  return m && o ? { m, o } : null;
}

export function generateMetadata({ params }) {
  const hit = offerFor(params);
  if (!hit) return {};
  return {
    title: `Going to ${hit.o.retailer}`,
    robots: { index: false, follow: false },
  };
}

export default function Go({ params }) {
  const hit = offerFor(params);
  if (!hit) notFound();
  const { m, o } = hit;
  return (
    <div className="wrap go">
      <meta httpEquiv="refresh" content={`0;url=${o.url}`} />
      <Redirect to={o.url} />
      <h1>Taking you to {o.retailer}</h1>
      <p className="muted">For the {m.display}.</p>
      <p><a className="btn" href={o.url} rel="sponsored nofollow">Continue to {o.retailer}</a></p>
    </div>
  );
}
