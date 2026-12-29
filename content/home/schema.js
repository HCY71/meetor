const homeSchema = {
    header: "string",
    description: "string",
    subheader: "string",
    recent: "string",
    clear: "string",
    input: {
        name: "string",
        chooseDates: "string",
        chooseRange: "string",
        placeholder: "string",
        switch: "string",
        timezone: "string",
        timezoneReset: "string",
        previousMonth: "string",
        nextMonth: "string",
        errors: {
            name: "string",
            dates: "string",
            range: "string",
        },
    },
}

export default homeSchema
