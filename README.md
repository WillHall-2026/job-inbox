# Job Inbox

Parse, score, and push job listings from LinkedIn curators to your Notion pipeline and Gmail.

## Setup

1. Fork this repo or push to your own GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "Add New" > "Project"
4. Select your GitHub repo
5. Click "Deploy" (no env vars needed)

You'll get a URL like `yourname.vercel.app`.

## Usage

1. Paste a LinkedIn job curator post
2. Parse to extract roles
3. Score against your resume (fetches from Google Drive)
4. Review and exclude unwanted roles
5. Push to Notion + send digest email

All API calls go through your browser to Anthropic, Notion, Gmail, and Google Drive.

## Files

- `app/JobInbox.jsx` - Main component
- `app/page.jsx` - Next.js page
- `app/layout.jsx` - HTML layout
- `package.json` - Dependencies
- `next.config.js` - Next.js configuration
