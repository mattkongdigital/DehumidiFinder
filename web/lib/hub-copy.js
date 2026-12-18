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
  industrial: {
    tagline: 'Building dryers and site units',
    intro:
      'Drying out a new build, a flood or a damp workshop takes more than a home dehumidifier. These are the units builders, restorers and hire shops use: bigger, tougher and made to run for days, most with a pump or a hose so there’s no tank to empty.',
    rule: 'Every model here is from a shop’s commercial or industrial range, or takes out 45 litres a day or more, by its published specs.',
    tips: [
      'On a UK building site, check for a 110 V version. Many sites only allow 110 V tools.',
      'Litres a day is quoted at a test temperature and humidity, and trade units are often rated hotter and wetter than home ones. Compare models at the same conditions where you can.',
      'LGR (low grain refrigerant) units keep drying when the air is already fairly dry, which is what you need to finish drying a flooded room.',
      'A condensate pump sends the water up and out through a hose, so it can run unattended. Without one, it needs a drain lower than the unit.',
      'For a job of a week or two, hiring may cost less than buying.',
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

  // Size hubs. Which homes each size suits follows the "What size" guide and
  // SIZE_TABLE in lib/size-finder.js (figures at 30°C and 80% RH for a
  // compressor model); change them together.
  'under-10l': {
    tagline: 'Most desiccants, and small compressor models',
    intro:
      'Most desiccant dehumidifiers are rated under 10 litres a day, because they’re tested at 20°C and 60% humidity, where every dehumidifier takes out less. A 7 litre desiccant can do the job of a 12 litre compressor model. The compressor models here are small ones, for a single room.',
    rule: 'Every model here is rated at under 10 litres a day at its highest published rating. Mini dehumidifiers have their own list.',
    tips: [
      'Check the type before you compare figures. A desiccant’s figure isn’t comparable with a compressor’s.',
      'A desiccant suits a cold room, garage or caravan, and uses more power for the water it takes out.',
      'A small compressor model suits a bedroom or small room in a heated home.',
    ],
  },
  '10l': {
    tagline: 'For a room, or a flat with a little damp',
    intro:
      'A 10 litre dehumidifier suits a single room, or a flat or small home with a little condensation.',
    rule: 'Every model here is rated at 10 or 11 litres a day at its highest published rating.',
    tips: [
      'Check the test conditions. Most compressor models quote 30°C and 80% humidity, and some add a lower figure at 27°C and 60%.',
      'For a damp room or drying washing, a 12 litre model gets the air dry sooner.',
      'A desiccant model rated at 10 litres does about the work of a much bigger compressor model.',
    ],
  },
  '12l': {
    tagline: 'For a 1 or 2 bedroom home, or a damp room',
    intro:
      'A 12 litre dehumidifier is the most common size in UK homes. It suits a flat or a one or two bedroom home with condensation, or a single damp room.',
    rule: 'Every model here is rated at 12 to 14 litres a day at its highest published rating.',
    tips: [
      'Compare models at the same test conditions where you can.',
      'A humidistat lets it switch off once the room is dry enough, which keeps the running cost down.',
      'For drying washing most days, a laundry mode and a size up both help.',
    ],
  },
  '15l-to-18l': {
    tagline: 'For a 3 or 4 bedroom home, or daily washing',
    intro:
      'A 15 to 18 litre dehumidifier suits a three or four bedroom home, a large room, or drying washing indoors most days.',
    rule: 'Every model here is rated at 15 to 18 litres a day at its highest published rating.',
    tips: [
      'Bigger models are heavier, so look for wheels if you’ll move it between rooms.',
      'A continuous drain hose saves emptying the tank when it runs all day.',
      'Some makers give a size with no test conditions. We say so on each product page.',
    ],
  },
  '20l': {
    tagline: 'For a large or very damp home',
    intro:
      'A 20 litre dehumidifier suits a large home, a very damp one, or a cellar. It dries the air faster than a smaller model, then switches off or slows down once the room is dry.',
    rule: 'Every model here is rated at 19 to 24 litres a day at its highest published rating.',
    tips: [
      'Check the power figure. A bigger compressor usually draws more, though it runs for less time.',
      'Check the noise figure if it will run in a living room or bedroom.',
      'A continuous drain hose is worth having at this size.',
    ],
  },
  '25l-plus': {
    tagline: 'For large homes, cellars and serious damp',
    intro:
      'Dehumidifiers rated at 25 litres a day or more are for large homes, cellars, flood drying and serious damp.',
    rule: 'Every model here is rated at 25 litres a day or more at its highest published rating.',
    tips: [
      'Most homes don’t need this much capacity. Our size finder suggests a figure for yours.',
      'Check the weight and the size of the unit before you buy.',
      'In a very damp space, a continuous drain hose saves emptying the tank several times a day.',
    ],
  },
};
