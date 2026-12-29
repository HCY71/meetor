'use client'
import { NotFoundNotice } from '@/components/cells/PageNotice'
import { useLang } from '@/context/LangContext'

export default function NotFound() {
    const { context } = useLang()
    return <NotFoundNotice title={ context.notFound.title } description={ context.notFound.description } />
}
