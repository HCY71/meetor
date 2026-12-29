import { useState } from 'react'
import { Box, Image } from '@chakra-ui/react'

// width and height are the file's own size. The browser reserves the image's
// room from them before the file arrives, so nothing below it moves.
const FadeInImage = ({ src, alt, width, height, loading, borderRadius, cornerShape, ...props }) => {
    const [ isLoaded, setIsLoaded ] = useState(false)
    const showImage = () => setIsLoaded(true)
    // A cached file can finish before React attaches onLoad
    const showIfComplete = (image) => {
        if (image?.complete) showImage()
    }
    return (
        <Box
            w='fit-content'
            maxW='100%'
            bg={ isLoaded ? 'transparent' : 'bg.track' }
            borderRadius={ borderRadius }
            cornerShape={ cornerShape }
            { ...props }
        >
            <Image
                ref={ showIfComplete }
                src={ src }
                alt={ alt }
                htmlWidth={ width }
                htmlHeight={ height }
                loading={ loading }
                maxW='100%'
                h='auto'
                borderRadius={ borderRadius }
                cornerShape={ cornerShape }
                opacity={ isLoaded ? 1 : 0 }
                transition='opacity .3s ease'
                onLoad={ showImage }
                onError={ showImage }
            />
        </Box>
    )
}

export default FadeInImage
