'use client'
import { NotFoundNotice } from '@/components/cells/PageNotice'
import { useLang } from '@/context/LangContext'

const NotFoundPage = () => {
    const { context } = useLang()
    return <NotFoundNotice title={ context.notFound.title } description={ context.notFound.description } />
}

export default NotFoundPage
