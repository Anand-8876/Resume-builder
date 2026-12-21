import './globals.css'

export const metadata = {
  title: 'Resume Builder: ATS-friendly resumes, cover pages and cover letters',
  description:
    'Build a one-page, ATS-friendly resume in 5 templates, add a cover page and a matching cover letter, and check it against a job post. Free, private, runs in your browser.',
}

export const viewport = { themeColor: '#4f46e5' }

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-white font-sans text-slate-900">{children}</body>
    </html>
  )
}
