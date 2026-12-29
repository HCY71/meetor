'use client'
import { Box, Separator, Link } from "@chakra-ui/react"
import FadeInImage from "@/components/atoms/FadeInImage"
import { useLang } from "@/context/LangContext"
import { author } from "@/content"

import { GAclickEvent } from '@/public/utils/GA'

const STEP_IMAGE_SIZES = {
    '/steps/01.jpg': { width: 502, height: 708 },
    '/steps/02.jpg': { width: 780, height: 1180 },
    '/steps/03.jpg': { width: 830, height: 1034 },
    '/steps/04.jpg': { width: 813, height: 1116 },
}

const AboutPage = () => {
    const { context } = useLang()
    return (
        <Box maxW='520px'>
            <FadeInImage src="./banner.png" width={ 3554 } height={ 1117 } alt="meetor alt image" />
            <BodyText mt='5'>{ context.about.description }</BodyText>
            <H2>{ context.about.meetorOverview }</H2>
            <BodyText>{ context.about.meetorOverviewDescription }</BodyText>
            <Separator mt='10' borderColor='border.subtle' opacity='0.6' />
            <H1>{ context.about.howToUse }</H1>
            <Box display='flex' flexDir='column' gap='6'>
                { context.about.meetorSteps.map((step, i) => (
                    <Box key={ i }>
                        <ListItem num={ '0' + (i + 1) }>{ step.title }</ListItem>
                        <BodyText mt='1' mx='1' whiteSpace='pre-line'>{ step.content }</BodyText>
                        <FadeInImage src={ step.image } { ...STEP_IMAGE_SIZES[ step.image ] } mt='2' alt={ 'step' + (i + 1) + ' description' } borderRadius='lg' />
                    </Box>
                )) }
            </Box>
            <Separator mt='10' borderColor='border.subtle' opacity='0.6' />
            <H1>{ context.about.aboutAuthor }</H1>
            <Box display='flex' mt='5' gap={ { base: '8', md: '10' } }>
                <Box>
                    <FadeInImage src="./author-portrait.webp" alt="portrait of Erkin Hsu" width={ 400 } height={ 400 } w='120px' borderRadius='full' cornerShape='round' />
                </Box>
                <Box>
                    <Box display='flex' flexDir={ { base: 'column', md: 'row' } } gap='2' alignItems={ { base: 'start', md: 'end' } }>
                        <H2 lineHeight={ { base: .5, md: '1.15' } }>{ author.name }</H2>
                        <BodyText textAlign='left'>{ author.role }</BodyText>
                    </Box>
                    <Link href={ `mailto:${author.email}` } fontWeight='bold' rel="noopener noreferrer" target="_blank" mt='2' display='block'>{ author.email }</Link>
                    <Box display='flex' gap='3' mt='5' alignSelf='end'>
                        { author.links.map((link) => (
                            <Link key={ link.label } href={ link.url } rel="noopener noreferrer" target="_blank" textDecor='none' _hover={ { textDecor: 'none' } } onClick={ () => GAclickEvent('about_page', link.label.toLowerCase()) }>
                                <Box fontWeight='bold' border='solid 1px' borderColor='ink.primary' fontSize='14px' p='6px 12px' borderRadius='md' transition='background-color .15s' _hover={ { bg: 'bg.track' } } className="link-button">{ link.label } <Box as={ 'span' } transition='.15s' display='inline-block'>➚</Box></Box>
                            </Link>
                        )) }
                    </Box>
                </Box>
            </Box>
        </Box>
    )
}

const BodyText = ({ children, ...props }) => {
    return (
        <Box color='ink.muted' { ...props }>{ children }</Box>
    )
}
const H1 = ({ children, ...props }) => {
    return (
        <Box as='h1' fontSize={ { base: '4xl' } } lineHeight='2' fontWeight='extrabold' { ...props }>{ children }</Box>
    )
}
const H2 = ({ children, ...props }) => {
    return (
        <Box as='h2' fontSize={ { base: '3xl' } } lineHeight='1.2' mt='12px' fontWeight='extrabold' { ...props }>{ children }</Box>
    )
}

const ListItem = ({ num, children }) => {
    return (
        <Box display='flex' fontFamily='mono' gap='2' fontWeight='bold' alignItems='end'>
            <Box as="span" fontSize='4xl' lineHeight='1.2'>{ num }</Box>
            <Box fontSize='2xl'>{ children }</Box>
        </Box>
    )
}

export default AboutPage
