import Link from 'next/link';
import { AMAZON_TAG, EBAY_CAMPAIGN, SKIMLINKS_ID } from '../../lib/config';
import { DISCLOSURE_PATH, STORES_PATH } from '../../lib/urls';
import { getModels } from '../../lib/data';
import { usesSovrn, usesAwin, sovrnLinkedShops } from '../../lib/catalogue';
import { LegalPage, Contact } from '../../components/legal';

export const metadata = {
  title: 'How we make money',
  description: 'How DehumidiFinder is paid, and why it never changes the order prices are listed in.',
  alternates: { canonical: DISCLOSURE_PATH },
};

const listWords = (w) => (w.length < 2 ? w.join('') : `${w.slice(0, -1).join(', ')} and ${w[w.length - 1]}`);

export default function Disclosure() {
  const live = getModels().length > 0;
  const sovrn = usesSovrn();
  const awin = usesAwin();
  const sovrnLinked = sovrnLinkedShops();
  const payers = [AMAZON_TAG && 'Amazon', EBAY_CAMPAIGN && 'eBay', (sovrn || sovrnLinked.length > 0) && 'the stores we link to through Sovrn', awin && 'the stores we link to through Awin'].filter(Boolean);
  return (
    <LegalPage
      description={metadata.description}
      path={DISCLOSURE_PATH}
      title="How we make money"
      lead="DehumidiFinder is free to use. Some links to retailers may earn us a commission. Here’s how that works, and what it never changes."
      updated="2026-12-31"
    >
      <h2>Affiliate links</h2>
      <p>
        When a retailer runs an affiliate programme and accepts us into it, our links to that retailer become affiliate links. If you follow one and buy something, the retailer may pay us a small commission. You pay the same price either way.
      </p>
      {sovrn ? (
        <p>
          Prices from some stores, marked on our <Link href={STORES_PATH}>stores page</Link>, come through Sovrn, an affiliate network. Our links to those stores are Sovrn affiliate links: if you buy through one, the store pays Sovrn a commission and Sovrn shares it with us.
        </p>
      ) : null}
      {sovrnLinked.length > 0 ? (
        <p>
          {sovrn ? `Our links to ${listWords(sovrnLinked)} go through Sovrn too, though we read ${sovrnLinked.length === 1 ? 'its' : 'their'} prices from ${sovrnLinked.length === 1 ? 'its' : 'their'} own catalogue.` : `Our links to ${listWords(sovrnLinked)} go through Sovrn, an affiliate network, though we read ${sovrnLinked.length === 1 ? 'its' : 'their'} prices from ${sovrnLinked.length === 1 ? 'its' : 'their'} own catalogue.`} If you buy through one, the store pays Sovrn a commission and Sovrn shares it with us.
        </p>
      ) : null}
      {awin ? (
        <p>
          Some stores we read directly run their affiliate programme through Awin, another affiliate network. Our links to those stores are Awin affiliate links: if you buy through one, the store pays a commission through Awin.
        </p>
      ) : null}
      {SKIMLINKS_ID ? (
        <p>
          We also use Skimlinks, a service that can turn a link to a retailer into an affiliate link when that retailer works with it. Skimlinks then shares any commission with us.
        </p>
      ) : null}
      {AMAZON_TAG ? (
        <p>
          <strong>As an Amazon Associate we earn from qualifying purchases.</strong> Our links to Amazon are affiliate links. We don’t show Amazon’s prices, because we can’t keep them up to date.
        </p>
      ) : null}
      {EBAY_CAMPAIGN ? (
        <p>
          <strong>As an eBay Partner Network affiliate, we earn from qualifying purchases.</strong> Our links to eBay are affiliate links. They open an eBay search for the model, and we don’t show eBay’s prices, because each seller sets their own.
        </p>
      ) : null}
      <p>
        {payers.length
          ? `Apart from ${payers.length < 2 ? payers[0] : `${payers.slice(0, -1).join(', ')} and ${payers[payers.length - 1]}`}, none of the retailers we list pays us yet. `
          : 'At the moment, none of the retailers we list pays us. '}
        If a retailer asks us to stop listing it, we will, and we’ll update this page as any of this changes.
      </p>

      <h2>What payment never changes</h2>
      <ul>
        <li>The order of prices. On every product page the cheapest price comes first (leaving aside any we know are out of stock), whoever sells it, and whether or not that retailer pays us.</li>
        <li>Which models we list. A model is listed because a retailer we compare sells it, not because anyone paid for it.</li>
        <li>The specs. They come from each maker’s own spec sheet or manual, or, where we can’t read that yet, from a retailer’s own product listing, which the product page names. No one pays to change them.</li>
      </ul>

      <h2>How links are marked</h2>
      <p>
        Links to retailers go through a short redirect on our site (an address starting /go/) and carry the <code>sponsored</code> label search engines look for, so they’re easy to tell apart from our own pages.
      </p>

      {live && (
        <p>
          You can see every retailer we compare on our <Link href={STORES_PATH}>stores page</Link>.
        </p>
      )}

      <h2>Questions</h2>
      <p>If you have a question about how we’re paid, <Contact />.</p>
    </LegalPage>
  );
}
