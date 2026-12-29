import { Switch } from "@chakra-ui/react"

const ChakraSwitch = ({ label, ...props }) => {
    return (
        <Switch.Root { ...props }>
            <Switch.HiddenInput />
            <Switch.Label fontSize='md' fontWeight='normal'>{ label }</Switch.Label>
            <Switch.Control>
                <Switch.Thumb />
            </Switch.Control>
        </Switch.Root>
    )
}

export default ChakraSwitch
