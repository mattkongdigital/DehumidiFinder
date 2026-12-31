import Link from 'next/link';
import { getModels, getUpdatedAt, SITE_URL } from '../../lib/data';
import { getBrands, getRetailers, usesSovrn, sovrnLinkedShops } from '../../lib/catalogue';
import {
  ABOUT_PATH, DISCLOSURE_PATH, PRIVACY_PATH, STORES_PATH, GUIDES_PATH, HUBS_PATH,
  SIZE_FINDER_PATH, CALCULATOR_PATH, DRYING_COST_PATH,
} from '../../lib/urls';
import { getGuides } from '../../lib/guides';
import { AMAZON_TAG, EBAY_CAMPAIGN, SKIMLINKS_ID, CONTACT_EMAIL } from '../../lib/config';
import { plural, longDate } from '../../lib/format';
import { Breadcrumbs } from '../../components/breadcrumbs';
import { Contact } from '../../components/legal';

export const metadata = {
  title: 'About us',
  description: 'Who DehumidiFinder is, why it exists, how we collect prices and specs, and how the site is paid for.',
  alternates: { canonical: ABOUT_PATH },
};

// Always published, like the legal pages. Everything that depends on the
// catalogue (the figures, links to the tools, stores and guides) appears only
// once those pages exist, so the holding page never links to a 404.
export default function About() {
  const models = getModels();
  const live = models.length > 0;
  const shops = getRetailers();
  const brands = getBrands();
  const guides = getGuides();
  const updated = getUpdatedAt();
  const withMakerSpecs = models.filter((m) => m.specs?.source).length;
  const sovrn = usesSovrn();
  const sovrnLinked = sovrnLinkedShops();

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    url: `${SITE_URL}${ABOUT_PATH}`,
    name: 'About DehumidiFinder',
    description: metadata.description,
    inLanguage: 'en-GB',
    mainEntity: {
      '@type': 'Organization',
      name: 'DehumidiFinder',
      url: SITE_URL,
      logo: `${SITE_URL}/brand/dehumidifinder-logo.svg`,
      ...(CONTACT_EMAIL ? { email: CONTACT_EMAIL } : {}),
      areaServed: 'GB',
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <section className="band">
        <div className="wrap band-inner">
          <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'About us' }]} />
          <h1>About DehumidiFinder</h1>
          <p className="lead">
            DehumidiFinder is an independent UK site that helps you choose a dehumidifier and pay a fair price for it. We put each model’s prices from several UK shops side by side, show its published specs in one consistent format, and explain what they mean in plain English.
          </p>
        </div>
      </section>

      {live && (
        <section className="wrap section" aria-label="DehumidiFinder in numbers">
          <dl className="about-facts">
            <div>
              <dt>Models compared</dt>
              <dd className="tabular">{models.length}</dd>
            </div>
            <div>
              <dt>UK stores</dt>
              <dd className="tabular">{shops.length}</dd>
            </div>
            <div>
              <dt>Brands</dt>
              <dd className="tabular">{brands.length}</dd>
            </div>
            <div>
              <dt>Prices checked</dt>
              <dd>Daily</dd>
            </div>
          </dl>
          {updated && <p className="small muted about-updated">Prices last checked on {longDate(updated)}.</p>}
        </section>
      )}

      <article className="wrap section prose about">
        <h2>Why we built it</h2>
        <p>
          Buying a dehumidifier should be simple, but it rarely is. The same model can cost noticeably more at one shop than another, and prices move week to week. Specs are just as hard to compare: one listing quotes litres a day at 30°C and 80% humidity, another at 27°C and 60%, and a third gives a figure with no test conditions at all. Two machines that look the same on paper can be very different in a cold British spare room.
        </p>
        <p>
          DehumidiFinder exists to cut through that. We want you to be able to see, on one page, what a model actually is, what it costs to buy and run, and where it’s cheapest today.
        </p>

        <h2>What you’ll find here</h2>
        <ul>
          <li>
            <strong>Price comparison.</strong> Every model page lists the price at each store we compare, cheapest first, with a price history once we’ve recorded enough days.
          </li>
          <li>
            <strong>Specs in one format.</strong> Extraction rate with its test conditions, tank size, noise, power, weight, room size and features such as laundry mode, a humidistat or continuous drainage.
          </li>
          <li>
            <strong>Shortlists by problem, type and litres removed a day.</strong>{' '}
            {live
              ? <>Start from <Link href={HUBS_PATH}>drying washing, mould, a bedroom or a caravan</Link>, or from the type or litres a day you need, and filter from there.</>
              : <>Start from drying washing, mould, a bedroom or a caravan, or from the type or litres a day you need, and filter from there.</>}
          </li>
          <li>
            <strong>Free tools.</strong>{' '}
            {live
              ? <>The <Link href={SIZE_FINDER_PATH}>size finder</Link> suggests the litres a day your space needs, and the <Link href={CALCULATOR_PATH}>running cost calculator</Link> works out what a model costs an hour, a day and a year at today’s energy price cap. The <Link href={DRYING_COST_PATH}>clothes drying cost calculator</Link> sets a dehumidifier against a tumble dryer and the radiators.</>
              : <>A size finder suggests the litres a day your space needs, and a running cost calculator works out what a model costs to run at today’s energy price cap. A clothes drying cost calculator sets a dehumidifier against a tumble dryer and the radiators.</>}
          </li>
          {guides.length > 0 && (
            <li>
              <strong>Buying guides.</strong> Plain answers to the questions that matter, such as which type to choose and what size you need. <Link href={GUIDES_PATH}>Read the guides</Link>.
            </li>
          )}
        </ul>

        <h2>How we collect prices</h2>
        <p>
          {live
            ? <>We compare {plural(shops.length, 'UK retailer')} at the moment. </>
            : null}
          Once a day we read each store’s own public product catalogue, keep the dehumidifiers, and leave out accessories, spare filters and refurbished, graded or ex-display units.
          {sovrn ? ' Prices from some larger stores come instead through Sovrn, an affiliate network that collects them from each store’s product feed, and we look each model up there by its barcode.' : ''}
          {' '}Each listing is then matched to a model by its barcode, or by the model code in its title. If we can’t match a listing with confidence, it stays off the site rather than risk showing you the wrong machine.
        </p>
        <p>
          Prices on each model page are sorted cheapest first, whoever sells it. Listings we know are out of stock sit at the bottom{sovrn ? ', and prices that come through Sovrn say “Stock not confirmed”, because Sovrn doesn’t tell us' : ''}. Shops can change prices at any time, so always check the final price on their site before you buy.
          {live && <> See <Link href={STORES_PATH}>every store we compare</Link>.</>}
        </p>

        <h2>Where the specs come from</h2>
        <p>
          We enter each model’s specs by hand from the maker’s own spec sheet or manual{live && withMakerSpecs > 0 ? `, which we’ve done for ${withMakerSpecs} of the ${models.length} models so far` : ''}. Where we can’t read the maker’s figures yet, we fill the gaps from a store’s own product listing, and the model page says so and names the listing. A maker’s figure always replaces a store’s once we have it.
        </p>
        <p>
          We never guess. A spec we haven’t checked shows as a dash, and a model with unchecked specs is left out of any filter that depends on them, rather than counted as passing it.
        </p>

        <h2>How we decide what to show</h2>
        <p>
          There are no paid placements, sponsored rankings or “best buy” awards on DehumidiFinder. A model is listed because a store we compare sells it, not because anyone paid for it. Shortlists follow published specs and simple rules we can explain: a model with a laundry mode appears under drying clothes, one rated at 40 dB or quieter under bedrooms, a desiccant or mini model under caravans and boats. Lists are sorted by price unless you choose another order.
        </p>
        <p>
          We don’t write scores or verdicts yet, because we’d rather not publish an opinion we can’t back up. If we add them, we’ll explain here exactly how they’re worked out.
        </p>

        <h2>Independence and how we’re paid</h2>
        <p>
          DehumidiFinder is free to use and isn’t owned by, or affiliated with, any retailer or manufacturer. To pay for the site, some links to retailers may become affiliate links: if you follow one and buy something, the retailer may pay us a small commission, at no extra cost to you.
          {AMAZON_TAG ? ' As an Amazon Associate we earn from qualifying purchases.' : ''}
          {EBAY_CAMPAIGN ? ' As an eBay Partner Network affiliate, we earn from qualifying purchases.' : ''}
          {sovrn ? ' Links to the stores whose prices come through Sovrn are Sovrn affiliate links.' : ''}
          {sovrnLinked.length > 0 ? ` Our links to ${sovrnLinked.join(' and ')} are Sovrn affiliate links${sovrn ? ' too' : ''}.` : ''}
          {SKIMLINKS_ID ? ' We also use Skimlinks, which can turn a link to a retailer into an affiliate link where that retailer works with it.' : ''}
        </p>
        <p>
          Commission never changes the order of prices, which models we list or what their specs say. Links to retailers go through a short redirect on our site and are marked as sponsored for search engines. Read the full detail in <Link href={DISCLOSURE_PATH}>how we make money</Link>.
        </p>

        <h2>Your privacy</h2>
        <p>
          You don’t need an account to use DehumidiFinder, and we don’t ask for your name or email. Analytics and affiliate tracking scripts on this site only run once you accept them in the cookie banner. Our <Link href={PRIVACY_PATH}>privacy and cookies page</Link> explains what’s collected and why.
        </p>

        <h2>Get in touch</h2>
        <p>We’d like to hear from you, especially if:</p>
        <ul>
          <li>you’ve spotted a wrong price, spec or model match,</li>
          <li>you’re a maker with a spec sheet we should be using,</li>
          <li>you run a UK store and would like to be listed, or would rather not be.</li>
        </ul>
        <p>For any of these, or anything else, <Contact />.</p>
      </article>
    </>
  );
}
