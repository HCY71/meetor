'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { VStack, Text } from '@chakra-ui/react'
import Form from '@/components/Form'
import Header from '@/components/atoms/Header'
import Subtitle from '@/components/atoms/Subtitle'
import RecentVisited from '@/components/cells/RecentVisited'
import { EventCountSkeleton, HomeFormSkeleton } from '@/components/cells/PageSkeleton'
import { useLang } from '@/context/LangContext'

import useLocalStorage from '@/hooks/useLocalStorage'
import useSupabase from '@/hooks/useSupabase'

import { numberWithCommas } from '@/public/utils/numberFormatter'

const HomePage = ({ intros }) => {
  const { context, isLoading: isTextLoading } = useLang()
  const [ name, setName ] = useLocalStorage('meetor_name', '')

  const [ showCounter, setShowCounter ] = useState(false)
  const { data, isLoading, error, GET_EVENT_TOTAL } = useSupabase()

  useEffect(() => {
    if (name) setName()
  }, [ name ])

  useEffect(() => {
    const abortController = new AbortController()

    const fetchEventTotal = async () => {
      await GET_EVENT_TOTAL(abortController.signal)
    }
    fetchEventTotal()

    return () => {
      abortController.abort()
    }
  }, [ GET_EVENT_TOTAL ])

  useEffect(() => {
    if (!isLoading && typeof data === 'number') setShowCounter(true)
  }, [ isLoading, data ])

  return (
    <>
      <VStack gap={ { base: 3, md: 5 } }>
        { /* The title comes with the page instead of after it, in every language, so
             that AI crawlers can read it. globals.scss shows the visitor's language. */ }
        { intros.map(({ language, header, description, aboutLink }) => (
          <VStack
            key={ language }
            className={ `text-${language}` }
            lang={ language }
            gap='0'
            maxW={ { base: '100%', lg: '900px' } }
          >
            <Header fontSize={ { base: '2.75rem', md: '4rem' } }>
              { header }
            </Header>
            <Text
              fontSize={ { base: '14px', md: '16px' } }
              mt={ { base: '8px', md: '20px' } }
              w='100%'
              maxW='52ch'
              color='ink.muted'
              textAlign='center'
              textWrap='balance'
            >
              { description }
            </Text>
            { /* The menu that holds this link needs JavaScript */ }
            <noscript><Link href='/about'>{ aboutLink }</Link></noscript>
          </VStack>
        )) }
        { (showCounter && !isTextLoading) ?
          <Subtitle>
            { numberWithCommas(data) } { context.home.subheader }
          </Subtitle> :
          // Hide The Counter Row Entirely If The Count Failed, A Skeleton
          // Should Only Show While The Request Is Still In Flight.
          !error && <EventCountSkeleton />
        }
      </VStack >

      { isTextLoading ? <HomeFormSkeleton /> : (
        <>
          <RecentVisited />
          <Form />
        </>
      ) }
    </>
  )
}

export default HomePage
