const aboutEn = {
    whatIsIt: {
        title: "What Is Meetor?",
        content: "Meetor is a free web app that helps a group find a time everyone can make. One person creates an event and shares the link. Everyone marks when they're free, and Meetor shows when the most people are available. It handles timezones, and the results can be exported as CSV or JSON."
    },
    howToUse: {
        title: "How Do I Use It?",
        steps: [
            {
                title: "Set It Up Your Way",
                content: "Pick a light or dark theme, English or Traditional Chinese, 12-hour or 24-hour time, and the day your week starts.",
                image: "/steps/en/01.webp"
            },
            {
                title: "Create an Event",
                content: "Give it a name, drag across the dates or weekdays, then choose a time range or turn on All Day.",
                image: "/steps/en/02.webp"
            },
            {
                title: "Share the Link",
                content: "Everyone enters a name and drags across the grid to mark when they're free. Answers save as you go and can be changed later.",
                image: "/steps/en/03.webp"
            },
            {
                title: "See When Everyone's Free",
                content: "Group Time stacks every answer. The stronger the color, the more people are free. Hover or tap to see who.",
                image: "/steps/en/04.webp"
            }
        ]
    },
    questions: [
        {
            title: "Do I Need an Account?",
            content: "No. A browser and a name are enough, for the organizer and for everyone replying. Anyone with the link can see the event and its answers."
        },
        {
            title: "Does It Work on a Phone?",
            content: "Yes. It runs in the browser on a phone, tablet, or laptop, with nothing to install. It has a dark mode and comes in English and Traditional Chinese."
        },
        {
            title: "Can AI Set Up an Event for Me?",
            content: "Yes. An assistant such as ChatGPT or Claude can give you a link that opens Meetor with the event filled in. You check it and press Submit. The link looks like this:",
            link: "https://www.meetor.app/?name=Team+Dinner&days=fri,sat&start=18&end=22",
            linkNote: "Start and end are whole hours from 0 to 24. For specific dates, replace days with dates=2027-01-08,2027-01-09. For an all-day event, replace start and end with allDay=true."
        }
    ],
    aboutAuthor: "About the Author"
}

export default aboutEn
