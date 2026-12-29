const aboutSchema = {
    whatIsIt: {
        title: "string",
        content: "string",
    },
    howToUse: {
        title: "string",
        steps: [
            {
                title: "string",
                content: "string",
                image: "string",
            },
        ],
    },
    questions: [
        {
            title: "string",
            content: "string",
            link: "string?",
            linkNote: "string?",
        },
    ],
    aboutAuthor: "string",
}

export default aboutSchema
