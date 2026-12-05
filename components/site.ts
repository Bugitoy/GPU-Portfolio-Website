// Where the site lives and who it is about: used for canonical URLs, the sitemap and search engines' structured data.
export const SITE_URL = 'https://lefika-moalosi.vercel.app';

// the person the site is about, as schema.org data (rendered as JSON-LD on the home page)
export const PERSON = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Lefika Moalosi',
  alternateName: 'Lefika Thobo Moalosi',
  url: SITE_URL,
  jobTitle: 'Electrical & Computer Engineering student',
  affiliation: { '@type': 'CollegeOrUniversity', name: 'The Ohio State University' },
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'University of Cincinnati' },
  homeLocation: { '@type': 'Place', name: 'Columbus, Ohio, USA' },
  knowsAbout: ['GPU computing', 'CUDA', 'Chip design', 'Web development', 'Computer graphics', 'Machine learning'],
  sameAs: ['https://www.linkedin.com/in/lefikamoalosi/', 'https://github.com/Bugitoy']
};
