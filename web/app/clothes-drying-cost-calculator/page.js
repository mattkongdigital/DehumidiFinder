import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getModels } from '../../lib/data';
import { getHub } from '../../lib/catalogue';
import { UNIT_RATE, GAS_RATE } from '../../lib/config';
import { DRYING_COST_PATH, CALCULATOR_PATH, SIZE_FINDER_PATH, guidePath } from '../../lib/urls';
import { SPINS, DRYERS, HEATING, EVAPORATE_KWH, DEFAULTS } from '../../lib/drying-costs';
import { dayDate, plural } from '../../lib/format';
import { WebAppSchema } from '../../components/web-app-schema';
import { Breadcrumbs } from '../../components/breadcrumbs';
import { ModelRow } from '../../components/model-row';
import { DryingCostCalculator } from '../../components/drying-cost-calculator';

export const metadata = {
  title: 'Cost to dry clothes: dehumidifier vs tumble dryer vs radiators',
  description: 'Compare what it costs to dry a load of washing with a dehumidifier, a vented, condenser or heat pump tumble dryer, or on the radiators, at the current energy price cap.',
  alternates: { canonical: DRYING_COST_PATH },
};

export default function DryingCostPage() {
  // Published with the catalogue, like the other tools.
  const all = getModels();
  if (!all.length) notFound();
  const models = all
    .filter((m) => m.specs?.powerWatts != null)
    .map((m) => ({
      slug: m.slug,
      display: m.display,
      watts: m.specs.powerWatts,
      laundry: m.specs.features?.laundryMode === true,
      desiccant: m.specs.type === 'desiccant',
    }))
    .sort((a, b) => a.display.localeCompare(b.display));
  const period = `${dayDate(UNIT_RATE.from)} to ${dayDate(UNIT_RATE.to, true)}`;
  // Hubs and guides are linked only when they're published.
  const laundryHub = getHub('drying-clothes');
  const mouldHub = getHub('mould-and-condensation');
  const picks = laundryHub ? laundryHub.models.filter((m) => m.best).slice(0, 4) : [];
  const gasBoiler = HEATING.find((h) => h.key === 'gas');

  return (
    <>
      <WebAppSchema name="Clothes drying cost calculator" description={metadata.description} path={DRYING_COST_PATH} />
      <section className="band">
        <div className="wrap band-inner">
          <Breadcrumbs trim items={[{ name: 'Home', href: '/' }, { name: 'Clothes drying cost calculator' }]} />
          <p className="eyebrow">Tools</p>
          <h1>What does it cost to dry a load of washing?</h1>
          <p className="lead">
            Compare a dehumidifier with a tumble dryer and the radiators, for your own load, machine and energy prices. Prices start at the current price cap.
          </p>
        </div>
      </section>

      <section className="wrap section">
        <DryingCostCalculator models={models} defaultElec={UNIT_RATE.pence} defaultGas={GAS_RATE.pence} />
      </section>

      {picks.length > 0 && (
        <section className="wrap section">
          <h2>Cheapest dehumidifiers with a laundry mode</h2>
          <div className="rows">
            {picks.map((m) => <ModelRow key={m.slug} model={m} />)}
          </div>
          <p style={{ marginTop: 'var(--space-4)' }}>
            <Link href={laundryHub.path}>Compare all {plural(laundryHub.models.length, 'dehumidifier')} for drying clothes →</Link>
          </p>
        </section>
      )}

      <section className="wrap section prose">
        <h2>How we work it out</h2>
        <p>
          Every method has the same job: getting the water the spin leaves behind out of the clothes. A {DEFAULTS.kg} kg load spun at {DEFAULTS.rpm} rpm still holds about {Number((DEFAULTS.kg * SPINS.find((s) => s.rpm === DEFAULTS.rpm).moisture).toFixed(1))} litres. A faster spin leaves less, so every method costs less.
        </p>
        <div className="table-scroll">
          <table className="specs size-table">
            <thead>
              <tr>
                <th scope="col">Method</th>
                <th scope="col">Energy for each litre of water</th>
              </tr>
            </thead>
            <tbody>
              {DRYERS.map((d) => (
                <tr key={d.key}>
                  <th scope="row">{d.label}</th>
                  <td className="tabular">{d.kwhPerLitre} kWh of electricity</td>
                </tr>
              ))}
              {HEATING.map((h) => (
                <tr key={h.key}>
                  <th scope="row">Radiators, {h.label.toLowerCase()}</th>
                  <td className="tabular">{Number((EVAPORATE_KWH / h.efficiency).toFixed(2))} kWh of {h.fuel}</td>
                </tr>
              ))}
              <tr>
                <th scope="row">Dehumidifier</th>
                <td>Its wattage for the hours it runs</td>
              </tr>
            </tbody>
          </table>
        </div>
        <ul>
          <li>Prices start at {UNIT_RATE.pence}p per kWh for electricity and {GAS_RATE.pence}p for gas, the average unit rates under Ofgem’s price cap for {period}, paying by direct debit. Your own tariff may differ, so change them to match your bill.</li>
          <li>Moisture after the spin runs from {Math.round(SPINS[0].moisture * 100)}% of the dry weight at {SPINS[0].rpm} rpm to {Math.round(SPINS[SPINS.length - 1].moisture * 100)}% at {SPINS[SPINS.length - 1].rpm} rpm, in line with the spin drying classes on washing machine energy labels.</li>
          <li>Tumble dryer figures come from typical energy labels for a full load of cottons: about 5 kWh for an 8 kg vented or condenser dryer, and about 2 kWh for an A++ heat pump one. Your dryer’s label gives its own figure, and a half load uses more per kilo.</li>
          <li>On the radiators, the water takes about {EVAPORATE_KWH} kWh of heat a litre to evaporate, and your heating has to make that heat up. We take a gas boiler as {Math.round(gasBoiler.efficiency * 100)}% efficient and a heat pump as giving 3 kWh of heat for each kWh of electricity. That is the least it costs: opening a window to let the damp out loses more heat.</li>
          <li>A dehumidifier’s wattage is its maker’s figure at the highest setting. With no model picked we use {DEFAULTS.watts} W, typical for a compressor model. Its power ends up as heat in the room, so in winter it takes a little off your heating too, which we leave out.</li>
          <li>We don’t count standing charges, which you pay whichever way you dry, or the wear on clothes that tumble drying brings.</li>
        </ul>

        <h2>Drying washing indoors without the damp</h2>
        <p>
          A load dried on the radiators puts all its water into the air, and in a cold home much of it ends up on windows and walls. A dehumidifier collects it in the tank instead.{' '}
          {mouldHub ? <>If you already see condensation or mould, look at <Link href={mouldHub.path}>dehumidifiers for mould and condensation</Link>.</> : null}
        </p>
        <ul>
          <li>Dry the washing in a small room with the door shut and the dehumidifier on its laundry mode, with the airer near its air outlet.</li>
          <li>Space the clothes out so air moves between them.</li>
          <li>A compressor model costs least to run in a heated room. In a cold room or a garage, a desiccant model keeps working.</li>
        </ul>
        <p>
          Not sure what size to get? Try the <Link href={SIZE_FINDER_PATH}>size finder</Link>. To see what a model costs a month, use the <Link href={CALCULATOR_PATH}>running cost calculator</Link>, or read our guide to <Link href={guidePath('dehumidifier-running-costs')}>dehumidifier running costs</Link>.
        </p>
      </section>
    </>
  );
}
