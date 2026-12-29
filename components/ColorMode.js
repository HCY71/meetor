'use client'

import { flushSync } from 'react-dom'
import { ThemeProvider, useTheme } from 'next-themes'

// Chakra v3 dropped its own colour mode, so next-themes owns it now. The
// storage key is the one Chakra v2 wrote to, which keeps every returning
// visitor's saved choice.
export function ColorModeProvider({ children }) {
    return (
        <ThemeProvider
            attribute='class'
            storageKey='meetor_color_mode'
            defaultTheme='system'
            enableSystem
            disableTransitionOnChange
        >
            { children }
        </ThemeProvider>
    )
}

// Mirrors the useColorMode hook v2 exposed, so call sites keep the same shape.
// colorMode is the resolved value, never 'system'.
export function useColorMode() {
    const { resolvedTheme, setTheme } = useTheme()
    const applyOppositeMode = () => {
        setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
    }
    // Every element has its own transition, or none, so letting each one change
    // by itself looks uneven. A view transition fades the whole page as one
    // picture instead. Browsers without it change every colour at once.
    const toggleColorMode = () => {
        if (!document.startViewTransition) {
            applyOppositeMode()
            return
        }
        const pageFade = document.startViewTransition(() => flushSync(applyOppositeMode))
        // Switching again mid-fade cuts the first fade short, which the browser
        // reports as an error although the new mode has been applied
        pageFade.ready.catch(() => {})
    }
    return {
        colorMode: resolvedTheme,
        toggleColorMode,
    }
}
