const aboutZhTw = {
    whatIsIt: {
        title: "Meetor 是什麼？",
        content: "Meetor 是免費的網頁工具，幫一群人找出大家都有空的時間。一個人建立行程、分享連結，每個人標出自己有空的時段，Meetor 就會顯示什麼時候最多人有空。支援不同時區，結果也可以匯出成 CSV 或 JSON。"
    },
    howToUse: {
        title: "怎麼用？",
        steps: [
            {
                title: "調成你習慣的樣子",
                content: "選淺色或深色主題、中文或英文、12 或 24 小時制，還有一週從哪一天開始。",
                image: "/steps/zh-tw/01.webp"
            },
            {
                title: "建立行程",
                content: "取個名字，拖曳選好日期或星期，再設定時間範圍，或直接打開「整天」。",
                image: "/steps/zh-tw/02.webp"
            },
            {
                title: "分享連結",
                content: "每個人填上名字，在格子上拖曳標出有空的時段。答案會即時儲存，之後也可以再改。",
                image: "/steps/zh-tw/03.webp"
            },
            {
                title: "看大家什麼時候有空",
                content: "「我們的時間」會把所有答案疊在一起，顏色越濃，有空的人越多。游標移過去或點一下，就能看到是誰。",
                image: "/steps/zh-tw/04.webp"
            }
        ]
    },
    questions: [
        {
            title: "需要註冊嗎？",
            content: "不用。不管是發起人還是填寫的人，只要有瀏覽器、填個名字就好。拿到連結的人，都看得到這個行程和大家的答案。"
        },
        {
            title: "手機可以用嗎？",
            content: "可以。手機、平板、電腦都能直接用瀏覽器打開，不用安裝。有深色模式，介面有中文和英文。"
        },
        {
            title: "可以請 AI 幫我建立行程嗎？",
            content: "可以。ChatGPT 或 Claude 這類助理可以給你一個連結，打開 Meetor 就已經填好行程，你確認後按送出就好。連結長這樣：",
            link: "https://www.meetor.app/?name=週末聚餐&days=fri,sat&start=18&end=22",
            linkNote: "start 和 end 是 0 到 24 的整點。要約特定日期，把 days 換成 dates=2027-01-08,2027-01-09。要約整天，把 start 和 end 換成 allDay=true。"
        }
    ],
    aboutAuthor: "關於作者"
}

export default aboutZhTw
