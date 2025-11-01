import { Link, createFileRoute, useParams } from '@tanstack/react-router'
import { useForm } from '@tanstack/react-form'
import { useState } from 'react'
import { z } from 'zod'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  IconButton,
  InputAdornment,
  Link as MuiLink,
  TextField,
  Typography,
} from '@mui/material'
import { Eye, EyeOff } from 'lucide-react'

import { CustomButtonLink } from '@/components/CustomButtonLink'
import { useResetPassword } from '@/auth'

const ROUTE_ID = '/_public_redir/reset/$token'

export const Route = createFileRoute(ROUTE_ID)({
  component: ResetPasswordConfirmPage,
})

const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(128, 'Password must be less than 128 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

function ResetPasswordConfirmPage() {
  const { token } = useParams({ from: ROUTE_ID })
  const resetPasswordMutation = useResetPassword()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)

  const form = useForm({
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
    onSubmit: async ({ value }) => {
      await resetPasswordMutation.mutateAsync({
        newPassword: value.password,
        token,
      })
      setIsSuccess(true)
      // Success - show success message
    },
    validators: {
      onChange: resetPasswordSchema,
    },
  })

  if (isSuccess) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          maxWidth: 450,
          mx: 'auto',
          mt: 8,
        }}
      >
        <Card sx={{ width: '100%' }}>
          <CardContent sx={{ p: 4, textAlign: 'center' }}>
            <Alert severity="success" sx={{ mb: 3 }}>
              Password reset successful!
            </Alert>

            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Your password has been successfully reset. You can now sign in
              with your new password.
            </Typography>

            <CustomButtonLink
              fullWidth
              variant="contained"
              size="large"
              to="/login"
              search={{ reset: true }}
            >
              Sign In
            </CustomButtonLink>
          </CardContent>
        </Card>
      </Box>
    )
  }

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        maxWidth: 450,
        mx: 'auto',
        mt: 8,
      }}
    >
      <Card sx={{ width: '100%' }}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h4" component="h1" gutterBottom align="center">
            Set New Password
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
            align="center"
            sx={{ mb: 3 }}
          >
            Please enter your new password below
          </Typography>

          {resetPasswordMutation.isError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {resetPasswordMutation.error.message ===
              'Invalid or expired token' ? (
                <>
                  This reset link is invalid or has expired.{' '}
                  <MuiLink component={Link} to="/reset-password">
                    Request a new one
                  </MuiLink>
                </>
              ) : (
                resetPasswordMutation.error.message ||
                'Failed to reset password'
              )}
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
              name="password"
              children={(field) => (
                <TextField
                  fullWidth
                  name={field.name}
                  label="New Password"
                  type={showPassword ? 'text' : 'password'}
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                  margin="normal"
                  required
                  autoComplete="new-password"
                  autoFocus
                  disabled={form.state.isSubmitting}
                  error={!!field.state.meta.errors.length}
                  helperText={field.state.meta.errors
                    .map((err) => err?.message)
                    .join(', ')}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowPassword(!showPassword)}
                            edge="end"
                            size="small"
                          >
                            {showPassword ? (
                              <EyeOff size={20} />
                            ) : (
                              <Eye size={20} />
                            )}
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
                />
              )}
            />

            <form.Field
              name="confirmPassword"
              children={(field) => (
                <TextField
                  fullWidth
                  name={field.name}
                  label="Confirm New Password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                  margin="normal"
                  required
                  autoComplete="new-password"
                  disabled={form.state.isSubmitting}
                  error={!!field.state.meta.errors.length}
                  helperText={field.state.meta.errors
                    .map((err) => err?.message)
                    .join(', ')}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() =>
                              setShowConfirmPassword(!showConfirmPassword)
                            }
                            edge="end"
                            size="small"
                          >
                            {showConfirmPassword ? (
                              <EyeOff size={20} />
                            ) : (
                              <Eye size={20} />
                            )}
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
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
                ? 'Resetting password...'
                : 'Reset Password'}
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  )
}
