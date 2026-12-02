import Link from 'next/link';
import { SearchBox } from './search-box';

// The top bar. Browse menus (type, use, brand) arrive with the pages they
// link to in build step 4; until then it is the logo and, once there is an
// index to search, the search box.
export function SiteNav() {
  return (
    <header className="nav">
      <div className="nav-inner">
        <Link href="/" className="nav-logo" aria-label="DehumidiFinder home">
          <img src="/brand/dehumidifinder-logo.svg" alt="DehumidiFinder" width="154" height="48" />
        </Link>
        <SearchBox />
      </div>
    </header>
  );
}
