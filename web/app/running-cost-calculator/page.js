import { notFound } from 'next/navigation';
import { getModels } from '../../lib/data';
import { UNIT_RATE } from '../../lib/config';
import { CALCULATOR_PATH } from '../../lib/urls';
import { dayDate } from '../../lib/format';
import { WebAppSchema } from '../../components/web-app-schema';
import { Breadcrumbs } from '../../components/breadcrumbs';
import { CostCalculator } from '../../components/cost-calculator';

export const metadata = {
  title: 'Dehumidifier running cost calculator',
  description: 'Work out what a dehumidifier costs to run an hour, a day, a month and a year, from its wattage and the current price cap.',
  alternates: { canonical: CALCULATOR_PATH },
};

export default function Calculator() {
  // Published with the catalogue, like every other page, so the site stays
  // on its holding page until there are prices.
  const all = getModels();
  if (!all.length) notFound();
  const models = all
    .filter((m) => m.specs?.powerWatts != null)
    .map((m) => ({ slug: m.slug, display: m.display, watts: m.specs.powerWatts }))
    .sort((a, b) => a.display.localeCompare(b.display));
  const period = `${dayDate(UNIT_RATE.from)} to ${dayDate(UNIT_RATE.to, true)}`;

  return (
    <>
      <WebAppSchema name={metadata.title} description={metadata.description} path={CALCULATOR_PATH} />
      <section className="band">
        <div className="wrap band-inner">
          <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Running cost calculator' }]} />
          <p className="eyebrow">Tools</p>
          <h1>Dehumidifier running cost calculator</h1>
          <p className="lead">
            What a dehumidifier costs to run is its power in kilowatts, times the hours it runs, times the price of electricity. Pick a model or enter its wattage.
          </p>
        </div>
      </section>

      <section className="wrap section">
        <CostCalculator models={models} defaultPence={UNIT_RATE.pence} />
      </section>

      <section className="wrap section prose">
        <h2>How we work it out</h2>
        <ul>
          <li>The electricity price starts at {UNIT_RATE.pence}p per kWh, the average unit rate under Ofgem’s price cap for {period}, paying by direct debit. Your own tariff may differ, so change it to match your bill.</li>
          <li>A model’s wattage is its published figure at the highest setting. On a lower fan speed, or once its humidistat switches it off, it uses less, so this is the most it should cost.</li>
          <li>Compressor models use the least power in a heated room. Desiccant models draw more, but keep working in the cold, and their heat warms the room a little.</li>
          <li>A month is a year divided by twelve.</li>
        </ul>
      </section>
    </>
  );
}
