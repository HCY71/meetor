import CustomButton from './CustomButton'

// The small quiet button that sits beside a control and undoes it
const MutedButton = ({ children, ...props }) => (
    <CustomButton
        ghost
        type='button'
        size='xs'
        h='7'
        px='2'
        flexShrink={ 0 }
        fontSize='xs'
        fontWeight='medium'
        color='ink.muted'
        borderColor='ink.muted'
        { ...props }
    >
        { children }
    </CustomButton>
)

export default MutedButton
