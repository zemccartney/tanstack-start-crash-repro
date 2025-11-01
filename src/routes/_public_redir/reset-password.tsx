import { Link, createFileRoute } from '@tanstack/react-router'
import { useForm } from '@tanstack/react-form'
import { useState } from 'react'
import { z } from 'zod'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Link as MuiLink,
  TextField,
  Typography,
} from '@mui/material'

import { useForgotPassword } from '@/auth'

const ROUTE_ID = '/_public_redir/reset-password'

export const Route = createFileRoute(ROUTE_ID)({
  component: ResetPasswordPage,
})

const forgotPasswordSchema = z.object({
  email: z.email('Please enter a valid email'),
})

function ResetPasswordPage() {
  const forgotPasswordMutation = useForgotPassword()
  const [submittedEmail, setSubmittedEmail] = useState('')

  const form = useForm({
    defaultValues: {
      email: '',
    },
    onSubmit: async ({ value }) => {
      await forgotPasswordMutation.mutateAsync({
        email: value.email,
        redirectTo: '/reset',
      })
      setSubmittedEmail(value.email)
      // Success - show success message
    },
    validators: {
      onSubmit: forgotPasswordSchema,
    },
  })

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        maxWidth: 400,
        mx: 'auto',
        mt: 8,
      }}
    >
      <Card sx={{ width: '100%' }}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h4" component="h1" gutterBottom align="center">
            Reset Password
          </Typography>

          {!form.state.isSubmitted ? (
            <>
              <Typography
                variant="body2"
                color="text.secondary"
                align="center"
                sx={{ mb: 3 }}
              >
                Enter your email address and we'll send you instructions to
                reset your password
              </Typography>

              {forgotPasswordMutation.isError && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {forgotPasswordMutation.error.message ||
                    'Failed to send reset email'}
                </Alert>
              )}

              <Box
                component="form"
                onSubmit={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  form.handleSubmit()
                }}
              >
                <form.Field
                  name="email"
                  children={(field) => (
                    <TextField
                      fullWidth
                      name={field.name}
                      label="Email"
                      type="email"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                      margin="normal"
                      required
                      autoComplete="email"
                      autoFocus
                      disabled={form.state.isSubmitting}
                      error={!!field.state.meta.errors.length}
                      helperText={field.state.meta.errors
                        .map((err) => err?.message)
                        .join(', ')}
                    />
                  )}
                />

                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  size="large"
                  sx={{ mt: 3, mb: 2 }}
                  disabled={form.state.isSubmitting || !form.state.isValid}
                >
                  {form.state.isSubmitting
                    ? 'Sending...'
                    : 'Send Reset Instructions'}
                </Button>

                <Typography variant="body2" align="center">
                  Remember your password?{' '}
                  <MuiLink
                    component={Link}
                    to="/login"
                    sx={{ textDecoration: 'none' }}
                  >
                    Sign in
                  </MuiLink>
                </Typography>
              </Box>
            </>
          ) : (
            <>
              <Alert severity="success" sx={{ mb: 3 }}>
                Password reset instructions sent!
              </Alert>

              <Typography
                variant="body2"
                color="text.secondary"
                align="center"
                sx={{ mb: 3 }}
              >
                We've sent password reset instructions to{' '}
                <strong>{submittedEmail}</strong>. Please check your email and
                follow the link to reset your password.
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                align="center"
                sx={{ mb: 2 }}
              >
                Didn't receive the email? Check your spam folder or{' '}
                <MuiLink
                  component="button"
                  onClick={() => {
                    form.reset()
                    forgotPasswordMutation.reset()
                    setSubmittedEmail('')
                  }}
                  sx={{ textDecoration: 'none', cursor: 'pointer' }}
                >
                  try again
                </MuiLink>
              </Typography>

              <Button
                fullWidth
                variant="outlined"
                size="large"
                component={Link}
                to="/login"
                sx={{ mt: 2 }}
              >
                Back to Sign In
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </Box>
  )
}
