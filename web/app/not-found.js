import Link from 'next/link';

// With `output: 'export'` this becomes 404.html, which GitHub Pages serves for
// missing paths. The root layout supplies the nav and footer.
export default function NotFound() {
  return (
    <div className="wrap doc">
      <p className="nf-code">404</p>
      <h1>We couldn't find that page</h1>
      <p className="lead">It may have moved, or the link might be slightly off.</p>
      <p><Link href="/">Back to the homepage</Link></p>
    </div>
  );
}
