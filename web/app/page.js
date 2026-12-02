// Holding page until the catalogue is built (build step 4 replaces it with
// best prices, top picks and guide links).
export const metadata = {
  // Absolute, so the layout's "| DehumidiFinder" template is not appended.
  title: { absolute: 'DehumidiFinder | Compare UK dehumidifier prices' },
  alternates: { canonical: '/' },
};

export default function Home() {
  return (
    <section className="holding">
      <div className="holding-inner">
        <img
          className="holding-logo"
          src="/brand/dehumidifinder-logo-white.svg"
          alt="DehumidiFinder"
          width="468"
          height="146"
        />
        <h1 className="holding-title">Find the right dehumidifier.</h1>
        <p className="holding-lede">
          We're building an independent price comparison for dehumidifiers, with prices from UK
          retailers and plain English on the specs that matter for your home.
        </p>
        <p className="holding-status">Coming soon</p>
      </div>
      <div className="grille" aria-hidden="true"><span /><span /><span /></div>
    </section>
  );
}
