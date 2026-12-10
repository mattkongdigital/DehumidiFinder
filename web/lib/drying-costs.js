// lib/drying-costs.js — the clothes drying cost comparison's assumptions and
// sums. Pure, so the client component and the page's "how we work it out"
// table read the same numbers.
//
// Everything works from the water a load holds after the wash: its dry
// weight times the moisture the spin leaves in it. Tumble dryers are priced
// per litre of that water, from typical EU energy label figures (a full load
// of cotton at 60% moisture: about 5 kWh for an 8 kg vented or condenser
// dryer, about 2 kWh for an A++ heat pump one). Drying on radiators costs the
// heat it takes to evaporate the water, made by the home's own heating. A
// dehumidifier costs its wattage times the hours it runs.

// Moisture left in a load after the spin, as a share of its dry weight. The
// washing machine label's spin drying classes put A under 45%, B 45 to 54%,
// C 54 to 63% and D 63 to 72%.
export const SPINS = [
  { rpm: 800, moisture: 0.7 },
  { rpm: 1000, moisture: 0.62 },
  { rpm: 1200, moisture: 0.55 },
  { rpm: 1400, moisture: 0.5 },
  { rpm: 1600, moisture: 0.45 },
];

// Electricity per litre of water a tumble dryer takes out, in kWh.
export const DRYERS = [
  { key: 'vented', label: 'Vented tumble dryer', kwhPerLitre: 1.1, note: 'C rated, hot damp air out through a hose' },
  { key: 'condenser', label: 'Condenser tumble dryer', kwhPerLitre: 1.05, note: 'B rated, water collects in a tank' },
  { key: 'heat-pump', label: 'Heat pump tumble dryer', kwhPerLitre: 0.45, note: 'A++ rated, reuses its own heat' },
];

// The heat it takes to evaporate a litre of water at room temperature
// (latent heat about 2.45 MJ per kg), in kWh.
export const EVAPORATE_KWH = 0.68;

// How the home is heated, for drying on radiators or an airer in a heated
// room: the fuel, and the heat each kWh of it puts into the room.
export const HEATING = [
  { key: 'gas', label: 'Gas boiler', fuel: 'gas', efficiency: 0.85 },
  { key: 'electric', label: 'Electric heaters', fuel: 'electricity', efficiency: 1 },
  { key: 'heat-pump', label: 'Heat pump', fuel: 'electricity', efficiency: 3 },
];

export const DEFAULTS = { kg: 6, rpm: 1200, loads: 4, watts: 200, hours: 6, heating: 'gas' };

export const waterLitres = (kg, rpm) => kg * (SPINS.find((s) => s.rpm === rpm) || SPINS[2]).moisture;

// Each way to dry a load: its pence a load and the energy it uses. Sorted
// cheapest first by the caller.
export function dryingCosts({ kg, rpm, watts, hours, heating, elec, gas }) {
  const water = waterLitres(kg, rpm);
  const heat = HEATING.find((h) => h.key === heating) || HEATING[0];
  const fuelKwh = (water * EVAPORATE_KWH) / heat.efficiency;
  const heatPence = heat.fuel === 'gas' ? gas : elec;
  const dehumKwh = (watts / 1000) * hours;
  return [
    { key: 'dehumidifier', label: 'Dehumidifier and an airer', kwh: dehumKwh, fuel: 'electricity', pence: dehumKwh * elec },
    ...DRYERS.map((d) => ({ key: d.key, label: d.label, kwh: water * d.kwhPerLitre, fuel: 'electricity', pence: water * d.kwhPerLitre * elec })),
    { key: 'radiators', label: `Radiators or an airer in a heated room`, kwh: fuelKwh, fuel: heat.fuel, pence: fuelKwh * heatPence },
  ];
}
