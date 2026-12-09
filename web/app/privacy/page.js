import { ANALYTICS_ON, AMAZON_TAG, SKIMLINKS_ID, IMPACT_UTT_ID } from '../../lib/config';
import { PRIVACY_PATH, DISCLOSURE_PATH } from '../../lib/urls';
import { LegalPage, Contact } from '../../components/legal';
import { CookieSettingsLink } from '../../components/cookie-consent';

export const metadata = {
  title: 'Privacy and cookies',
  description: 'What DehumidiFinder collects, the cookies it sets only with your consent, and your rights.',
  alternates: { canonical: PRIVACY_PATH },
};

export default function Privacy() {
  return (
    <LegalPage
      title="Privacy and cookies"
      lead="We collect as little as we can. There are no accounts or forms, and we set no cookies unless you agree to them."
      updated="2026-12-09"
    >
      <h2>Who we are</h2>
      <p>
        DehumidiFinder (dehumidifinder.co.uk) is an independent price comparison site for dehumidifiers in the UK. We are responsible for the personal data described here. For any question about it, or to use your rights, <Contact />.
      </p>

      <h2>What you tell us</h2>
      <p>
        Nothing. The site has no accounts, sign-ups or forms. The search box, filters and running cost calculator work entirely in your browser, and what you type in them is never sent to us.
      </p>

      {ANALYTICS_ON && (
        <>
          <h2>Analytics cookies, only if you agree</h2>
          <p>
            We use Google Analytics 4, loaded through Google Tag Manager, to see which pages are read and how people find the site, so we can make it better. When you first visit, we ask whether you agree. Until you choose, and if you reject, no analytics cookies are set.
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
        The site is hosted by GitHub Pages. Like any web host, GitHub receives your IP address when your browser asks for a page, and uses it to deliver the site and keep it secure, under GitHub’s own privacy statement.
      </p>

      <h2>Product images</h2>
      <p>
        Product photos load from the retailers’ own servers, for example Shopify’s, so your browser asks them for the image directly and they receive your IP address, as with any image on the web. We tell your browser not to pass on which of our pages you were reading.
      </p>

      <h2>When you go to a retailer</h2>
      <p>
        Once you follow a link to a retailer, its own privacy policy applies. If the link is an affiliate link (see <a href={DISCLOSURE_PATH}>how we make money</a>), the retailer, or the affiliate network it uses, may set a cookie on its own site to record that you came from us.
      </p>
      {SKIMLINKS_ID && (
        <p>
          We use Skimlinks, an affiliate service, to turn some links to retailers into affiliate links. It loads only if you accept cookies in our banner, the same choice as analytics. It then loads from Skimlinks’ servers, which receive your IP address and the page you are on, and records when you follow a link to a shop so that a purchase can be credited to us. Skimlinks, and the retailers and networks it works with, may set cookies to do this, under{' '}
          <a href="https://skimlinks.com/privacy-policy/" rel="noopener" target="_blank">Skimlinks’ privacy policy</a>. Skimlinks tells us which links earned a commission, but never who bought anything. If you change your mind, use the cookie settings link at the bottom of every page, and Skimlinks stops loading from the next page you open.
        </p>
      )}
      {IMPACT_UTT_ID && (
        <p>
          We use impact.com, a partnership network that some retailers use to run their affiliate programmes. Its tracking tag also loads only if you accept cookies. It then loads from impact.com’s servers, which receive your IP address and the page you are on, record that the page was viewed, and turn links to retailers that work with impact.com into affiliate links, so that a purchase can be credited to us. impact.com and those retailers may set cookies to do this, under{' '}
          <a href="https://impact.com/privacy-policy/" rel="noopener" target="_blank">impact.com’s privacy policy</a>. The cookie settings link at the bottom of every page lets you change your mind.
        </p>
      )}
      {AMAZON_TAG && (
        <p>
          We are a participant in the Amazon Associates programme. When you follow one of our links to Amazon, third parties, including Amazon, may place and read cookies on your browser, or use web beacons or similar technologies, to collect information such as your IP address and the pages you visit, so that a purchase can be credited to us. This happens on Amazon’s site, under{' '}
          <a href="https://www.amazon.co.uk/gp/help/customer/display.html?nodeId=GX7NJQ4ZB8MHFRNJ" rel="noopener" target="_blank">Amazon’s privacy notice</a>. Amazon tells us which products were bought through our links, but never who bought them.
        </p>
      )}

      <h2>Your rights</h2>
      <p>
        Under UK data protection law you can ask for a copy of personal data we hold about you, and ask us to correct or delete it, or to stop using it. You can withdraw your consent to analytics at any time. To use any of these rights, <Contact />. If you’re unhappy with how we handle your data, you can complain to the Information Commissioner’s Office at <a href="https://ico.org.uk" rel="noopener" target="_blank">ico.org.uk</a>.
      </p>

      <h2>Changes</h2>
      <p>If we change what we collect, we’ll update this page and the date at the top.</p>
    </LegalPage>
  );
}
