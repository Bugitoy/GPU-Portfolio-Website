import { PERSON } from '@/components/site';
import Teardown from '@/components/teardown/Teardown';

export default function Home() {
  return (
    <>
      {/* tells search engines who the site is about, and which profiles are the same person */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON).replace(/</g, '\\u003c') }}
      />
      <Teardown />
    </>
  );
}
