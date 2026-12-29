const eventSchema = {
    hello: "string",
    createdAt: "string",
    ago: "string",
    go: "string",
    copyLink: "string",
    share: "string",
    input: {
        name: "string",
        checkTime: "string",
        placeholder: "string",
        error: "string",
    },
    loadError: {
        title: "string",
        description: "string",
        retry: "string",
    },
    export: "string",
    exportOptions: {
        csv: "string",
        csvDescription: "string",
        json: "string",
        jsonDescription: "string",
        csvHeaders: "string[]",
    },
}

export default eventSchema
