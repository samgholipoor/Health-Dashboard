# Fieldnotes · Garmin Health Studio

A local, read-only React dashboard for the Garmin Connect Personal API. The app includes a combined overview and a parameterized explorer for all 28 documented GET endpoints.

## Run locally

1. Install Node.js 20 or newer.
2. From this folder, run `npm install`.
3. Run `npm run dev`.
4. Open the local URL Vite prints (usually `http://127.0.0.1:5173`).
5. Paste a Garmin Personal API key on the connection screen.

The small local Node server exchanges the key for Garmin’s short-lived token and makes Garmin requests. The key and token stay in server memory; they are not saved to browser storage or files. Restarting the server clears them. The server binds to `127.0.0.1` and the browser talks to it through Vite’s same-origin proxy.

The overview loads daily summaries, sleep, HRV, Body Battery, weight, and activity history for the selected period. Endpoint tabs cover Activity, Daily stats, Heart & recovery, Sleep, Body & goals, Nutrition, Women’s health, and Profile. Data availability depends on your Garmin account, device, and API scopes. Garmin’s Personal API is read-only.

## AI running coach

When you open a running activity, the local server sends its Garmin activity summary, splits, and workout details to the OpenAI Responses API and displays a coaching interpretation. Enter or replace the OpenAI API key in the app’s **Settings** tab. The app validates it before enabling analysis. You can also preconfigure the key in the shell before starting the app:

```bash
export OPENAI_API_KEY="your_openai_api_key"
npm run dev
```

After validation, Settings loads the model catalog returned by OpenAI for that API key. The searchable selector filters those model IDs. It selects `gpt-6.3-astra` by default when it appears in the catalog; otherwise choose a listed model. No model name or list is shown before a key validates. OpenAI describes `GET /v1/models` as listing models available to the organization, so this catalog is not guaranteed to reflect a project-specific model allow-list. Reading that allow-list uses a separate Admin API endpoint and requires an Admin API key and project ID.

The OpenAI key is kept in server memory and is cleared when the server restarts unless supplied through the environment. Run analysis sends the selected model with `store: false`; OpenAI platform abuse-monitoring rules still apply. OpenAI API billing and credits are separate from ChatGPT. A `429` stating that no credits remain means the API organization used by the key needs available API credits before analysis can continue. See [OpenAI billing](https://help.openai.com/en/articles/9039756-managing-billing-for-chatgpt-and-the-api-platform) and [API error codes](https://developers.openai.com/api/docs/guides/error-codes).

## Garmin API

- [Garmin Personal API](https://developer.garmin.com/gc-developer-program/personal/personal-api/)
- [Garmin Personal API Swagger docs](https://developer.garmin.com/gc-developer-program/personal/swagger-docs/)
