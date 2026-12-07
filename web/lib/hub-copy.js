// lib/hub-copy.js — the words on each hub page: an intro, the rule a model
// meets to be listed (said plainly, so the list can be checked), and what to
// look for. General buying advice only: nothing here claims a figure that the
// specs don't hold. House style: no em or en dashes in copy.

export const HUB_COPY = {
  'drying-clothes': {
    tagline: 'With a laundry mode',
    intro:
      'A dehumidifier with a laundry mode takes the moisture out of the room while washing dries on an airer, so it ends up in the tank instead of on your windows and walls.',
    rule: 'Every model here has a laundry mode, as its maker or a retailer’s listing gives it.',
    tips: [
      'Choose a size for the room. Capacity is quoted in litres a day, and a bigger unit dries the air faster.',
      'Shut the door and put the airer near the air outlet.',
      'Compressor models work best in a heated room. Desiccant models keep going in a cold one.',
      'A continuous drain hose stops the unit switching off when the tank fills.',
    ],
  },
  'mould-and-condensation': {
    tagline: 'Hold a set humidity, or take out 10 L a day or more',
    intro:
      'Condensation on windows and mould on walls come from too much moisture in the air. A dehumidifier keeps the humidity down so they don’t come back.',
    rule: 'Every model here either holds a humidity level you set or takes out 10 litres a day or more, by its published specs.',
    tips: [
      'Aim for a humidity between 40 and 60%. A model with a humidistat stops when it gets there and starts again when it rises.',
      'Clean off mould that’s already there. A dehumidifier stops it coming back but doesn’t remove it.',
      'In a cold room, a desiccant model keeps working where a compressor slows down.',
      'A continuous drain hose saves emptying the tank every day.',
    ],
  },
  bedroom: {
    tagline: '40 dB or quieter',
    intro: 'In a bedroom, noise matters as much as capacity.',
    rule: 'Every model here is rated at 40 dB or quieter at its quietest setting, by its published specs.',
    tips: [
      'Makers quote noise at the lowest fan speed. Higher speeds and laundry modes are louder.',
      'Desiccant models have no compressor, so there’s no compressor hum. They do warm the room a little.',
      'Run it on a higher setting before bed, then turn it down for the night.',
    ],
  },
  'caravan-boat': {
    tagline: 'Desiccant and mini models for cold, small spaces',
    intro:
      'Caravans, boats and other unheated spaces get cold, and compressor dehumidifiers slow down in the cold. Desiccant models keep working at low temperatures, and mini models fit small spaces.',
    rule: 'Every model here is a desiccant or a mini, by its published specs.',
    tips: [
      'Check the weight if you’ll carry it on and off.',
      'Check the power draw against your hook-up. Desiccant models use more power than compressor models of a similar size.',
      'A continuous drain hose lets it run unattended.',
    ],
  },
  compressor: {
    tagline: 'For heated rooms, and cheapest to run',
    intro:
      'Compressor dehumidifiers cool the air to condense the moisture out of it, like a fridge. They use less power than desiccant models for the water they take out, and work best in heated rooms.',
    rule: 'Every model here is a compressor model, by its published specs.',
    tips: [
      'They slow down in cold rooms. For a garage, caravan or unheated room, look at desiccant models.',
      'Capacity is quoted at a test temperature and humidity. Compare models at the same conditions where you can.',
      'A humidistat lets it switch itself off once the room is dry enough.',
    ],
  },
  desiccant: {
    tagline: 'Keep working in the cold',
    intro:
      'Desiccant dehumidifiers pull air through an absorbent wheel and dry the wheel with a small heater. They keep working in the cold and are usually lighter than compressor models, but use more power.',
    rule: 'Every model here is a desiccant model, by its published specs.',
    tips: [
      'They suit garages, caravans, boats and unheated rooms.',
      'They warm the air a little as they run, which helps in a cold room.',
      'Check the power figure: the running cost is higher than a compressor model of a similar size.',
    ],
  },
  mini: {
    tagline: 'For cupboards and small spaces',
    intro: 'Mini dehumidifiers are small, simple units for cupboards, wardrobes and small spaces. They aren’t big enough for a whole room.',
    rule: 'Every model here is a mini, by its published specs.',
    tips: ['Check the capacity: most take out well under a litre a day.'],
  },
  'whole-house': {
    tagline: 'For damp across a whole home',
    intro: 'Whole-house dehumidifiers are high-capacity or ducted units for damp across a whole home.',
    rule: 'Every model here is a whole-house unit, by its published specs.',
    tips: ['Most need fitting, so check what installation involves before you buy.'],
  },
};
