import HomePage from '@/components/HomePage'
import { contentByLanguage } from '@/content'

const intros = Object.entries(contentByLanguage).map(([ language, { home, about } ]) => ({
    language,
    header: home.header,
    description: home.description,
    aboutLink: about.whatIsIt.title,
}))

export default function Home() {
    return <HomePage intros={ intros } />
}
