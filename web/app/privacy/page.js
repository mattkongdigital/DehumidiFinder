import { ANALYTICS_ON, AMAZON_TAG, EBAY_CAMPAIGN, SKIMLINKS_ID, OPERATOR } from '../../lib/config';
import { PRIVACY_PATH, DISCLOSURE_PATH } from '../../lib/urls';
import { LegalPage, Contact } from '../../components/legal';
import { usesSovrn, usesAwin, sovrnLinkedShops } from '../../lib/catalogue';
import { CookieSettingsLink } from '../../components/cookie-consent';

export const metadata = {
  title: 'Privacy and cookies',
  description: 'What DehumidiFinder collects, the cookies it sets only with your consent, and your rights.',
  alternates: { canonical: PRIVACY_PATH },
};

export default function Privacy() {
  const sovrn = usesSovrn() || sovrnLinkedShops().length > 0;
  const awin = usesAwin();
  return (
    <LegalPage
      description={metadata.description}
      path={PRIVACY_PATH}
      title="Privacy and cookies"
      lead="We collect as little as we can. There are no accounts or forms, and we set no cookies unless you agree to them."
      updated="2026-12-31"
    >
      <h2>Who we are</h2>
      <p>
        DehumidiFinder (dehumidifinder.co.uk) is an independent price comparison site for dehumidifiers in the UK, run by {OPERATOR.name}, {OPERATOR.address}. We are responsible for the personal data described here. For any question about it, or to use your rights, <Contact />.
      </p>

      <h2>What you tell us</h2>
      <p>
        Nothing. The site has no accounts, sign-ups, newsletters or forms, and we never ask for your name, email address or anything else that identifies you. The search box, filters, calculators and size finder work entirely in your browser.
      </p>
      <p>
        Some of them keep your choices in the page’s address so that a result can be shared or bookmarked, for example the size finder’s answers or the model a calculator is filled in for. Like any address, it goes to our host when the page loads and, if you accept analytics, to Google Analytics as the page you viewed. None of these choices identifies you.
      </p>

      {ANALYTICS_ON && (
        <>
          <h2>Analytics cookies, only if you agree</h2>
          <p>
            We use Google Analytics 4, together with Google Tag Manager, to see which pages are read and how people find the site, so we can make it better. When you first visit, we ask whether you agree. Until you choose, and if you reject, no analytics cookies are set.
          </p>
          <p>If you accept, Google Analytics sets two cookies:</p>
          <ul>
            <li><code>_ga</code>, which tells one visit from another, kept for up to two years.</li>
            <li><code>_ga_</code> followed by an ID, which keeps track of the current session, kept for up to two years.</li>
          </ul>
          <p>
            With them, Google Analytics records the pages you view, roughly where you are (to town or region), the kind of device and browser you use, and the site that sent you. It doesn’t tell us who you are. Google provides this service to us as a processor and may process the data outside the UK under its own safeguards. Analytics data is kept for no longer than 14 months.
          </p>
          <p>
            Google’s tags load on every page, with consent mode set so that nothing is stored on your device unless you accept. If you reject, they may still send Google basic signals that set no cookies, such as that a page was viewed, which Google uses to estimate visits in aggregate.
          </p>
          <p>
            Our legal basis for analytics is your consent, and you can change your mind at any time with the cookie settings link at the bottom of every page{' '}
            (<CookieSettingsLink />). We remember your choice in your browser’s local storage, not in a cookie, and it is never sent to us.
          </p>
        </>
      )}

      <h2>Hosting</h2>
      <p>
        The site is hosted by GitHub Pages. Like any web host, GitHub receives your IP address when your browser asks for a page, and uses it to deliver the site and keep it secure, under GitHub’s own privacy statement. We rely on our legitimate interest in running a secure website for this. We don’t see or keep these records ourselves. Our fonts are served from our own site, not from a font service.
      </p>

      <h2>Product images</h2>
      <p>
        Product photos load from the retailers’ own servers, for example Shopify’s, so your browser asks them for the image directly and they receive your IP address, as with any image on the web. We tell your browser not to pass on which of our pages you were reading.
      </p>

      <h2>When you go to a retailer</h2>
      <p>
        Once you follow a link to a retailer, its own privacy policy applies. If the link is an affiliate link (see <a href={DISCLOSURE_PATH}>how we make money</a>), the retailer, or the affiliate network it uses, may set a cookie on its own site to record that you came from us.
      </p>
      {sovrn && (
        <p>
          Links to some stores go through Sovrn, an affiliate network, on their way to the store (they pass through redirect.viglink.com, Sovrn’s address for them). Following one sends Sovrn your IP address and the page you came from, so that a purchase can be credited to us, and Sovrn may set cookies to do this, under{' '}
          <a href="https://www.sovrn.com/legal/privacy-policy/" rel="noopener" target="_blank">Sovrn’s privacy policy</a>. This only happens when you choose to follow a link to one of those stores. Sovrn tells us which links earned a commission, but never who bought anything.
        </p>
      )}
      {awin && (
        <p>
          Links to some stores go through Awin, an affiliate network, on their way to the store (they pass through awin1.com). Following one sends Awin your IP address and the page you came from, so that a purchase can be credited to us, and Awin may set cookies to do this, under{' '}
          <a href="https://www.awin.com/gb/privacy" rel="noopener" target="_blank">Awin’s privacy policy</a>. This only happens when you choose to follow a link to one of those stores. Awin tells us which links earned a commission, but never who bought anything.
        </p>
      )}
      {SKIMLINKS_ID && (
        <p>
          We use Skimlinks, an affiliate service, to turn some links to retailers into affiliate links. It loads only if you accept cookies in our banner, the same choice as analytics. It then loads from Skimlinks’ servers, which receive your IP address and the page you are on, and records when you follow a link to a shop so that a purchase can be credited to us. Skimlinks, and the retailers and networks it works with, may set cookies to do this, under{' '}
          <a href="https://skimlinks.com/privacy-policy/" rel="noopener" target="_blank">Skimlinks’ privacy policy</a>. Skimlinks tells us which links earned a commission, but never who bought anything. If you change your mind, use the cookie settings link at the bottom of every page, and Skimlinks stops loading from the next page you open.
        </p>
      )}
      {AMAZON_TAG && (
        <p>
          We are a participant in the Amazon Associates programme. When you follow one of our links to Amazon, third parties, including Amazon, may place and read cookies on your browser, or use web beacons or similar technologies, to collect information such as your IP address and the pages you visit, so that a purchase can be credited to us. This happens on Amazon’s site, under{' '}
          <a href="https://www.amazon.co.uk/gp/help/customer/display.html?nodeId=GX7NJQ4ZB8MHFRNJ" rel="noopener" target="_blank">Amazon’s privacy notice</a>. Amazon tells us which products were bought through our links, but never who bought them.
        </p>
      )}
      {EBAY_CAMPAIGN && (
        <p>
          We are a member of the eBay Partner Network, eBay’s affiliate programme. Our links to eBay carry an ID that tells eBay you came from us and which model you were looking at. When you follow one, eBay receives your IP address and may set cookies on its own site, so that a purchase can be credited to us, under{' '}
          <a href="https://www.ebay.co.uk/help/policies/member-behaviour-policies/user-privacy-notice-privacy-policy?id=4260" rel="noopener" target="_blank">eBay’s privacy notice</a>. We load nothing from eBay on our own pages. eBay tells us which links earned a commission, but never who bought anything.
        </p>
      )}

      <h2>Your rights</h2>
      <p>
        Under UK data protection law you can ask for a copy of personal data we hold about you, and ask us to correct or delete it, or to stop using it. You can withdraw your consent to analytics at any time. To use any of these rights, <Contact />. If you’re unhappy with how we handle your data, please tell us first, at the same address, and we’ll acknowledge your complaint within 30 days and tell you what we’ve done about it. You can also complain to the Information Commissioner’s Office at <a href="https://ico.org.uk" rel="noopener" target="_blank">ico.org.uk</a>.
      </p>

      <h2>Changes</h2>
      <p>If we change what we collect, or add a new service that does, we’ll update this page and the date at the top.</p>
    </LegalPage>
  );
}
