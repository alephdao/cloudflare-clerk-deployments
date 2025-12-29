import { verifyToken, createClerkClient } from '@clerk/backend'

export interface Env {
  CLERK_SECRET_KEY: string
}

// Email allowlist - the real security enforcement
const ALLOWED_EMAILS = ['philip.galebach@gmail.com']

// CORS headers - update origin for production
const corsHeaders = {
  'Access-Control-Allow-Origin': '*', // Update to your frontend URL in production
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
}

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeaders,
    },
  })
}

async function verifyAuth(request: Request, env: Env): Promise<string | null> {
  const authHeader = request.headers.get('Authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    return null
  }
  const token = authHeader.slice(7)

  try {
    // Verify token signature with Clerk
    const verified = await verifyToken(token, {
      secretKey: env.CLERK_SECRET_KEY,
    })
    const userId = verified.sub

    // Fetch user email from Clerk
    const clerk = createClerkClient({ secretKey: env.CLERK_SECRET_KEY })
    const user = await clerk.users.getUser(userId)
    const email = user.primaryEmailAddress?.emailAddress?.toLowerCase()

    if (!email) return null

    // Check email allowlist
    if (!ALLOWED_EMAILS.includes(email)) {
      console.error('Email not in allowlist:', email)
      return null
    }

    return userId
  } catch (error) {
    console.error('Auth verification failed:', error)
    return null
  }
}

async function handleProtectedEndpoint(request: Request, env: Env): Promise<Response> {
  const userId = await verifyAuth(request, env)
  if (!userId) {
    return jsonResponse({ error: 'Unauthorized' }, 401)
  }

  return jsonResponse({
    message: 'You have accessed protected data!',
    userId,
    timestamp: new Date().toISOString(),
  })
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    // Handle CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders })
    }

    const url = new URL(request.url)

    // Health check endpoint (public)
    if (url.pathname === '/api/health') {
      return jsonResponse({ status: 'ok' })
    }

    // Protected endpoint
    if (url.pathname === '/api/protected') {
      return handleProtectedEndpoint(request, env)
    }

    return jsonResponse({ error: 'Not Found' }, 404)
  },
}
