import { useState, useEffect, useRef } from 'react'
import { HStack, Center, Field } from "@chakra-ui/react"
import { FieldArray, useFormikContext } from "formik"
import useToday from "@/hooks/useDate"
import { useLang } from "@/context/LangContext"
import { checkWeekStart } from "@/public/utils/timeFormat"
import { useConfigs } from "@/context/ConfigsContext"


const Days = () => {
    const { values, errors, touched, setFieldValue } = useFormikContext()
    const { today } = useToday()
    const { context } = useLang()
    const { configs } = useConfigs()

    const [ selectedDays, setSelectedDays ] = useState([])
    const selectingMode = useRef(null)
    const dayOptions = Array.from({ length: 7 }, (_, i) => i)

    useEffect(() => {
        setFieldValue('days', selectedDays)
    }, [ selectedDays ])

    const isSelected = (from, check) => {
        return from.includes(check)
    }
    // Enter and Space arrive as a click with no pointer behind it. A real press
    // is already handled on pointer down, where a drag can start.
    const handleKeyboardClick = (clickEvent, day) => {
        if (clickEvent.detail !== 0) return
        setSelectedDays(prev => prev.includes(day) ? prev.filter(t => t !== day) : [ ...prev, day ])
    }
    return (
        <Field.Root invalid={ Boolean(errors.days && touched.days) }>

            <HStack w='100%' gap={ 1 }>
                <FieldArray
                    name="days"
                    render={ () => (
                        <>
                            { checkWeekStart(dayOptions, configs.weekStartsOn).map(day => (
                                <Center
                                    as='button'
                                    type='button'
                                    aria-pressed={ isSelected(values.days, day) }
                                    className='no-touch-action'
                                    id={ day }
                                    key={ day }
                                    borderWidth='1px'
                                    borderStyle='solid'
                                    borderColor='ink.primary'
                                    borderRadius='md'
                                    p={ 2 }
                                    w='100%'
                                    fontWeight={ isSelected(values.days, day) ? 'bold' : (today.day === day ? 'bold' : 'normal') }
                                    cursor='pointer'
                                    userSelect='none'
                                    _hover={ isSelected(values.days, day) ? undefined : { bg: 'bg.track' } }
                                    _active={ {
                                        transform: 'scale(.97)'
                                    } }
                                    focusVisibleRing='outside'
                                    onClick={ (e) => handleKeyboardClick(e, day) }
                                    bg={ isSelected(values.days, day) ? 'ink.primary' : 'transparent' }
                                    color={ isSelected(values.days, day) ? 'ink.inverted' : 'ink.primary' }
                                    transition='.2s'
                                    fontSize={ { base: '.875rem', md: '1rem' } }

                                    onPointerDown={ (e) => {
                                        e.preventDefault()
                                        selectingMode.current = isSelected(values.days, day) ? 'remove' : 'add'
                                        if (selectingMode.current === 'add' && !isSelected(values.days, day)) setSelectedDays(prev => [ ...prev, day ])
                                        else if (selectingMode.current === 'remove') setSelectedDays(prev => prev.filter(t => t !== day))

                                        // selection.current = { start: formatISO(d), end: null }
                                        e.currentTarget.releasePointerCapture(e.pointerId)

                                        document.addEventListener('pointerup', () => {
                                            if (selectingMode.current === 'remove') {
                                                setSelectedDays(prev => prev.filter(t => t !== day))
                                            }
                                            selectingMode.current = null
                                        }, { once: true })
                                    } }
                                    onPointerOver={ () => {
                                        if (selectingMode.current) {
                                            if (selectingMode.current === 'add' && !isSelected(values.days, day)) setSelectedDays(prev => [ ...prev, day ])
                                            else if (selectingMode.current === 'remove') setSelectedDays(prev => prev.filter(t => t !== day))
                                        }
                                    } }
                                >
                                    { context.global.weekdays[ day ] }
                                </Center>
                            )) }
                        </>
                    ) }
                />
            </HStack>

            <Field.ErrorText>
                { errors.days }
            </Field.ErrorText>
        </Field.Root>
    )
}

export default Days