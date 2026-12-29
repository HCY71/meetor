import { useRef } from 'react'

// A press that moves less than this is still a click
const DRAG_THRESHOLD = 4

// Lets a mouse drag a sideways scroller. Touch already scrolls it natively.
const useDragScroll = (scrollerRef, onDragStart) => {
    const dragRef = useRef(null)

    const handlePointerDown = (pointerEvent) => {
        const scroller = scrollerRef.current
        if (pointerEvent.pointerType !== 'mouse' || pointerEvent.button !== 0) return
        if (!scroller || scroller.scrollWidth <= scroller.clientWidth) return

        dragRef.current = {
            startX: pointerEvent.clientX,
            startScrollLeft: scroller.scrollLeft,
            isDragging: false,
        }
    }

    const handlePointerMove = (pointerEvent) => {
        const drag = dragRef.current
        if (!drag) return
        // The button was released outside before the drag had started
        if (pointerEvent.buttons === 0) {
            endDrag()
            return
        }

        const distance = pointerEvent.clientX - drag.startX
        if (!drag.isDragging) {
            if (Math.abs(distance) < DRAG_THRESHOLD) return
            drag.isDragging = true
            pointerEvent.currentTarget.setPointerCapture(pointerEvent.pointerId)
            onDragStart()
        }
        scrollerRef.current.scrollLeft = drag.startScrollLeft - distance
    }

    const endDrag = () => {
        dragRef.current = null
    }

    return { handlePointerDown, handlePointerMove, endDrag }
}

export default useDragScroll
