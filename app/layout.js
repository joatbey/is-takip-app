import './globals.css'

export const metadata = {
  title: 'İş Takip Sistemi',
  description: 'Modern iş takip uygulaması',
}

export default function RootLayout({ children }) {
  return (
    <html lang="tr">
      <body className="antialiased">{children}</body>
    </html>
  )
}