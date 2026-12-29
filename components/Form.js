import { useEffect, useRef } from "react"
import {
    VStack,
    Slider,
    Field,
    Center,
} from "@chakra-ui/react"

import Step from "./cells/Step"
import Submit from "./atoms/Submit"
import Days from "./cells/Days"
import Dates from "./cells/Dates"
import CustomTabs from "./cells/Tabs"
import CustomInput from "./atoms/CustomInput"
import CustomSelect from "./atoms/CustomSelect"
import ChakraSwitch from "./atoms/ChakraSwitch"
import MutedButton from "./atoms/MutedButton"
import { TagTemplate } from "./cells/Tabs"
import { useFormikContext, Formik } from "formik"
import { useSearchParams } from "next/navigation"

import { compareAsc, format } from "date-fns"

import { displayTime } from "@/public/utils/timeFormat"
import { formData } from "@/lib/initialValues"
import { getPrefilledEvent } from "@/lib/prefilledEvent"
import useSupabase from "@/hooks/useSupabase"
import useDate from "@/hooks/useDate"
import { toast } from "react-hot-toast"
import { uid } from "uid"
import { useLang } from "@/context/LangContext"
import { useConfigs } from "@/context/ConfigsContext"

const Form = () => {
    const { POST } = useSupabase()
    const { context } = useLang()
    const searchParams = useSearchParams()
    const isCreatingRef = useRef(false)

    const cleanupValues = (value) => {
        if (value.type === 'dates') {
            // Saved without a timezone, so that the database keeps the picked day as it is
            const datesAfterSort = value.dates.sort(compareAsc).map(d => format(d, "yyyy-MM-dd'T'00:00:00"))
            value.dates = [ ...new Set(datesAfterSort) ]
            value.id = uid()

        } else {
            value.days.sort((a, b) => a - b)
            value.id = uid()
        }
        if (value.allDay) value.timezone = 'UTC'
        return value
    }
    const handleSubmit = async (value) => {
        // A second click would create the event twice. The first one keeps this locked
        // after it succeeds, because the page of the new event still has to open.
        if (isCreatingRef.current) return
        isCreatingRef.current = true

        try {
            await toast.promise(
                POST('events', cleanupValues(value)),
                {
                    loading: context.global.toast.loading,
                    success: context.global.toast.success,
                    error: context.global.toast.error,
                }
            )
        } catch {
            isCreatingRef.current = false
        }
    }
    return (
        <Formik
            initialValues={ getPrefilledEvent(searchParams) }
            validationSchema={ formData.validationSchema }
            onSubmit={ handleSubmit }
        >
            { ({ handleSubmit }) => (
                <form onSubmit={ handleSubmit } style={ { 'maxWidth': '100%' } }>
                    <ToastError />
                    <Steps />
                </form>
            ) }
        </Formik>
    )
}

const ToastError = () => {
    const { errors, touched } = useFormikContext()
    const { context } = useLang()
    const isEmpty = (obj) => {
        return Object.keys(obj).length === 0
    }

    useEffect(() => {
        if (!isEmpty(errors) && !isEmpty(touched)) {
            toast(context.global.toast.emptyForm, {
                icon: '😵‍💫'
            })
        }
    }, [ errors, touched ])
    return (
        <>
        </>
    )
}
const Steps = () => {
    return (
        <VStack w='520px' mt={ { base: '5', md: '10' } } gap={ { base: 6, md: 10 } } maxW='100%'>
            <First />
            <Second />
            <Third />
            <Forth />
            <Submit mt={ 10 } />
        </VStack>
    )
}

const First = () => {
    const { initialValues, errors, touched, handleChange } = useFormikContext()
    const { context } = useLang()
    return (
        <Step step={ 1 } title={ context.home.input.name } htmlFor='name'>
            <Field.Root invalid={ Boolean(errors.name && touched.name) }>
                <CustomInput
                    id={ 'name' }
                    placeholder={ context.home.input.placeholder }
                    defaultValue={ initialValues.name }
                    onChange={ handleChange }
                />
                <Field.ErrorText>
                    { context.home.input.errors.name }
                </Field.ErrorText>
            </Field.Root>
        </Step>
    )
}
const Second = () => {
    const { values, setFieldValue } = useFormikContext()
    const { context } = useLang()
    return (
        <Step step={ 2 } title={ context.home.input.chooseDates } >
            <CustomTabs
                index={ values.type === 'dates' ? 0 : 1 }
                onChange={ (index) => setFieldValue('type', index === 0 ? 'dates' : 'days') }
                tab={ [ context.global.panel.dates, context.global.panel.days ] }
                panel={ [ <Dates key='dates' />, <Days key='days' /> ] }
                tips={ [ context.global.tips.dragSelect, context.global.tips.dragSelect ] }
            />
        </Step >
    )
}

const Third = () => {
    const { values, errors, touched, setFieldValue } = useFormikContext()
    const { context } = useLang()
    // Capturing the pointer keeps the grabbing cursor on when a drag strays off
    // the slider. The thumbs stop the event from bubbling, so this listens on
    // the way down.
    const capturePointer = (pointerEvent) => pointerEvent.currentTarget.setPointerCapture(pointerEvent.pointerId)
    return (
        <Step step={ 3 } title={ context.home.input.chooseRange }
            insert={
                <ChakraSwitch
                    label={ context.home.input.switch }
                    name='allDay'
                    checked={ values.allDay }
                    onCheckedChange={ (details) => setFieldValue('allDay', details.checked) }
                    size={ { base: 'lg', md: 'md' } }
                />
            }
        >
            { values.allDay ? (
                // When is all day mode
                <Center w='100%' mt={ 4 }>
                    <TagTemplate fontSize={ { base: '.8rem', md: '1rem' } }>
                        💡  { context.global.tips.allDay }
                    </TagTemplate>
                </Center>
            ) : (
                // When is not all day mode
                <Field.Root invalid={ Boolean(errors.range && touched.range) }>
                    { /* The side padding puts a thumb at either end right under
                         the calendar's first or last column */ }
                    <Center w='100%' mt='4' px={ { base: '2', sm: '5' } }>
                        <Slider.Root
                            id='range'
                            aria-label={ [ 'min', 'max' ] }
                            defaultValue={ values.range }
                            min={ 0 }
                            max={ 24 }
                            step={ 1 }
                            minStepsBetweenThumbs={ 0 }
                            onValueChange={ (details) => setFieldValue('range', details.value) }
                            w='100%'
                        >
                            { /* v2's slider stood 14px tall with the track and
                                 thumbs centred on it; v3 sizes the row to its
                                 own 20px thumb, pushing the page down 6px */ }
                            <Slider.Control
                                minH='14px'
                                cursor='grab'
                                _dragging={ { cursor: 'grabbing' } }
                                onPointerDownCapture={ capturePointer }
                            >
                                <Slider.Track bg='bg.track' h='12px' borderRadius='full'>
                                    <Slider.Range bg='ink.primary' />
                                </Slider.Track>
                                <SliderThumb index={ 0 } value={ values.range[ 0 ] } />
                                <SliderThumb index={ 1 } value={ values.range[ 1 ] } />
                            </Slider.Control>
                        </Slider.Root>
                    </Center>
                    { /* clears the hours drawn under the thumbs */ }
                    <Field.ErrorText mt='10'>
                        { context.home.input.errors.range }
                    </Field.ErrorText>
                </Field.Root>
            ) }
        </Step >
    )
}

const Forth = () => {
    const { values, setFieldValue } = useFormikContext()
    const { userTimezone } = useDate()
    const { context } = useLang()

    useEffect(() => {
        setFieldValue('timezone', userTimezone)
    }, [ userTimezone ])

    const handleReset = () => {
        setFieldValue('timezone', userTimezone)
    }

    // if all day mode, skip this step
    if (values.allDay) return null
    return (
        <Step step={ 4 } title={ context.home.input.timezone } htmlFor='timezone' mt='10'>
            <CustomSelect
                id='timezone'
                label={ context.home.input.timezone }
                onChange={ (timezone) => setFieldValue('timezone', timezone) }
                value={ values.timezone }
            />
            <MutedButton
                onClick={ handleReset }
                visibility={ values.timezone === userTimezone ? 'hidden' : 'visible' }
                pos='absolute'
                right='0'
                top='0'
            >
                { context.home.input.timezoneReset }
            </MutedButton>
        </Step>
    )
}

const SliderThumb = ({ index, value }) => {
    const { configs } = useConfigs()
    return (
        <Slider.Thumb
            boxSize={ 8 }
            index={ index }
            bg='white'
            borderWidth='1px'
            borderStyle='solid'
            borderColor='border.subtle'
            boxShadow='thumb'
            zIndex={ 0 }
            _after={ {
                content: `"${displayTime(value, configs.usePM)}"`,
                position: 'absolute',
                bottom: '-30px',
                textAlign: 'center',
                width: '100px',
                fontWeight: 'medium',
            } }
        >
            <Slider.HiddenInput />
        </Slider.Thumb>
    )
}

export default Form
