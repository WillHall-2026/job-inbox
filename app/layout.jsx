export const metadata = {
  title: 'Job Inbox',
  description: 'Parse, score, and push job listings to Notion',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
