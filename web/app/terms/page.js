import { TERMS_PATH, PRIVACY_PATH, DISCLOSURE_PATH } from '../../lib/urls';
import { LegalPage, Contact } from '../../components/legal';
import { OPERATOR } from '../../lib/config';

export const metadata = {
  title: 'Terms of use',
  description: 'The terms for using DehumidiFinder, including how far you can rely on the prices and specs we show.',
  alternates: { canonical: TERMS_PATH },
};

export default function Terms() {
  return (
    <LegalPage
      description={metadata.description}
      path={TERMS_PATH}
      title="Terms of use"
      lead="By using DehumidiFinder you agree to these terms. They’re short, and mostly about how far you can rely on what we show."
      updated="2026-12-17"
    >
      <h2>What the site is</h2>
      <p>
        DehumidiFinder compares dehumidifier prices from UK retailers and shows each model’s specs. It is run by {OPERATOR.name}, {OPERATOR.address}, and “we” in these terms means us. We don’t sell anything. When you buy, you buy from the retailer, on its terms, and any question about an order, delivery, a return or a fault is for that retailer.
      </p>

      <h2>Prices and stock</h2>
      <p>
        We check prices and stock once a day, and each product page says when. Retailers can change a price or sell out at any time, so the price on the retailer’s site when you buy is the one that counts. We can’t promise that a price or a deal shown here is still available.
      </p>
      <p>
        Some prices reach us through an affiliate network that doesn’t tell us whether the store has the model in stock. Those are marked “Stock not confirmed”, so check with the store before you count on one. Price history charts and “lowest price since” labels come from our own daily checks, so they only cover the stores we compare and the days we recorded a price.
      </p>

      <h2>Specs and advice</h2>
      <p>
        Specs come from each maker’s own spec sheet or manual, or, where we can’t read that yet, from a retailer’s own listing, which the product page names. We leave a figure blank rather than guess it. Makers make mistakes and change products, so check anything that matters to you with the maker or retailer before you buy. Our guides and calculators are general information, not professional advice: for serious damp or mould, speak to a surveyor or a damp specialist.
      </p>

      <h2>Calculators and the size finder</h2>
      <p>
        Running costs are estimates from the maker’s stated power and an electricity price we take from Ofgem’s energy price cap, and the clothes drying cost calculator adds a gas price from the same cap and typical figures for each drying method. What you pay depends on your tariff, your home and how you use the appliance. The size finder’s suggestions are a rule of thumb, not a survey of your home. All of them are a guide to help you compare, not a promise of what something will cost or do.
      </p>

      <h2>Links to other sites</h2>
      <p>
        We link to retailers and makers, and aren’t responsible for their sites. Some links may earn us a commission: see <a href={DISCLOSURE_PATH}>how we make money</a>. How we handle data is in our <a href={PRIVACY_PATH}>privacy policy</a>.
      </p>

      <h2>Using our content</h2>
      <p>
        You’re welcome to link to any page. Please don’t copy our guides, or our data in bulk, without asking. Brand and product names belong to their owners.
      </p>

      <h2>Our responsibility to you</h2>
      <p>
        We work to keep the site accurate, but we provide it as it is, and to the extent the law allows, we aren’t liable for any loss that comes from relying on it. Nothing in these terms limits any right you have by law.
      </p>

      <h2>Law</h2>
      <p>These terms are governed by the law of England and Wales.</p>

      <h2>Contact</h2>
      <p>For any question about these terms, <Contact />.</p>
    </LegalPage>
  );
}
