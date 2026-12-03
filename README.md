# ChatGPT Wrapped

[Open the live app](https://jasperjager1.github.io/chatgpt-wrapped/) · [How to export your ChatGPT data](https://help.openai.com/en/articles/7260999-exporting-your-chatgpt-history-and-data)

Turn your ChatGPT export into an animated, full-screen year in review. Try the fictional demo right away or make your own recap. The app processes files in your browser and requires no account, API key, or installation.

## Make your Wrapped

1. In ChatGPT, open **Settings → Data controls → Export data**. Download the export when it is ready. See [OpenAI’s official instructions](https://help.openai.com/en/articles/7260999-exporting-your-chatgpt-history-and-data) if the setting is unavailable.
2. In the app, select **Get my Wrapped**, then choose the export ZIP or select the extracted conversations JSON files together. You can also drop the files onto the page.
3. Confirm the time zone or pick a different one. You can change it from the recap toolbar. Pick a year or **All time**. Swipe, use the arrow keys, or select **Play**. On the final card, choose **Save recap image** for a shareable PNG or **Text recap** for a plain text summary.

No export yet? Select **Take a peek** for a fictional example. The project preview uses only names you type and shows topic guesses without usage figures.

## What it can tell you

| Measures from your export | Availability and other details |
| --- | --- |
| Conversations started, visible messages and prompts, follow-ups, prompts per chat, and the thread with the most prompts | Theme guesses count each prompt once per matching category |
| Active days, longest prompt streak, busiest month, weekday, and hour | Exact time spent on web and app and exact total account tokens are unavailable from the conversation files. |
| Longest prompt by whitespace-delimited words and number of prompts containing a question mark | ChatGPT Free has a $0 subscription fee. The cost to replicate paid-plan usage is unavailable. |

New chats are counted by conversation creation date. Prompts and other activity are counted by message date, including messages in conversations started in earlier years. The app omits undated records from year-specific stats and includes them under All time. The app uses the current branch where the export identifies it and otherwise counts all exported visible text nodes. It removes duplicate conversation IDs. All calendar boundaries and time statistics use the selected IANA time zone, including its daylight saving rules. The device’s time zone is the initial choice. New-chat counts are exact for the included conversations with valid creation dates. Undated conversations appear under All time. The current calendar year opens by default. For pricing and limits, see the [ChatGPT Free Tier FAQ](https://help.openai.com/en/articles/9275245-chatgpt-free-tier-faq).

Files stay in this tab’s memory. Clear imported data or close the tab to discard it. Fonts may load from Google Fonts. The application sends no chat content. For import, the combined conversations JSON limit is 200 MB. Older HTML-only exports are unsupported.

## Run locally or host a copy

Use Node.js 22 or newer.

```sh
git clone https://github.com/jasperjager1/chatgpt-wrapped.git
cd chatgpt-wrapped
npm ci
npm run dev
```

Open the local URL printed in the terminal. Run `npm test` for the automated checks or `npm run build` for a static build in `dist/`.

To host a fork on GitHub Pages, go to **Settings → Pages**, choose **Deploy from a branch**, then select **main** and **/docs**. The prebuilt app is already in `docs/`. After changing the source, run `npm run build:pages` and commit the updated `docs/` files. See [GitHub’s Pages setup guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

Independent project. Not affiliated with OpenAI or Spotify.
