import { useState, useEffect, useCallback } from 'react'
import { format, getDay, getMonth, addDays, addMonths, startOfMonth, differenceInCalendarMonths } from 'date-fns'

import { zhTW } from 'date-fns/locale'
import { useConfigs } from '@/context/ConfigsContext'

// The same date as if the visitor had paged from today to the month of that date
const getDateInMonthOf = (date) => {
    const now = new Date()
    if (!date) return now
    return addMonths(now, differenceInCalendarMonths(date, now))
}

// The calendar opens on the month of firstDate, or on this month without one
const useDate = (firstDate) => {
    const [ locale, setLocale ] = useState(null)
    const [ today, setToday ] = useState({})
    const [ currentDate, setCurrentDate ] = useState(() => {
        const date = getDateInMonthOf(firstDate)
        return {
            date: date,
            month: getMonth(date),
            startOfMonth: startOfMonth(date),
            monthAndYear: format(date, 'MMMM yyyy', { locale: locale }),
        }
    })
    const [ userTimezone, setUserTimezone ] = useState('America/New_York')
    const { configs } = useConfigs()

    const generateCalendar = useCallback((today, addOn, startOn) => {
        const startOfWeekday = getDay(startOfMonth(today))
        const daysBeforeMonth = (startOfWeekday - startOn + 7) % 7
        const result = addDays(today, addOn - daysBeforeMonth)
        return result
    }, [])
    const isCurrentMonth = (date) => {
        return getMonth(date) === currentDate.month
    }
    const nextMonth = () => {
        setCurrentDate(month => {
            const current = addMonths(month.date, 1)
            return {
                date: current,
                month: getMonth(current),
                startOfMonth: startOfMonth(current),
                monthAndYear: format(current, 'MMMM yyyy', { locale: locale }),
            }
        })
    }
    const prevMonth = () => {
        setCurrentDate(month => {
            const current = addMonths(month.date, -1)
            return {
                date: current,
                month: getMonth(current),
                startOfMonth: startOfMonth(current),
                monthAndYear: format(current, 'MMMM yyyy', { locale: locale }),
            }
        })
    }
    const goBack = () => {
        const date = new Date()
        setCurrentDate({
            date: date,
            month: getMonth(date),
            startOfMonth: startOfMonth(date),
            monthAndYear: format(date, 'MMMM yyyy', { locale: locale }),
        })
    }

    useEffect(() => {
        const date = getDateInMonthOf(firstDate)

        setToday({
            day: getDay(new Date()),
        })
        setCurrentDate({
            date: date,
            month: getMonth(date),
            startOfMonth: startOfMonth(date),
            monthAndYear: format(date, 'MMMM yyyy', { locale: locale }),
        })

    }, [ locale, firstDate ])

    useEffect(() => {
        if (configs.lang === 'zh-tw') setLocale(zhTW)
        else setLocale(null)
    }, [ configs.lang ])

    // get user timezone
    useEffect(() => {
        const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone
        setUserTimezone(userTimezone)
    }, [])

    return {
        today, currentDate, userTimezone, generateCalendar, monthControls: { nextMonth, prevMonth, goBack, isCurrentMonth }
    }
}

export default useDate