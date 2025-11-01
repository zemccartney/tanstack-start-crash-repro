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
  IconButton,
  InputAdornment,
  Link as MuiLink,
  TextField,
  Typography,
} from '@mui/material'
import { Eye, EyeOff } from 'lucide-react'

import { useSignUp } from '@/auth'

const ROUTE_ID = '/_public_redir/signup'

export const Route = createFileRoute(ROUTE_ID)({
  component: SignUpPage,
})

const signupSchema = z
  .object({
    email: z.email('Please enter a valid email'),
    name: z
      .string()
      .min(2, 'Name must be at least 2 characters')
      .max(100, 'Name must be less than 100 characters'),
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

function SignUpPage() {
  const signUpMutation = useSignUp()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const form = useForm({
    defaultValues: {
      email: '',
      name: '',
      password: '',
      confirmPassword: '',
    },
    onSubmit: async ({ value }) => {
      await signUpMutation.mutateAsync({
        email: value.email,
        name: value.name,
        password: value.password,
      })
      // Success - Better Auth will handle redirect
    },
    validators: {
      onChange: signupSchema,
    },
  })

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        maxWidth: 450,
        mx: 'auto',
        mt: 4,
      }}
    >
      <Card sx={{ width: '100%' }}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h4" component="h1" gutterBottom align="center">
            Sign Up
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
            align="center"
            sx={{ mb: 3 }}
          >
            Create your account to get started
          </Typography>

          {signUpMutation.isError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {signUpMutation.error.message || 'Failed to sign up'}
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
              name="name"
              children={(field) => (
                <TextField
                  fullWidth
                  name={field.name}
                  label="Full Name"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                  margin="normal"
                  required
                  autoComplete="name"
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
                  label="Confirm Password"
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
              {form.state.isSubmitting ? 'Creating account...' : 'Sign Up'}
            </Button>

            <Typography variant="body2" align="center">
              Already have an account?{' '}
              <MuiLink
                component={Link}
                to="/login"
                sx={{ textDecoration: 'none' }}
              >
                Sign in
              </MuiLink>
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  )
}
