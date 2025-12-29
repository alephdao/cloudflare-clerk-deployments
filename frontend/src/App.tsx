import { useEffect } from 'react'
import { SignInButton, SignedIn, SignedOut, useAuth, useUser, UserButton } from '@clerk/clerk-react'
import { setGetToken } from './api'
import './App.css'

// Email allowlist for authorization (also enforced on backend)
const ALLOWED_EMAILS = ['philip.galebach@gmail.com']

function AuthenticatedApp() {
  const { getToken } = useAuth()
  const { user, isLoaded } = useUser()

  useEffect(() => {
    setGetToken(getToken)
  }, [getToken])

  if (!isLoaded) return <div className="loading">Loading...</div>

  const userEmail = user?.primaryEmailAddress?.emailAddress?.toLowerCase()
  if (!ALLOWED_EMAILS.includes(userEmail || '')) {
    return (
      <div className="access-denied">
        <h1>Access Denied</h1>
        <p>Email not authorized: {userEmail}</p>
        <UserButton afterSignOutUrl="/" />
      </div>
    )
  }

  return (
    <div className="app">
      <header className="header">
        <h1>Cloudflare + Clerk Demo</h1>
        <div className="user-info">
          <span>Welcome, {user?.firstName || userEmail}</span>
          <UserButton afterSignOutUrl="/" />
        </div>
      </header>
      <main className="main">
        <div className="card">
          <h2>You're authenticated!</h2>
          <p>Email: {userEmail}</p>
          <p>This content is protected by Clerk authentication.</p>
        </div>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <>
      <SignedOut>
        <div className="sign-in-container">
          <h1>Cloudflare + Clerk Demo</h1>
          <p>Sign in to access the application</p>
          <SignInButton mode="modal">
            <button className="sign-in-button">Sign In</button>
          </SignInButton>
        </div>
      </SignedOut>
      <SignedIn>
        <AuthenticatedApp />
      </SignedIn>
    </>
  )
}
