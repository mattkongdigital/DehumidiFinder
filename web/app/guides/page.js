import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getGuides } from '../../lib/guides';
import { GUIDES_PATH } from '../../lib/urls';
import { CollectionSchema } from '../../components/collection-schema';
import { Breadcrumbs } from '../../components/breadcrumbs';

export const metadata = {
  title: 'Dehumidifier buying guides',
  description: 'Which type of dehumidifier you need, what size, and what it costs to run, in plain English with each model’s published figures.',
  alternates: { canonical: GUIDES_PATH },
};

export default function Guides() {
  const guides = getGuides();
  if (!guides.length) notFound();
  return (
    <>
      <CollectionSchema name={metadata.title} description={metadata.description} path={GUIDES_PATH} />
      <section className="band">
        <div className="wrap band-inner">
          <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Guides' }]} />
          <h1>Buying guides</h1>
          <p className="lead">Plain answers to the questions that decide which dehumidifier to buy, using each model’s published figures.</p>
        </div>
      </section>
      <section className="wrap section">
        <div className="tiles">
          {guides.map((g) => (
            <Link key={g.slug} href={g.path} className="tile tile-line">
              <strong>{g.title}</strong>
              <span>{g.description}</span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
