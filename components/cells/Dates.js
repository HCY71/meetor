import { useState, useRef, useEffect } from 'react'
import {
    Grid,
    GridItem,
    VStack,
    HStack,
    Center,
    Icon,
    Field,
} from "@chakra-ui/react"
import useDate from "@/hooks/useDate"
import { getDate, isToday, isPast, isSameMonth, addDays, formatISO } from "date-fns"
import { FaPlay } from 'react-icons/fa'
import { FieldArray, useFormikContext } from "formik"
import { toast } from "react-hot-toast"

import { useLang } from '@/context/LangContext'
import { useConfigs } from '@/context/ConfigsContext'
import MutedButton from '../atoms/MutedButton'
import { checkWeekStart, isDateInRange } from '@/public/utils/timeFormat'

// The arrows, the weekdays and the dates all sit on these columns, so each one
// lines up with what is above and below it
const CALENDAR_COLUMNS = {
    w: '100%',
    gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
    columnGap: '2px',
}

const DAYS_IN_FIVE_WEEKS = 35
const DAYS_IN_SIX_WEEKS = 42

const Dates = () => {
    const [ dates, setDates ] = useState([])
    const { values, initialValues, errors, touched, setFieldValue } = useFormikContext()
    const { currentDate, generateCalendar, monthControls } = useDate(initialValues.dates[ 0 ])

    const { context } = useLang()
    const { configs } = useConfigs()

    const [ selectedDates, setSelectedDates ] = useState(initialValues.dates)

    const selectingMode = useRef(null)
    const selection = useRef({ start: null, end: null })

    useEffect(() => {
        if (currentDate.startOfMonth) {
            // Most months fit in five weeks. A sixth is shown only when the month reaches it.
            const startOfSixthWeek = generateCalendar(currentDate.startOfMonth, DAYS_IN_FIVE_WEEKS, configs.weekStartsOn)
            const hasSixthWeek = isSameMonth(startOfSixthWeek, currentDate.startOfMonth)
            const shownDays = hasSixthWeek ? DAYS_IN_SIX_WEEKS : DAYS_IN_FIVE_WEEKS
            const result = Array.from({ length: shownDays }, (_, index) => generateCalendar(currentDate.startOfMonth, index, configs.weekStartsOn))
            setDates(result)
        }
    }, [ currentDate.startOfMonth, generateCalendar, configs.weekStartsOn ])

    useEffect(() => {
        setFieldValue('dates', selectedDates)
    }, [ selectedDates ])

    // auto select dates
    useEffect(() => {
        if (dates.length && selectingMode.current === 'add') {

            const formattedDates = dates.filter(d => isDateInRange(selection.current.start, selection.current.end, formatISO(d)) && !isSelected(selectedDates, formatISO(d))).map(d => formatISO(d))
            setSelectedDates(prev => [ ...prev, ...formattedDates ])
        }
        else if (dates.length && selectingMode.current === 'remove') {
            const formattedDates = dates.filter(d => isDateInRange(selection.current.start, selection.current.end, formatISO(d)) && isSelected(selectedDates, formatISO(d))).map(d => formatISO(d))
            setSelectedDates(prev => prev.filter(t => !formattedDates.includes(t)))
        }
    }, [ selection.current.start, selection.current.end, selectingMode.current ])

    const handlePast = () => {
        toast(context.global.toast.selectPast, {
            icon: '😵‍💫',
        })
    }

    const isSelected = (values, date) => {
        return values.includes(date)
    }

    // Enter and Space arrive as a click with no pointer behind it. A real press
    // is already handled on pointer down, where a drag can start.
    const handleKeyboardClick = (clickEvent, day) => {
        if (clickEvent.detail !== 0) return
        if (isPast(addDays(day, 1))) {
            handlePast()
            return
        }
        const date = formatISO(day)
        setSelectedDates(prev => prev.includes(date) ? prev.filter(t => t !== date) : [ ...prev, date ])
    }

    return (
        <VStack>
            <Grid { ...CALENDAR_COLUMNS } alignItems='center' justifyItems='center' py='2.5'>
                <MonthButton
                    label={ context.home.input.previousMonth }
                    onClick={ monthControls.prevMonth }
                    visibility={ isPast(currentDate.date - 30) ? 'hidden' : 'visible' }
                >
                    <ControlIcon transform='rotate(-180deg)' />
                </MonthButton>
                <HStack
                    gridColumn='2 / 7'
                    fontWeight='bold'
                    fontSize={ { base: '1rem', md: '1.5rem' } }
                    pos='relative'
                >
                    <Center>
                        { currentDate.monthAndYear }
                    </Center>
                    <MutedButton
                        onClick={ monthControls.goBack }
                        visibility={ isToday(currentDate.date) ? 'hidden' : 'visible' }
                        pos='absolute'
                        left='100%'
                        ml='2'
                    >
                        { context.global.button.back }
                    </MutedButton>
                </HStack>
                <MonthButton label={ context.home.input.nextMonth } onClick={ monthControls.nextMonth }>
                    <ControlIcon />
                </MonthButton>
            </Grid>
            <Grid { ...CALENDAR_COLUMNS } color='ink.muted' fontSize={ { base: '.9rem', md: '1rem' } }>
                { checkWeekStart(context.global.weekdays, configs.weekStartsOn).map((d) =>
                    <Center key={ d }>
                        { d }
                    </Center>
                ) }
            </Grid>
            <Field.Root invalid={ Boolean(errors.dates && touched.dates) }>
                <Grid { ...CALENDAR_COLUMNS } gridAutoRows='1fr' rowGap='2px'>
                    <FieldArray
                        name="dates"
                        render={ () => (
                            <>
                                { dates.length && dates.map(d =>
                                    <GridItem
                                        as='button'
                                        type='button'
                                        aria-pressed={ isSelected(values.dates, formatISO(d)) }
                                        aria-disabled={ isPast(addDays(d, 1)) || undefined }
                                        className='no-touch-action'

                                        w='100%'
                                        py='3'
                                        px='0'
                                        borderWidth='2px'
                                        borderStyle='solid'
                                        borderColor='transparent'
                                        borderRadius='sm'
                                        color={
                                            isSelected(values.dates, formatISO(d)) ?
                                                'ink.inverted' :
                                                monthControls.isCurrentMonth(d) && !isPast(addDays(d, 1)) ? 'ink.primary' : 'ink.subtle'
                                        }
                                        fontWeight={
                                            isToday(d) ? 'bold' : 'normal'
                                        }
                                        bg='transparent'
                                        _before={ { inset: '-2px' } }
                                        textAlign='center'
                                        key={ d }

                                        cursor={ isPast(addDays(d, 1)) ? 'not-allowed' : 'pointer' }
                                        userSelect='none'
                                        _hover={ isPast(addDays(d, 1)) ? undefined : { bg: 'bg.track' } }
                                        focusVisibleRing='outside'
                                        _focusVisible={ { zIndex: 1 } }
                                        onClick={ (e) => handleKeyboardClick(e, d) }
                                        onPointerDown={
                                            !isPast(addDays(d, 1)) ?
                                                (e) => {
                                                    e.preventDefault()

                                                    selectingMode.current = isSelected(values.dates, formatISO(d)) ? 'remove' : 'add'
                                                    if (selectingMode.current === 'add') setSelectedDates(prev => [ ...prev, formatISO(d) ])
                                                    else if (selectingMode.current === 'remove') setSelectedDates(prev => prev.filter(t => t !== formatISO(d)))

                                                    selection.current = { start: formatISO(d), end: formatISO(d) }
                                                    e.currentTarget.releasePointerCapture(e.pointerId)

                                                    document.addEventListener('pointerup', () => {
                                                        if (selectingMode.current === 'remove') {
                                                            setSelectedDates(prev => prev.filter(t => t !== formatISO(d)))
                                                        }

                                                        selectingMode.current = null


                                                    }, { once: true })

                                                } : handlePast
                                        }
                                        onPointerOver={
                                            !isPast(addDays(d, 1)) ?
                                                () => {
                                                    if (selectingMode.current) {
                                                        if (selectingMode.current === 'add' && !isSelected(values.dates, formatISO(d))) setSelectedDates(prev => [ ...prev, formatISO(d) ])
                                                        else if (selectingMode.current === 'remove') setSelectedDates(prev => prev.filter(t => t !== formatISO(d)))
                                                        selection.current = { start: selection.current.start, end: formatISO(d) }
                                                    }
                                                } : null
                                        }
                                    >
                                        { getDate(d) }
                                    </GridItem>
                                ) }
                            </>
                        ) }
                    />
                </Grid>
                <Field.ErrorText>
                    { context.home.input.errors.dates }
                </Field.ErrorText>
            </Field.Root>
        </VStack >
    )
}

const MonthButton = ({ label, children, ...props }) => {
    return (
        <Center
            as='button'
            type='button'
            aria-label={ label }
            boxSize='10'
            borderRadius='md'
            cursor='pointer'
            _hover={ { bg: 'bg.track' } }
            focusVisibleRing='outside'
            { ...props }
        >
            { children }
        </Center>
    )
}

const ControlIcon = ({ ...props }) => {
    return (
        <Icon as={ FaPlay } fontSize='20px' color='ink.primary' userSelect='none' { ...props } />
    )
}

export default Dates