import { useEffect, useState } from 'react'

// Also a scroller's scroll-padding, so an item scrolled into view stops clear
// of the fade
export const FADE_LENGTH = '40px'
// Browsers report fractional scroll positions, so the very end can read as
// slightly short of it
const ROUNDING_TOLERANCE = 1

// Returns a mask that fades a scroller's cut edge, only on the side with more
// to scroll to
const useScrollFade = (scrollerRef, { isVertical = false } = {}) => {
    const [ hasMoreBefore, setHasMoreBefore ] = useState(false)
    const [ hasMoreAfter, setHasMoreAfter ] = useState(false)

    useEffect(() => {
        const scroller = scrollerRef.current
        if (!scroller) return undefined

        const measureEdges = () => {
            const position = isVertical ? scroller.scrollTop : scroller.scrollLeft
            const visibleLength = isVertical ? scroller.clientHeight : scroller.clientWidth
            const fullLength = isVertical ? scroller.scrollHeight : scroller.scrollWidth
            setHasMoreBefore(position > ROUNDING_TOLERANCE)
            setHasMoreAfter(position + visibleLength < fullLength - ROUNDING_TOLERANCE)
        }

        // Observing also reports the first size, so this covers the initial state
        const resizeObserver = new ResizeObserver(measureEdges)
        resizeObserver.observe(scroller)
        if (scroller.firstElementChild) resizeObserver.observe(scroller.firstElementChild)
        scroller.addEventListener('scroll', measureEdges, { passive: true })

        return () => {
            resizeObserver.disconnect()
            scroller.removeEventListener('scroll', measureEdges)
        }
    }, [ scrollerRef, isVertical ])

    if (!hasMoreBefore && !hasMoreAfter) return undefined

    const direction = isVertical ? 'to bottom' : 'to right'
    const startColor = hasMoreBefore ? 'transparent' : '#000'
    const endColor = hasMoreAfter ? 'transparent' : '#000'
    return `linear-gradient(${direction}, ${startColor}, #000 ${FADE_LENGTH}, #000 calc(100% - ${FADE_LENGTH}), ${endColor})`
}

export default useScrollFade
