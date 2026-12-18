import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getModels } from '../../lib/data';
import { getHubs, leanModel, isIndustrial } from '../../lib/catalogue';
import { SIZE_FINDER_PATH, CALCULATOR_PATH, guidePath } from '../../lib/urls';
import { HUB_COPY } from '../../lib/hub-copy';
import { SIZE_TABLE, TIER_NAMES, DESICCANT_FACTOR, rangeText } from '../../lib/size-finder';
import { WebAppSchema } from '../../components/web-app-schema';
import { Breadcrumbs } from '../../components/breadcrumbs';
import { SizeFinder } from '../../components/size-finder';

export const metadata = {
  title: 'What size dehumidifier do I need? Size finder',
  description: 'Tell us the size of your room or home and how damp it is, and get the litres a day you need, with the dehumidifiers that fit and their best UK prices.',
  alternates: { canonical: SIZE_FINDER_PATH },
};

const SIZE_GUIDE = guidePath('what-size-dehumidifier');

export default function SizeFinderPage() {
  // Published with the catalogue, like the running cost calculator.
  const all = getModels();
  if (!all.length) notFound();
  // Home models only: the size table is for rooms and homes, not sites.
  const models = all.filter((m) => !isIndustrial(m)).map(leanModel);
  // Only published hubs, so the tool never links to a page that isn't there.
  const published = getHubs();
  const hubs = Object.fromEntries(published.map((h) => [h.slug, { slug: h.slug, path: h.path, label: h.label }]));
  const sizes = published.filter((h) => h.kind === 'size');

  return (
    <>
      <WebAppSchema name="Dehumidifier size finder" description={metadata.description} path={SIZE_FINDER_PATH} />
      <section className="band">
        <div className="wrap band-inner">
          <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Size finder' }]} />
          <p className="eyebrow">Tools</p>
          <h1>What size dehumidifier do I need?</h1>
          <p className="lead">
            A dehumidifier’s size is how many litres of water it can take out of the air in a day. Tell us about the space and how damp it is, and we’ll suggest a size and the models that fit it.
          </p>
        </div>
      </section>

      <section className="wrap section">
        <SizeFinder models={models} hubs={hubs} />
      </section>

      {sizes.length > 0 && (
        <section className="wrap section">
          <h2>Or browse by size</h2>
          <div className="tiles">
            {sizes.map((h) => (
              <Link key={h.slug} href={h.path} className="tile">
                <strong>{h.short}</strong>
                <span>{HUB_COPY[h.slug].tagline}. {h.models.length} models.</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="wrap section prose">
        <h2>How we work it out</h2>
        <p>
          These are rules of thumb for a compressor model in a heated home, in litres a day at 30°C and 80% humidity, the test most compressor models quote. Drying washing indoors moves the answer up one column.
        </p>
        <div className="table-scroll">
          <table className="specs size-table">
            <thead>
              <tr>
                <th scope="col">Space</th>
                <th scope="col">A little damp</th>
                <th scope="col">Damp</th>
                <th scope="col">Very damp</th>
              </tr>
            </thead>
            <tbody>
              {SIZE_TABLE.map((row, i) => (
                <tr key={i}>
                  <th scope="row">{TIER_NAMES[i]}</th>
                  {['low', 'mid', 'high'].map((d) => (
                    <td key={d} className="tabular">{rangeText(row[d]).replace(' litres a day', ' L')}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul>
          <li>In a cold or unheated space we suggest a desiccant model instead. Desiccants are rated at 20°C and 60% humidity, where every dehumidifier takes out less, so we look for one rated at about {Math.round(DESICCANT_FACTOR * 100)}% of the compressor figure.</li>
          <li>We list models rated in the range, and those up to a size above it. A bigger model gets the air dry sooner, then switches off or slows down, so it costs little more to run.</li>
          <li>Makers test in different conditions, and a few give no conditions at all. Each product page shows every rating with the conditions its maker gives.</li>
          <li>A model whose type or capacity we haven’t checked yet is left out, and we say how many.</li>
        </ul>
        <p>
          For more on what the figures mean, read <Link href={SIZE_GUIDE}>What size dehumidifier do I need?</Link> Once you’ve found a model, the <Link href={CALCULATOR_PATH}>running cost calculator</Link> works out what it costs to run.
        </p>
      </section>
    </>
  );
}
