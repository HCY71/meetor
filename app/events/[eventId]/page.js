'use client'
import { useState, useEffect } from "react"
import { Text } from "@chakra-ui/react"
import Header from "@/components/atoms/Header"
import SecondForm from "@/components/SecondForm"
import { CopyLink, Share } from "@/components/atoms/ShareButtons"
import useSupabase from "@/hooks/useSupabase"
import { useParams } from "next/navigation"
import { getTimeDistance } from "@/public/utils/timeFormat"
import useDate from "@/hooks/useDate"
import useLocalStorage from "@/hooks/useLocalStorage"
import { useLang } from "@/context/LangContext"
import { useConfigs } from "@/context/ConfigsContext"
import { LoadErrorNotice, NotFoundNotice } from "@/components/cells/PageNotice"
import { EventPageSkeleton } from "@/components/cells/PageSkeleton"
import EventPageFrame, { eventTitleSize } from "@/components/cells/EventPageFrame"
import { EventProvider } from "@/context/EventContext"

// Only what the list of recent events shows, because whole events would fill up the
// browser's storage and break this page
const getRecentEvent = ({ id, name, created_at }) => ({ id, name, created_at })

const Page = () => {
    const [ event, setEvent ] = useState(null)
    const { eventId } = useParams()
    const { currentDate } = useDate()

    const [ notFound, setNotFound ] = useState(false)

    const { context } = useLang()
    const { configs } = useConfigs()
    const [ recent, setRecent ] = useLocalStorage('meetor_recent', [])

    const { GET_BY_ID, isLoading, data, error } = useSupabase()
    useEffect(() => {
        GET_BY_ID('events', eventId)
    }, [ GET_BY_ID, eventId ])

    useEffect(() => {
        if (!isLoading && data && data[ 0 ]) {
            setEvent(data[ 0 ])

            // Add to recently visited
            const recentArray = typeof (recent) === 'object' ? recent : JSON.parse(recent)
            if (recentArray.some(r => r.id === data[ 0 ].id)) return
            setRecent([ ...recentArray, data[ 0 ] ].map(getRecentEvent))
        } else {
            if (!isLoading && !error) setNotFound(true)
        }
    }, [ isLoading, data, error ])

    // The error stays set during a retry, so the notice does not swap to the
    // skeleton and back when the retry fails too
    if (error) return <LoadErrorNotice onRetry={ () => GET_BY_ID('events', eventId) } isRetrying={ isLoading } />

    // handle event not found
    if (notFound) return <NotFoundNotice title={ context.eventNotFound.title } description={ context.eventNotFound.description } />
    else if (!event) return <EventPageSkeleton />
    return (
        <EventProvider event={ event }>
            <EventPageFrame
                title={
                    <Header fontSize={ eventTitleSize } lineHeight='1.2' textAlign='start' overflowWrap='anywhere'>
                        { event.name }
                    </Header>
                }
                metadata={
                    <Text color='ink.muted' fontSize='sm'>
                        { context.event.createdAt + getTimeDistance(event, currentDate, configs.lang) + context.event.ago }
                    </Text>
                }
                actions={
                    <>
                        <CopyLink />
                        <Share eventName={ event.name } />
                    </>
                }
            >
                <SecondForm />
            </EventPageFrame>
        </EventProvider>
    )
}

export default Page
