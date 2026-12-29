import { addDays, formatISO, isPast, parseISO } from 'date-fns'
import { formData } from './initialValues'

const WEEKDAYS = [ 'sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat' ]
const DATE_FORMAT = /^\d{4}-\d{2}-\d{2}$/

const splitList = (text) => {
    if (!text) return []
    const entries = text.split(',').map(entry => entry.trim())
    return [ ...new Set(entries) ]
}

// Past days are left out, because the calendar does not accept them either
const isSelectableDate = (text) => {
    if (!DATE_FORMAT.test(text)) return false
    const date = parseISO(text)
    return !isNaN(date) && !isPast(addDays(date, 1))
}

const readDates = (text) => {
    const dates = splitList(text).filter(isSelectableDate).sort()
    return dates.map(date => formatISO(parseISO(date)))
}

const readDays = (text) => {
    const days = splitList(text).map(day => WEEKDAYS.indexOf(day.slice(0, 3).toLowerCase()))
    // A day can be spelled two ways, such as fri and friday
    return [ ...new Set(days.filter(day => day !== -1)) ]
}

const readRange = (startText, endText) => {
    if (!startText || !endText) return null
    const start = Number(startText)
    const end = Number(endText)
    const areWholeHours = Number.isInteger(start) && Number.isInteger(end)
    if (!areWholeHours || start < 0 || end > 24 || start >= end) return null
    return [ start, end ]
}

// Lets a link open the form already filled in, for example
// /?name=Team+Dinner&dates=2027-01-08,2027-01-09&start=18&end=22
// AI assistants learn this format from the about page, so change both together.
// Anything missing or invalid keeps its usual starting value.
export const getPrefilledEvent = (searchParams) => {
    const { initialValues } = formData
    const dates = readDates(searchParams.get('dates'))
    const days = readDays(searchParams.get('days'))
    const range = readRange(searchParams.get('start'), searchParams.get('end'))
    const isWeekly = days.length > 0 && dates.length === 0

    return {
        ...initialValues,
        name: searchParams.get('name') ?? initialValues.name,
        type: isWeekly ? 'days' : 'dates',
        dates,
        days,
        allDay: searchParams.get('allDay') === 'true',
        range: range ?? initialValues.range,
    }
}
