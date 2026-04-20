import { SignUp } from '@clerk/nextjs'

export default function SignUpPage() {
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg)' }}>
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="font-display text-4xl font-semibold text-white">
            Invest<span style={{ color: 'var(--brand-light)' }}>It</span>
          </h1>
          <p style={{ color: 'var(--text-muted)' }} className="mt-2">Create your account</p>
        </div>
        <SignUp />
      </div>
    </div>
  )
}
