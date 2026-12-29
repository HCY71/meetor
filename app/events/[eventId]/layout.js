import { seo } from '@/content'

export const metadata = {
    title: seo.title,
    description: seo.description,
    // An event shows the names of the people in it, so search engines must not list it
    robots: { index: false },
}

export default function EventLayout({ children }) {
    return children
}
