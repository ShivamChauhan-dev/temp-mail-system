# Temporary Mail System

A modern temporary email system built with Next.js 14 and powered by testmail.app.

## Features

- 📧 Generate temporary email addresses instantly
- 📬 Real-time inbox with auto-reload every 10 seconds
- 🔄 Manual reload button for instant updates
- 📋 One-click email address copying
- 📄 View email content (HTML and text)
- 🎨 Beautiful, responsive UI with Tailwind CSS

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure TestMail.app

1. Go to [testmail.app](https://testmail.app/console/) and log in to your account
2. Get your **API Key** and **Namespace** from the console
3. Open the `.env.local` file in the root directory and add your credentials:

```env
TESTMAIL_API_KEY=your_api_key_here
TESTMAIL_NAMESPACE=your_namespace_here
```

Replace `your_api_key_here` and `your_namespace_here` with your actual credentials.

### 3. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## How to Use

1. **Generate Email**: Click the "Generate New Email" button to create a temporary email address
2. **Copy Email**: Use the copy button to copy the email address to your clipboard
3. **View Inbox**: Wait for emails to arrive (auto-refreshes every 10 seconds)
4. **Reload Manually**: Click the "Reload" button to fetch new messages instantly
5. **Read Emails**: Click on any email in the inbox to view its content

## API Routes

- `POST /api/generate-email` - Generate a new temporary email address
- `GET /api/inbox/[tag]` - Fetch all emails for a specific tag
- `GET /api/message/[tag]/[messageId]` - Get a specific email message

## Tech Stack

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Axios** - HTTP client for API calls
- **TestMail.app** - Temporary email service

## Project Structure

```
├── app/
│   ├── api/
│   │   ├── generate-email/
│   │   │   └── route.ts        # Generate email endpoint
│   │   ├── inbox/[tag]/
│   │   │   └── route.ts        # Inbox endpoint
│   │   └── message/[tag]/[messageId]/
│   │       └── route.ts        # Message detail endpoint
│   ├── page.tsx                # Main page with UI
│   ├── layout.tsx              # Root layout
│   └── globals.css             # Global styles
├── .env.local                  # Environment variables
└── package.json
```

## Notes

- Emails are stored temporarily and will expire based on testmail.app's retention policy
- The inbox auto-refreshes every 10 seconds to check for new messages
- All emails are displayed in reverse chronological order (newest first)

## License

MIT

