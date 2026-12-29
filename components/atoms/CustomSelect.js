import { useMemo, useRef } from "react"
import { Box, createListCollection, Portal, Select } from "@chakra-ui/react"
import { timezoneNames } from "@/public/utils/timezoneNames"
import useScrollFade, { FADE_LENGTH } from "@/hooks/useScrollFade"

const timezones = createListCollection({ items: timezoneNames })

// The list scrolls inside the menu rather than being the menu, so the fade
// covers the options and never the menu's own border
const FadingList = ({ children }) => {
    const listRef = useRef(null)
    const scrollFade = useScrollFade(listRef, { isVertical: true })
    return (
        <Box
            ref={ listRef }
            maxH='min(16rem, var(--available-height, 16rem))'
            overflowY='auto'
            overscrollBehavior='contain'
            scrollPaddingBlock={ FADE_LENGTH }
            css={ { maskImage: scrollFade } }
        >
            <Box>{ children }</Box>
        </Box>
    )
}

const scrollToOption = ({ getElement }) => getElement()?.scrollIntoView({ block: 'nearest' })

const CustomSelect = ({ id, label, value, onChange, size = 'lg' }) => {
    const collection = useMemo(() => {
        // The browser or an existing event may use a timezone alias outside the list.
        if (!value || timezones.has(value)) return timezones
        return createListCollection({ items: [ value, ...timezoneNames ] })
    }, [ value ])
    const isCompact = size === 'sm'

    return (
        <Select.Root
            ids={ { trigger: id } }
            collection={ collection }
            value={ value ? [ value ] : [] }
            onValueChange={ ({ value: [ timezone ] }) => onChange(timezone) }
            scrollToIndexFn={ scrollToOption }
            size={ size }
            minW='0'
            positioning={ { sameWidth: true, gutter: 4 } }
            lazyMount
            unmountOnExit
        >
            <Select.Control>
                <Select.Trigger
                    aria-label={ label }
                    minH={ isCompact ? '8' : undefined }
                    px={ isCompact ? '3' : undefined }
                    fontSize={ isCompact ? 'xs' : 'md' }
                    fontWeight='medium'
                    borderColor='border.subtle'
                    cursor='pointer'
                    _hover={ { bg: 'bg.track' } }
                    _expanded={ { borderColor: 'ink.muted' } }
                    focusVisibleRing='outside'
                    focusRingColor='ink.primary'
                >
                    <Select.ValueText maxW='none' overflowWrap='anywhere' />
                    <Select.Indicator color='ink.muted' flexShrink={ 0 } />
                </Select.Trigger>
            </Select.Control>
            <Portal>
                <Select.Positioner>
                    <Select.Content
                        aria-label={ label }
                        maxH='none'
                        overflow='hidden'
                        bg='bg.surface'
                        borderWidth='1px'
                        borderColor='border.subtle'
                        borderRadius='lg'
                        boxShadow='menu'
                        p='1'
                        _motionReduce={ { animation: 'none' } }
                    >
                        <FadingList>
                            { collection.items.map((timezone) => (
                                <Select.Item
                                    key={ timezone }
                                    item={ timezone }
                                    minH='8'
                                    px='2'
                                    cursor='pointer'
                                    borderRadius='sm'
                                    _highlighted={ { bg: 'bg.track' } }
                                    _selected={ { fontWeight: 'semibold' } }
                                >
                                    <Select.ItemText minW='0' overflowWrap='anywhere'>{ timezone }</Select.ItemText>
                                    <Select.ItemIndicator flexShrink={ 0 } />
                                </Select.Item>
                            )) }
                        </FadingList>
                    </Select.Content>
                </Select.Positioner>
            </Portal>
        </Select.Root>
    )
}

export default CustomSelect
