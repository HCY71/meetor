'use client'
import { Box, Separator, Link } from "@chakra-ui/react"
import FadeInImage from "@/components/atoms/FadeInImage"
import { author, contentByLanguage } from "@/content"

import { GAclickEvent } from '@/public/utils/GA'

// Pixel heights of the step screenshots, in order. Both languages share them.
const STEP_IMAGE_WIDTH = 1320
const STEP_IMAGE_HEIGHTS = [ 1920, 2391, 1815, 1773 ]

// Every language is in the HTML the server sends, so that a reader without
// JavaScript, such as most AI crawlers, finds the text. globals.scss shows the one
// that matches the visitor's setting.
const AboutPage = () => (
    <Box maxW='520px'>
        <FadeInImage src="./banner.png" width={ 3554 } height={ 1117 } alt="Meetor" />
        { Object.entries(contentByLanguage).map(([ language, { about } ]) => (
            <Box key={ language } className={ `text-${language}` } lang={ language }>
                <AboutText about={ about } />
            </Box>
        )) }
        <Author />
    </Box>
)

const AboutText = ({ about }) => (
    <>
        <Title as='h1' mt='5' fontSize='4xl'>{ about.whatIsIt.title }</Title>
        <BodyText>{ about.whatIsIt.content }</BodyText>
        <SectionSeparator />
        <Title>{ about.howToUse.title }</Title>
        <Box as='ol' listStyleType='none' display='flex' flexDir='column' gap='12' mt='6'>
            { about.howToUse.steps.map((step, index) => (
                <Step key={ step.title } number={ index + 1 } title={ step.title }>
                    <BodyText mt='2'>{ step.content }</BodyText>
                    { /* Lazy, so the screenshots of the hidden language are not downloaded */ }
                    <FadeInImage
                        src={ step.image }
                        alt={ step.title }
                        width={ STEP_IMAGE_WIDTH }
                        height={ STEP_IMAGE_HEIGHTS[ index ] }
                        loading='lazy'
                        mt='4'
                        maxW='400px'
                        borderWidth='1px'
                        borderColor='border.subtle'
                        borderRadius='lg'
                    />
                </Step>
            )) }
        </Box>
        <SectionSeparator />
        { about.questions.map((question) => (
            <Box key={ question.title }>
                <Title>{ question.title }</Title>
                <BodyText>{ question.content }</BodyText>
                { question.link && (
                    <Link
                        href={ question.link }
                        my='3'
                        fontWeight='bold'
                        textDecoration='underline'
                        textUnderlineOffset='3px'
                        overflowWrap='anywhere'
                    >
                        { question.link }
                    </Link>
                ) }
                { question.linkNote && <BodyText>{ question.linkNote }</BodyText> }
            </Box>
        )) }
        <SectionSeparator />
        <Title>{ about.aboutAuthor }</Title>
    </>
)

const Author = () => (
    <Box display='flex' alignItems='center' mt='5' gap={ { base: '8', md: '10' } }>
        <Box flexShrink='0'>
            <FadeInImage src="./author-portrait.webp" alt="portrait of Erkin Hsu" width={ 400 } height={ 400 } w='120px' borderRadius='full' cornerShape='round' />
        </Box>
        <Box>
            <Box display='flex' flexDir={ { base: 'column', md: 'row' } } columnGap='2' alignItems={ { base: 'start', md: 'baseline' } }>
                <H3>{ author.name }</H3>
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
)

const BodyText = ({ children, ...props }) => {
    return (
        <Box color='ink.muted' { ...props }>{ children }</Box>
    )
}
const Title = ({ children, ...props }) => {
    return (
        <Box as='h2' fontSize='3xl' lineHeight='1.2' mt='10' mb='2' fontWeight='extrabold' { ...props }>{ children }</Box>
    )
}
const H3 = ({ children }) => {
    return (
        <Box as='h3' fontSize='2xl' lineHeight='1.3' fontWeight='extrabold'>{ children }</Box>
    )
}

const SectionSeparator = () => <Separator mt='12' borderColor='border.subtle' opacity='0.6' />

// The number hangs in its own column, so the title, text and screenshot of a step
// share one left edge.
const Step = ({ number, title, children }) => {
    return (
        <Box as='li' display='grid' gridTemplateColumns='2rem minmax(0, 1fr)'>
            <Box as='span' fontSize='2xl' lineHeight='1.3' fontWeight='extrabold'>{ number }</Box>
            <Box>
                <H3>{ title }</H3>
                { children }
            </Box>
        </Box>
    )
}

export default AboutPage
