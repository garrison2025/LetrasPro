import React, { Children, isValidElement, ReactElement, ReactNode } from 'react';
import { Helmet } from 'react-helmet-async';
import { ORGANIZATION_ID, WEBSITE_ID, SITE_URL } from '../data/siteIdentity';
import { UTILITY_ENTITIES } from '../data/utilityEntities';

// Reuse the page's own metadata for both prerendered HTML and client navigation.
export function PageMetadata({ children }: { children: ReactNode }) {
  const elements = Children.toArray(children).filter(isValidElement) as ReactElement[];
  const title = elements.find(element => element.type === 'title')?.props.children;
  const description = elements.find(element => element.type === 'meta' && element.props.name === 'description')?.props.content;
  const canonical = elements.find(element => element.type === 'link' && element.props.rel === 'canonical')?.props.href;
  const utility = typeof canonical === 'string' && canonical.startsWith(SITE_URL + '/') ? UTILITY_ENTITIES[canonical.slice(SITE_URL.length)] : undefined;
  return <Helmet>
    {children}
    {canonical && <script type="application/ld+json">{JSON.stringify({
      '@context': 'https://schema.org',
      '@type': canonical.endsWith('/sobre-nosotros') ? 'AboutPage' : canonical.endsWith('/contacto') ? 'ContactPage' : 'WebPage',
      '@id': `${canonical}#webpage`,
      url: canonical,
      name: title,
      description,
      inLanguage: 'es',
      isPartOf: { '@id': WEBSITE_ID },
      publisher: { '@id': ORGANIZATION_ID },
      ...(utility ? { mainEntity: { '@id': canonical + '#application' } } : {}),
    })}</script>}
    {utility && <script type="application/ld+json">{JSON.stringify({
      '@context': 'https://schema.org', '@type': 'WebApplication', '@id': canonical + '#application',
      name: utility.name, url: canonical, description, inLanguage: 'es',
      publisher: { '@id': ORGANIZATION_ID }, mainEntityOfPage: { '@id': canonical + '#webpage' },
      applicationCategory: 'UtilityApplication', operatingSystem: 'Any', browserRequirements: 'JavaScript',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, featureList: utility.features,
    })}</script>}
    <meta property="og:type" content="website" />
    <meta property="og:title" content={title} />
    <meta property="og:description" content={description} />
    <meta property="og:url" content={canonical} />
    <meta property="og:image" content="https://conversordeletrasbonitas.org/og-image.png" />
    <meta property="og:locale" content="es_ES" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content={title} />
    <meta name="twitter:description" content={description} />
    <meta name="twitter:image" content="https://conversordeletrasbonitas.org/og-image.png" />
  </Helmet>;
}
