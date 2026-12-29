import { createContext, useContext, useEffect } from "react"
import { useConfigs } from "./ConfigsContext"
import useSWR from 'swr'
import { swrFetcher } from "@/public/utils/swrFetcher"
import { contentByLanguage } from "@/content"

export const LangContext = createContext('en')

export const LangProvider = ({ children }) => {
    const { configs } = useConfigs()
    const { data, error } = useSWR(`/api/static?lang=${configs.lang}`, swrFetcher)
    // The page carries a copy of the text for when the request fails
    const context = error ? contentByLanguage[ configs.lang ] : data?.content

    // The homepage title and the about page pick their language from this attribute
    // in globals.scss
    useEffect(() => {
        document.documentElement.dataset.language = configs.lang
    }, [ configs.lang ])

    return (
        <LangContext.Provider value={ { context, isLoading: !context } }>
            { children }
        </LangContext.Provider>
    )
}

export const useLang = () => useContext(LangContext)