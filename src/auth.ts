import { createServerFn } from '@tanstack/react-start'

import { createAuthClient } from 'better-auth/react'

import { getRequestHeaders } from '@tanstack/react-start-server'
import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import { auth } from '@/lib/auth'

export const authClient = createAuthClient()

export type Session = typeof authClient.$Infer.Session

// Copied pattern from https://github.com/TanStack/router/blob/main/examples/react/start-basic-auth/src/routes/__root.tsx
// We need to auth on the server so we have access to secure cookies
export const verifyAuth = createServerFn({ method: 'GET' }).handler(
  async () => {
    const headers = getRequestHeaders()
    const data = await auth.api.getSession({ headers })

    if (!data) {
      return null
    }

    return data
  },
)

export const authQueryOptions = queryOptions({
  queryKey: ['auth'],
  queryFn: verifyAuth,
  // TODO
  // I _think_ this means check auth status only every 60 seconds (vs. every usage of useQuery)
  // 1. need to test more thoroughly 2. need to test error handling
  staleTime: 60 * 1000,
})

export function useAuthQuery() {
  const result = useQuery(authQueryOptions)
  return result
}

// Types for Better Auth API
type LoginCredentials = {
  email: string
  password: string
}

type SignUpCredentials = {
  email: string
  password: string
  name: string
}

type ForgotPasswordCredentials = {
  email: string
  redirectTo?: string
}

type ResetPasswordCredentials = {
  newPassword: string
  token: string
}

/**
 * Hook for signing in with email/password
 * @returns Mutation with isPending, isError, error, mutate, mutateAsync
 */
export function useLogin() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (credentials: LoginCredentials) => {
      const response = await authClient.signIn.email({
        email: credentials.email,
        password: credentials.password,
      })

      if (response.error) {
        throw new Error(response.error.message || 'Failed to sign in')
      }

      return response
    },
    onSuccess: () => {
      // Invalidate and refetch auth query after successful login
      queryClient.invalidateQueries({ queryKey: authQueryOptions.queryKey })
    },
    onError: (error) => {
      console.error('Login error:', error)
    },
  })
}

/**
 * Hook for signing out
 * @returns Mutation with isPending, isError, error, mutate, mutateAsync
 */
export function useLogout() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      const response = await authClient.signOut()

      if (response.error) {
        throw new Error(response.error.message || 'Failed to sign out')
      }

      return response
    },
    onSuccess: () => {
      // Clear the auth cache after logout
      queryClient.setQueryData(authQueryOptions.queryKey, null)
      // Also invalidate to ensure fresh state
      queryClient.invalidateQueries({ queryKey: authQueryOptions.queryKey })
    },
  })
}

/**
 * Hook for signing up with email/password
 * @returns Mutation with isPending, isError, error, mutate, mutateAsync
 */
export function useSignUp() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (credentials: SignUpCredentials) => {
      const response = await authClient.signUp.email({
        email: credentials.email,
        password: credentials.password,
        name: credentials.name,
      })

      if (response.error) {
        throw new Error(response.error.message || 'Failed to sign up')
      }

      return response
    },
    onSuccess: () => {
      // Invalidate auth query after successful signup
      // User might be auto-logged in depending on your Better Auth config
      queryClient.invalidateQueries({ queryKey: authQueryOptions.queryKey })
    },
  })
}

/**
 * Hook for requesting password reset
 * @returns Mutation with isPending, isError, error, mutate, mutateAsync
 */
export function useForgotPassword() {
  return useMutation({
    mutationFn: async (credentials: ForgotPasswordCredentials) => {
      const response = await authClient.forgetPassword({
        email: credentials.email,
        redirectTo: credentials.redirectTo || '/reset',
      })

      if (response.error) {
        throw new Error(response.error.message || 'Failed to send reset email')
      }

      return response
    },
  })
}

/**
 * Hook for resetting password with token
 * @returns Mutation with isPending, isError, error, mutate, mutateAsync
 */
export function useResetPassword() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (credentials: ResetPasswordCredentials) => {
      const response = await authClient.resetPassword({
        newPassword: credentials.newPassword,
        token: credentials.token,
      })

      if (response.error) {
        throw new Error(response.error.message || 'Failed to reset password')
      }

      return response
    },
    onSuccess: () => {
      // Clear any existing auth state after password reset
      queryClient.setQueryData(authQueryOptions.queryKey, null)
      queryClient.invalidateQueries({ queryKey: authQueryOptions.queryKey })
    },
  })
}
