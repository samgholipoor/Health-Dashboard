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

After validation, Settings loads the models available to that API key. It selects `gpt-6.3-astra` by default when the account can use it; otherwise choose an available model in the selector. No model name or list is shown before a key validates. The key is kept in server memory and is cleared when the server restarts unless supplied through the environment. The request sets `store: false`. OpenAI API billing is separate from ChatGPT, and platform abuse-monitoring rules still apply.

## Garmin API

- [Garmin Personal API](https://developer.garmin.com/gc-developer-program/personal/personal-api/)
- [Garmin Personal API Swagger docs](https://developer.garmin.com/gc-developer-program/personal/swagger-docs/)
