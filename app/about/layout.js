import { seo } from '@/content'

export const metadata = {
    title: seo.aboutTitle,
    description: seo.aboutDescription,
    alternates: { canonical: `${seo.siteUrl}/about` },
}

export default function AboutLayout({ children }) {
    return children
}
