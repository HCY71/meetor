import { createContext, useContext, useEffect } from "react"
import { useConfigs } from "./ConfigsContext"
import useSWR from 'swr'
import { swrFetcher } from "@/public/utils/swrFetcher"

export const LangContext = createContext('en')

export const LangProvider = ({ children }) => {
    const { configs } = useConfigs()
    const { data, isLoading } = useSWR(`/api/static?lang=${configs.lang}`, swrFetcher)

    // The homepage title and the about page pick their language from this attribute
    // in globals.scss
    useEffect(() => {
        document.documentElement.dataset.language = configs.lang
    }, [ configs.lang ])

    return (
        <LangContext.Provider value={ { context: data?.content, isLoading } }>
            { children }
        </LangContext.Provider>
    )
}

export const useLang = () => useContext(LangContext)