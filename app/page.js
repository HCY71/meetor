import HomePage from '@/components/HomePage'
import { author, contentByLanguage, seo } from '@/content'

export const metadata = {
    title: seo.title,
    description: seo.description,
    alternates: { canonical: seo.siteUrl },
}

// Describes the site to search engines and AI crawlers in the schema.org format
const SITE_DATA = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Meetor',
    url: seo.siteUrl,
    description: seo.description,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    inLanguage: Object.keys(contentByLanguage),
    offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
    author: {
        '@type': 'Person',
        name: author.name,
        jobTitle: author.role,
        sameAs: author.links.map(link => link.url),
    },
}

const intros = Object.entries(contentByLanguage).map(([ language, { home, about } ]) => ({
    language,
    header: home.header,
    description: home.description,
    aboutLink: about.whatIsIt.title,
}))

export default function Home() {
    return (
        <>
            <script type='application/ld+json' dangerouslySetInnerHTML={ { __html: JSON.stringify(SITE_DATA) } } />
            <HomePage intros={ intros } />
        </>
    )
}
