import { Flex } from "@chakra-ui/react"
import { Toaster } from "react-hot-toast"
import { usePathname } from "next/navigation"
import Navbar from "./Navbar"
import Content from "./Content"
import Footer from "./Footer"
import PageSkeleton from "./cells/PageSkeleton"
import { useLang } from "@/context/LangContext"

// These bring the text they open with, so they show without waiting for the rest
const PAGES_WITH_OWN_TEXT = [ '/', '/about' ]

const PageContainer = ({ children }) => {
    const { isLoading } = useLang()
    const pathname = usePathname()
    const isWaitingForText = isLoading && !PAGES_WITH_OWN_TEXT.includes(pathname)
    return (
        <Flex direction='column' minH='100vh' css={ { '@supports (min-height: 100svh)': { minHeight: '100svh' } } }>
            { !isLoading && <Toaster containerClassName='toaster' toastOptions={ { style: { cornerShape: 'squircle', borderRadius: 'var(--chakra-radii-lg)' } } } /> }
            <Navbar loading={ isLoading } />
            <Content>
                { isWaitingForText ? <PageSkeleton pathname={ pathname } /> : children }
            </Content>
            <Footer loading={ isLoading } />
        </Flex>
    )
}

export default PageContainer
