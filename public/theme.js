import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react'

// Chakra v3 ships a different gray scale from v2, so every value below is the
// literal v2 colour rather than a palette reference. Pointing at v3's gray.600
// would quietly shift every grey on the site.
const FONT_STACK = '-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol"'

// The single source of truth for colour in the app. Every token carries its own
// light and dark value, and Chakra compiles each one to a CSS variable that
// swaps on the .dark class next-themes writes on <html>. Components reference
// tokens by name (color='ink.muted') and never read the colour mode to pick a
// value.
//
// Values are keyed _light and _dark rather than base and _dark on purpose. The
// defaults these override are keyed _light, and the two merge side by side, so
// a base value would lose to Chakra's own _light one.
const semanticColors = {
    // Chakra's own defaults for body text and unlabelled borders. v2 left
    // these at gray.800 and gray.200, and v3's replacements are darker, so
    // they are pinned back rather than left to drift.
    fg: {
        DEFAULT: { value: { _light: '#1A202C', _dark: 'rgba(255, 255, 255, 0.92)' } },
        error: { value: { _light: '#E53E3E', _dark: '#FC8181' } },
    },
    border: {
        DEFAULT: { value: { _light: '#E2E8F0', _dark: 'rgba(255, 255, 255, 0.16)' } },
        error: { value: { _light: '#E53E3E', _dark: '#FC8181' } },

        // Borders come in three weights: faint for a rule that should barely
        // register, subtle for chrome and inputs, and strong for the timetable
        // grid, where the rule has to stay readable against a filled cell.
        // Anything that wants the full-contrast outline uses ink.primary.
        faint: { value: { _light: '#EDF2F7', _dark: 'rgba(255, 255, 255, 0.08)' } },
        subtle: { value: { _light: '#E2E8F0', _dark: 'rgba(255, 255, 255, 0.16)' } },
        strong: { value: { _light: 'rgba(0, 0, 0, 0.80)', _dark: 'rgba(255, 255, 255, 0.80)' } },
        slotFocus: { value: '#4B3308' },
        slotFocusRim: { value: '#FFF1B9' },

        // Rim that pairs with the shadows.glow effect. It stays white in both
        // modes because the glow it outlines is white in both modes.
        glow: { value: 'rgba(255, 255, 255, 0.80)' },
    },

    // Ink is the one colour that flips end to end with the mode. The same
    // value is text, the fill of primary buttons, tags and step markers, and
    // the outline of ghost controls, so it carries no fg/bg/border prefix.
    ink: {
        primary: { value: { _light: '#000000', _dark: '#FFFFFF' } },
        inverted: { value: { _light: '#FFFFFF', _dark: '#000000' } },
        hover: { value: { _light: '#1A202C', _dark: '#EDF2F7' } },
        muted: { value: { _light: '#4A5568', _dark: '#CBD5E0' } },
        subtle: { value: { _light: '#A0AEC0', _dark: '#718096' } },
    },

    // The page and panels use solid backgrounds. Control tracks and hover
    // states tint the background underneath them.
    bg: {
        DEFAULT: { value: { _light: '{colors.bg.canvas}', _dark: '{colors.bg.canvas}' } },
        canvas: { value: { _light: '#FFFFFF', _dark: '#020408' } },
        surface: { value: { _light: '#F4F4F5', _dark: '#1C1D20' } },
        track: { value: { _light: 'rgba(0, 0, 0, 0.06)', _dark: 'rgba(255, 255, 255, 0.08)' } },
        veil: { value: { _light: 'hsla(0, 0%, 100%, .75)', _dark: 'rgba(2, 4, 8, .75)' } },
        backdrop: { value: 'rgba(0, 0, 0, 0.48)' },
    },

    // The orange hint tags. v2 drew these from its orange palette, whose hues
    // v3 no longer ships.
    tip: {
        fg: { value: { _light: '#7B341E', _dark: '#FBD38D' } },
        bg: { value: { _light: '#FEEBC8', _dark: 'rgba(251, 211, 141, 0.16)' } },
    },

    accent: { value: { _light: '#F6E05E', _dark: '#ECC94B' } },

    // The two ends of the loading skeleton's fade
    skeleton: {
        start: { value: '{colors.bg.surface}' },
        end: { value: { _light: '#A0AEC0', _dark: '#4A5568' } },
    },
}

// At the same radius a squircle cuts far less off the corner than a circle, so
// it reads as sharper. Its radius is 1.84 times the round one, which makes both
// cut equally deep at 45 degrees and keeps nested corners parallel. Only xs
// rounds down, because 4px opens visible gaps where the timetable's cells meet.
// Browsers without corner-shape draw round corners and keep the round radius.
const semanticRadii = {
    xs: { value: { base: '2px', _squircle: '3px' } },
    sm: { value: { base: '4px', _squircle: '7px' } },
    md: { value: { base: '6px', _squircle: '11px' } },
    lg: { value: { base: '8px', _squircle: '15px' } },

    // Buttons, inputs and selects round their corners with l2. v3 maps it to
    // sm; v2 drew the same controls at md.
    l2: { value: '{radii.md}' },
}

// The switch slides and changes its colours on this one curve. In the dark mode the
// track and the thumb trade colours, and the steep middle keeps the moment when both
// are the same grey down to about one frame.
const SWITCH_EASING = 'cubic-bezier(0.7, 0, 0.3, 1)'

const semanticShadows = {
    glow: { value: 'rgba(255, 255, 255, 0.7) 0px 0px 76.9166px, rgba(255, 255, 255, 0.4) 0px 0px 26.3055px, rgba(255, 255, 255, 0.3) 0px 0px 13.1528px, rgb(255, 255, 255) 0px 0px 3.75793px, rgb(255, 255, 255) 0px 0px 1.87897px' },
    // The dark surface already reads as raised, so it needs no drop shadow
    menu: { value: { _light: '0 8px 32px rgba(0, 0, 0, 0.10)', _dark: 'none' } },
    // The light shadows are tinted with the slate of ink.muted and kept tight. Plain
    // black, or a wide blur, turns muddy on the grey track. The white thumb already
    // stands out in the dark mode and needs none.
    switchTrack: { value: { _light: 'inset 0px -1px 2px rgba(74, 85, 104, 0.18)', _dark: 'inset 0px -1px 2px rgba(255, 255, 255, 0.1)' } },
    switchThumb: { value: { _light: '0px 1px 2px rgba(74, 85, 104, 0.22)', _dark: 'none' } },
    smallSwitchTrack: { value: { _light: 'inset 0px -1px 2px rgba(74, 85, 104, 0.08)', _dark: 'inset 0px -1px 2px rgba(255, 255, 255, 0.1)' } },
    smallSwitchThumb: { value: { _light: '0px 1px 2px rgba(74, 85, 104, 0.16)', _dark: 'none' } },
    // v2's "base" shadow, which the range slider thumbs were drawn with
    thumb: { value: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)' },
    // The timetable popover asks for lg; v3's lg is a softer, tinted shadow
    lg: { value: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)' },
}

// Every control answers a hover at the same speed, and a press a little faster
const controlTransition = {
    transitionProperty: 'background-color, border-color, color, text-decoration-color, transform',
    transitionDuration: 'fast',
    // The text of a selected control switches in one step, halfway through the
    // fade of its fill. If it faded too, both would pass through the same grey and
    // the text would blink out.
    '&:is([aria-pressed], [role=tab])': {
        transitionProperty: 'background-color, transform, color',
        transitionDuration: '0.15s, 0.15s, 0.1s',
        transitionTimingFunction: 'ease, ease, steps(2, jump-none)',
    },
    _active: { transitionDuration: 'faster' },
    _motionReduce: { transition: 'none' },
}

// The fill of every selected date, day, tab and toggle. It is a layer that fades
// its opacity, because Chromium sometimes draws one more frame of a finished
// background colour fade in the starting colour: black, light, then black again.
const selectedFill = {
    position: 'relative',
    isolation: 'isolate',
    _before: {
        content: '""',
        position: 'absolute',
        // Reaches over the control's 1px border
        inset: '-1px',
        zIndex: '-1',
        borderRadius: 'inherit',
        bg: 'ink.primary',
        opacity: '0',
        transition: 'opacity 0.1s linear',
        _motionReduce: { transition: 'none' },
    },
    '&:is([aria-pressed=true], [aria-selected=true])::before': {
        opacity: '1',
    },
}

const config = defineConfig({
    conditions: {
        squircle: '@supports (corner-shape: squircle)',
    },
    globalCss: {
        body: {
            bg: 'bg.canvas',
            color: 'fg',
            fontFamily: 'body',
            lineHeight: '1.5',
        },
        // Browsers without corner-shape keep the plain round corners. Circles and
        // pills opt back out with cornerShape round where they are drawn.
        '*, *::before, *::after': {
            cornerShape: 'squircle',
        },
        'a, button, [role=option], [role=menuitem]': controlTransition,
        '[aria-pressed], [role=tab]': selectedFill,
        '.toaster *': {
            cornerShape: 'round',
        },
        '*::placeholder': {
            color: { base: '#718096', _dark: 'rgba(255, 255, 255, 0.24)' },
        },
    },
    theme: {
        // v3 moved lg from 992px to 1024px; the home page caps its width there
        breakpoints: {
            lg: '992px',
        },
        keyframes: {
            'skeleton-fade': {
                from: { background: 'var(--chakra-colors-skeleton-start)' },
                to: { background: 'var(--chakra-colors-skeleton-end)' },
            },
        },
        tokens: {
            fonts: {
                body: { value: FONT_STACK },
                heading: { value: FONT_STACK },
            },
        },
        semanticTokens: {
            colors: semanticColors,
            shadows: semanticShadows,
            radii: semanticRadii,
        },
        recipes: {
            // v2 set buttons semibold at 16px; v3 drops to medium at 14px. v3
            // also stops buttons shrinking in a flex row, which pushes a pair of
            // full-width toggles out past the edge of the settings menu.
            button: {
                base: {
                    fontWeight: 'semibold',
                    flexShrink: '1',
                    // Replaces the slower transition v3 gives its buttons
                    ...controlTransition,
                },
                variants: {
                    size: {
                        // 36px rather than v3's and v2's 40px, which read heavy
                        // beside the site's 16px body text
                        md: {
                            textStyle: 'md',
                            h: '9',
                            minW: '9',
                        },
                        // v3's smallest useful size is 32px, which overpowers a
                        // button that only sits alongside a line of footer text
                        compact: {
                            h: '30px',
                            minW: '30px',
                            textStyle: 'sm',
                            px: '3',
                            gap: '2',
                        },
                    },
                },
            },
            // v2's skeleton faded between two greys at 70% opacity with 2px
            // corners; v3 pulses a single lighter grey
            skeleton: {
                variants: {
                    loading: {
                        true: {
                            borderRadius: 'xs',
                        },
                    },
                    variant: {
                        pulse: {
                            background: 'skeleton.start',
                            opacity: '0.7',
                            animation: 'skeleton-fade 0.8s linear infinite alternate',
                            // v3's own pulse sets this longhand, which would
                            // otherwise outlast the shorthand above
                            animationDuration: '0.8s',
                        },
                    },
                },
            },
            // v2 links inherited their colour and underlined solidly on hover;
            // v3 tints them and draws a faint, offset underline. The underline is
            // always there but transparent, because only its colour can fade.
            link: {
                variants: {
                    variant: {
                        plain: {
                            color: 'inherit',
                            textDecoration: 'underline',
                            textDecorationColor: 'transparent',
                            _hover: {
                                textUnderlineOffset: 'auto',
                                textDecorationColor: 'currentColor',
                            },
                        },
                    },
                },
            },
            // v2's large input was 48px; v3's is 44px
            input: {
                variants: {
                    size: {
                        lg: {
                            h: '12',
                            px: '4',
                        },
                    },
                },
            },
        },
        slotRecipes: {
            // v2's FormControl had no gap; v3's Field spaces its parts. The error
            // text hangs in the space below the field, so it never moves the page
            field: {
                base: {
                    root: {
                        gap: '0',
                    },
                    errorText: {
                        position: 'absolute',
                        top: '100%',
                        insetStart: '0',
                        mt: '1',
                        textStyle: { base: 'xs', md: 'sm' },
                    },
                },
            },
            slider: {
                base: {
                    track: { cornerShape: 'round' },
                    thumb: { cornerShape: 'round' },
                },
            },
            nativeSelect: {
                variants: {
                    size: {
                        sm: {
                            field: { h: '8', ps: '3', pe: '8' },
                        },
                        lg: {
                            field: { h: '12', ps: '4', pe: '10' },
                        },
                    },
                },
            },
            // v2 drew the switch as a track padded 2px inside a 1px border, with
            // a full-size thumb. v3 has no padding and shrinks its thumb to 80%,
            // so the geometry is rebuilt on v3's own width and height variables,
            // which its checked-state translate is already derived from.
            switch: {
                base: {
                    control: {
                        boxSizing: 'content-box',
                        p: '2px',
                        borderWidth: '1px',
                        borderStyle: 'solid',
                        borderColor: 'border.subtle',
                        boxShadow: 'smallSwitchTrack',
                        cornerShape: 'round',
                        transitionTimingFunction: SWITCH_EASING,
                    },
                    thumb: {
                        cornerShape: 'round',
                        transitionProperty: 'translate, background-color',
                        transitionTimingFunction: SWITCH_EASING,
                    },
                },
                variants: {
                    variant: {
                        solid: {
                            control: {
                                bg: 'bg.track',
                                _checked: {
                                    bg: 'ink.primary',
                                },
                            },
                            thumb: {
                                scale: '1',
                                boxShadow: 'smallSwitchThumb',
                                _checked: {
                                    bg: 'ink.inverted',
                                },
                            },
                        },
                    },
                    size: {
                        md: {
                            root: {
                                '--switch-width': '1.875rem',
                                '--switch-height': '1rem',
                            },
                        },
                        lg: {
                            root: {
                                '--switch-width': '3rem',
                                '--switch-height': '1.5rem',
                            },
                        },
                    },
                },
            },
            // The two former 'black' and 'white' variants only differed by which
            // end of the mode they painted the selected tab, so the tokens
            // collapse them into one. It stays a named variant, and the default,
            // because Chakra's built-in 'line' variant would otherwise layer its
            // own underline on top.
            tabs: {
                variants: {
                    variant: {
                        toggle: {
                            list: {
                                borderColor: 'inherit',
                            },
                            trigger: {
                                bg: 'transparent',
                                borderRadius: 'md',
                                h: 'auto',
                                minW: '0',
                                p: '3',
                                textStyle: 'md',
                                // The same weight and border in every state, so
                                // selecting a tab never moves its text
                                fontWeight: 'semibold',
                                justifyContent: 'center',
                                color: 'ink.subtle',
                                borderWidth: '1px',
                                borderStyle: 'solid',
                                borderColor: 'border.subtle',
                                _selected: {
                                    color: 'ink.inverted',
                                    borderColor: 'ink.primary',
                                    // Stays under the fill, or the tab would turn
                                    // lighter for a moment before it turns black
                                    _hover: { bg: 'bg.track' },
                                },
                                // The pale text of an unselected tab would blink out
                                // against a fading fill, so the old tab clears at once
                                '&[aria-selected=false]': {
                                    transitionProperty: 'background-color',
                                    _before: { transition: 'none' },
                                },
                                '&:not([aria-selected=true], [aria-disabled=true])': {
                                    _hover: {
                                        bg: 'bg.track',
                                        color: 'ink.primary',
                                    },
                                },
                            },
                            content: {
                                borderColor: 'inherit',
                                borderBottomRadius: 'lg',
                                borderTopRightRadius: 'lg',
                            },
                        },
                    },
                },
                defaultVariants: {
                    variant: 'toggle',
                },
            },
        },
    },
})

const system = createSystem(defaultConfig, config)

export default system
