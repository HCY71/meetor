import { Center, Grid, Text, VStack } from '@chakra-ui/react'
import Link from 'next/link'
import CustomButton from '@/components/atoms/CustomButton'
import Header from '@/components/atoms/Header'
import RecentVisited from '@/components/cells/RecentVisited'
import { useLang } from '@/context/LangContext'

// A month that starts on a Tuesday, with the days around it that fill the grid
const CALENDAR_DAYS = [ 29, 30, ...Array.from({ length: 31 }, (_, index) => index + 1), 1, 2 ]

// When each cell of the question mark fills in, in milliseconds. It follows a hand
// writing it: an even stroke that slows into its end, a pause, and then the dot.
const QUESTION_MARK_DELAYS = { 2: 300, 3: 400, 4: 500, 11: 600, 18: 720, 17: 860, 31: 1160 }

export const NotFoundNotice = ({ title, description }) => {
    const { context } = useLang()
    return (
        <PageNotice
            title={ title }
            description={ description }
            action={
                <CustomButton asChild>
                    <Link href='/'>{ context.notFound.goHome }</Link>
                </CustomButton>
            }
        >
            <RecentVisited />
        </PageNotice>
    )
}

export const LoadErrorNotice = ({ onRetry, isRetrying }) => {
    const { context } = useLang()
    return (
        <PageNotice
            title={ context.event.loadError.title }
            description={ context.event.loadError.description }
            action={
                <CustomButton type='button' loading={ isRetrying } onClick={ onRetry }>
                    { context.event.loadError.retry }
                </CustomButton>
            }
        />
    )
}

const PageNotice = ({ title, description, action, children }) => (
    <VStack flex='1' justify='center' w='100%' gap={ { base: '8', md: '10' } }>
        <QuestionMarkCalendar />
        <VStack gap='3'>
            <Header fontSize={ { base: '2rem', md: '2.5rem' } }>{ title }</Header>
            <Text maxW='44ch' mb='3' color='ink.muted' textAlign='center' textWrap='balance'>{ description }</Text>
            { action }
        </VStack>
        { children }
    </VStack>
)

const QuestionMarkCalendar = () => {
    const { context } = useLang()
    return (
        <Grid aria-hidden templateColumns='repeat(7, 1fr)' gap='2px' w='300px' maxW='100%' fontSize='sm' userSelect='none'>
            { context.global.weekdays.map((weekday) => (
                <Center key={ weekday } h='8' color='ink.muted' fontSize='xs'>{ weekday }</Center>
            )) }
            { CALENDAR_DAYS.map((day, cellIndex) => (
                <Center key={ cellIndex } pos='relative' h='9' color='ink.subtle'>
                    { day }
                    { cellIndex in QUESTION_MARK_DELAYS && (
                        <Center
                            pos='absolute'
                            inset='0'
                            borderRadius='sm'
                            bg='ink.primary'
                            color='ink.inverted'
                            animation='fade-in 0.25s ease-out both'
                            animationDelay={ `${QUESTION_MARK_DELAYS[cellIndex]}ms` }
                            _motionReduce={ { animation: 'none' } }
                        >
                            { day }
                        </Center>
                    ) }
                </Center>
            )) }
        </Grid>
    )
}
