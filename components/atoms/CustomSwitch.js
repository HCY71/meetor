import {
    Center,
    Icon,
} from '@chakra-ui/react'
import { useColorMode } from '@/components/ColorMode'
import { BsSunFill, BsFillMoonFill } from 'react-icons/bs'

const CustomSwitch = ({ ...props }) => {
    const { colorMode } = useColorMode()
    return (
        <Center
            as='button'
            type='button'
            role='switch'
            aria-checked={ colorMode === 'dark' }
            bg='bg.track'
            w='80px'
            borderRadius='full'
            cornerShape='round'
            p={ 1 }
            pos='relative'
            cursor='pointer'
            focusVisibleRing='outside'
            { ...props }
        >
            <IconTemplate as={ BsSunFill } color='accent' left='2' opacity={ colorMode === 'light' ? 0 : 1 } />
            <IconTemplate as={ BsFillMoonFill } color='ink.primary' right='2' opacity={ colorMode === 'light' ? 1 : 0 } />
            <Center
                bg='white'
                borderRadius='full'
                cornerShape='round'
                h='32px'
                w='32px'
                boxShadow='switchThumb'
                // Named so it slides across during the page's fade instead of
                // fading along with it
                viewTransitionName='color-mode-thumb'
                transform={ colorMode === 'light' ? 'translate(-60%, 0)' : 'translate(60%, 0)' }
            />
        </Center>
    )
}

// Each icon is only visible in the mode it represents, so it can carry a fixed
// token instead of branching on the current mode.
const IconTemplate = ({ as, color, ...props }) => {
    return (
        <Center pos='absolute'  { ...props }>
            <Icon as={ as } color={ color } />
        </Center>
    )
}
export default CustomSwitch
