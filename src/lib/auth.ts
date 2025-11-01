import { betterAuth } from 'better-auth'
import { reactStartCookies } from 'better-auth/react-start'
import { Pool } from 'pg'

import { env } from '@/env/server'
import { resend } from '@/server/email'

export const auth = betterAuth({
  database: new Pool({
    connectionString: env.DATABASE_URL,
  }),
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
    // Password requirements
    minPasswordLength: 8,
    maxPasswordLength: 128,
    // Password reset
    sendResetPassword: async ({ user, token, url }) => {
      // TODO unclear if I had to do this; url parameter is the url of the API endpoint, but with a redirect to /reset (initiator of the call?)
      const resetUrl = `${env.BETTER_AUTH_URL}/reset/${token}`
      const { error } = await resend.emails.send({
        to: user.email,
        from: 'onboarding@resend.dev',
        subject: 'Reset your password',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2>Password Reset Request</h2>
            <p>You requested to reset your password. Click the link below to proceed:</p>
            <a href="${resetUrl}" style="display: inline-block; padding: 10px 20px; background-color: #2196F3; color: white; text-decoration: none; border-radius: 5px;">Reset Password</a>
            <p>Or copy and paste this link in your browser:</p>
            <p>${resetUrl}</p>
            <p>If you didn't request this, please ignore this email.</p>
            <p>This link will expire in 1 hour.</p>
          </div>
        `,
        text: `Reset your password by visiting: ${resetUrl}`,
      })

      if (error) {
        console.log(error)
        throw new Error('Email failed to send')
      }
    },
    onPasswordReset: async ({ user }) => {
      console.log(`Password for user ${user.email} has been reset.`)
      // Optionally send confirmation email
      await resend.emails.send({
        to: user.email,
        from: 'onboarding@resend.dev',
        subject: 'Password changed successfully',
        text: 'Your password has been successfully changed. If you did not make this change, please contact support immediately.',
      })
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAgeOnUse: true, // Extend session on activity
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5, // 5 minutes cache
    },
  },
  /* 
  
  Not bothering with this right now; added by robot; unclear if actually useful / how best to test

  rateLimit: {
    // Rate limiting for auth endpoints
    window: 60, // 1 minute
    max: 5, // 5 attempts per minute
    customRules: {
      '/api/auth/sign-in': {
        window: 60 * 15, // 15 minutes
        max: 5, // 5 attempts per 15 minutes
      },
      '/api/auth/sign-up': {
        window: 60 * 60, // 1 hour
        max: 3, // 3 signups per hour
      },
      '/api/auth/forgot-password': {
        window: 60 * 60, // 1 hour
        max: 3, // 3 reset attempts per hour
      },
    },
  },
  */

  plugins: [reactStartCookies()],
})
