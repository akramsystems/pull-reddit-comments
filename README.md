# pull-reddit-comments

A Devvit web app that pulls top weekly comments from `r/shopify`, optionally filters them by keywords, previews results in Reddit, and copies the pulled rows as CSV.

## Features

- Pulls the top 10 weekly threads from `r/shopify`.
- Reads comments sequentially to respect Reddit API rate limits.
- Caps collection at 100 comments per thread and 1,000 comments read total.
- Filters returned comments by optional comma-separated or newline-separated keywords.
- Shows a preview of the first 50 matching comments.
- Copies all returned comments as CSV through the clipboard.

## Prerequisites

- Node.js 22 or newer
- npm
- Reddit account with Devvit access
- A small test subreddit that you moderate
- Devvit CLI login

## Setup

Install dependencies:

```bash
npm install
```

Log in to Devvit:

```bash
npm run login
```

Run type checks, lint, and tests:

```bash
npm run type-check
npm run lint
npm run test
```

Build the app:

```bash
npm run build
```

## Local Playtest

Start a Devvit playtest:

```bash
npm run dev -- your_test_subreddit
```

You can also set your test subreddit in `devvit.json` under `dev.subreddit`, then run:

```bash
npm run dev
```

Devvit will install the app into the test subreddit and print a Reddit URL. Open that URL, create or open the custom post, then use the expanded view to pull comments.

## Keyword Filtering

Use the Keywords box in the app to filter returned comments. Enter keywords separated by commas or new lines:

```text
refund, checkout, inventory
```

When keywords are provided, the app still reads comments using the same API caps, then returns only comments whose body includes at least one keyword. Matching is case-insensitive.

## Deploy

Upload a version to Devvit:

```bash
npm run deploy
```

Publish for review:

```bash
npm run launch
```

## Project Structure

- `src/server/core/comments.ts`: Server-side Reddit post/comment puller and keyword matching.
- `src/server/trpc.ts`: tRPC API router.
- `src/client/game.tsx`: Expanded Reddit UI.
- `src/client/splash.tsx`: Inline Reddit entrypoint.
- `devvit.json`: Devvit app configuration.

## Privacy Notes

The app does not store Reddit credentials, GitHub credentials, OAuth tokens, cookies, or sessions in the repository. Reddit API calls run on the Devvit server side through `@devvit/web/server`, and the client only calls the app server through tRPC.
