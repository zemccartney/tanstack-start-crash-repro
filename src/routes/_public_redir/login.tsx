import { Link, createFileRoute, useSearch } from '@tanstack/react-router'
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

import { useLogin } from '@/auth'

const ROUTE_ID = '/_public_redir/login'

export const Route = createFileRoute(ROUTE_ID)({
  component: LoginPage,
  validateSearch: z.object({
    reset: z.boolean().optional(),
    redirect: z.string().optional(),
  }),
})

const loginSchema = z.object({
  email: z.email('Please enter a valid email'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must be less than 128 characters'),
})

function LoginPage() {
  const search = useSearch({ from: ROUTE_ID })
  const loginMutation = useLogin()
  const [showPassword, setShowPassword] = useState(false)

  const form = useForm({
    defaultValues: {
      email: '',
      password: '',
    },
    onSubmit: async ({ value }) => {
      // Using mutateAsync to let form handle the loading state
      await loginMutation.mutateAsync({
        email: value.email,
        password: value.password,
      })
      // Success - routing will handle redirect
    },
    validators: {
      onSubmit: loginSchema,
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
            Sign In
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
            align="center"
            sx={{ mb: 3 }}
          >
            Welcome back! Please sign in to your account
          </Typography>

          {search.reset && (
            <Alert severity="success" sx={{ mb: 2 }}>
              Password reset successful! Please sign in with your new password.
            </Alert>
          )}

          {loginMutation.isError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {loginMutation.error.message || 'Failed to sign in'}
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

            <form.Field
              name="password"
              children={(field) => (
                <TextField
                  fullWidth
                  name={field.name}
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                  margin="normal"
                  required
                  autoComplete="current-password"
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

            <Box
              sx={{
                display: 'flex',
                justifyContent: 'flex-end',
                alignItems: 'center',
                mt: 1,
              }}
            >
              <MuiLink
                component={Link}
                to="/reset-password"
                variant="body2"
                sx={{ textDecoration: 'none' }}
              >
                Forgot password?
              </MuiLink>
            </Box>

            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              sx={{ mt: 3, mb: 2 }}
              disabled={form.state.isSubmitting || !form.state.isValid}
            >
              {form.state.isSubmitting ? 'Signing in...' : 'Sign In'}
            </Button>

            <Typography variant="body2" align="center">
              Don't have an account?{' '}
              <MuiLink
                component={Link}
                to="/signup"
                sx={{ textDecoration: 'none' }}
              >
                Sign up
              </MuiLink>
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  )
}
