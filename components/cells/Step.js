import {
    VStack,
    HStack,
    Text,
    Center,
} from '@chakra-ui/react'

const Step = ({ step, title, children, isDisable = false, insert, htmlFor, ...props }) => {
    if (insert) return (
        <VStack w='100%' alignItems='flex-start' { ...props }>
            <HStack w='100%' justify='space-between'>
                <Title step={ step } isDisable={ isDisable } htmlFor={ htmlFor }>
                    { title }
                </Title>
                { insert }
            </HStack>
            { children }
        </VStack>
    )
    return (
        <VStack w='100%' alignItems='flex-start' { ...props }>
            <Title step={ step } isDisable={ isDisable } htmlFor={ htmlFor }>
                { title }
            </Title>
            { children }
        </VStack>
    )
}

const Title = ({ step, children, isDisable, htmlFor }) => {
    return (
        <HStack as={ htmlFor ? 'label' : 'div' } htmlFor={ htmlFor } display={ isDisable ? 'none' : 'flex' }>
            <Center
                borderRadius='full'
                cornerShape='round'
                bg='ink.primary'
                color='ink.inverted'
                w='30px'
                h='30px'
                display='flex'
                padding='.5rem'
                fontSize='1rem'
                fontWeight='bold'
            >
                { step }
            </Center>
            <Text fontWeight='bold'>{ children }</Text>
        </HStack >
    )
}

export default Step