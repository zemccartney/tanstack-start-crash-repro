import { createFileRoute } from '@tanstack/react-router'
import {
  Box,
  Card,
  CardContent,
  Chip,
  Grid,
  List,
  ListItem,
  ListItemText,
  Paper,
  Typography,
} from '@mui/material'
import { Activity, Calendar, CheckCircle, Mail } from 'lucide-react'

import type { Session } from '@/auth'
import { useAuthQuery } from '@/auth'

const ROUTE_ID = '/_private/dashboard/'

// Route definition
export const Route = createFileRoute(ROUTE_ID)({
  component: DashboardPage,
})

function DashboardPage() {
  const { data } = useAuthQuery()
  // TODO Better way to inform typescript of guarantee established in _private.tsx? i.e. that only get here is user data is set?  (is that true?
  // I believe that since prefetched, isPending will always be false on the frontend (tho isFetching might be true?)
  // Then, if error... I don't know... would need to evaluate error handling)
  const { user } = data as Session

  const statsCards = [
    {
      title: 'Account Status',
      value: user.emailVerified ? 'Verified' : 'Unverified',
      icon: CheckCircle,
      color: user.emailVerified ? 'success.main' : 'warning.main',
    },
    {
      title: 'Email',
      value: user.email || 'N/A',
      icon: Mail,
      color: 'primary.main',
    },
    {
      title: 'Member Since',
      value: new Date(user.createdAt).toLocaleDateString(),
      icon: Calendar,
      color: 'info.main',
    },
    {
      title: 'Last Active',
      value: 'Just now',
      icon: Activity,
      color: 'secondary.main',
    },
  ]

  const recentActivity = [
    { action: 'Signed in', time: 'Just now', status: 'success' },
    {
      action: 'Email verified',
      time: user.emailVerified ? 'Completed' : 'Pending',
      status: user.emailVerified ? 'success' : 'warning',
    },
    {
      action: 'Profile created',
      time: new Date(user.createdAt).toLocaleDateString(),
      status: 'info',
    },
  ]

  return (
    <Box sx={{ py: 3 }}>
      <Typography variant="h4" gutterBottom>
        Welcome back, {user.name}!
      </Typography>

      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Here's an overview of your account activity
      </Typography>

      <Grid container spacing={3}>
        {/* Stats Cards */}
        {statsCards.map((card, index) => {
          const Icon = card.icon
          return (
            <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Icon size={24} color={card.color} />
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ ml: 1 }}
                    >
                      {card.title}
                    </Typography>
                  </Box>
                  <Typography variant="h6" sx={{ color: card.color }}>
                    {card.value}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          )
        })}

        {/* Recent Activity */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Recent Activity
            </Typography>
            <List>
              {recentActivity.map((activity, index) => (
                <ListItem
                  key={index}
                  divider={index < recentActivity.length - 1}
                >
                  <ListItemText
                    primary={activity.action}
                    secondary={activity.time}
                  />
                  <Chip
                    label={activity.status}
                    color={activity.status as any}
                    size="small"
                    variant="outlined"
                  />
                </ListItem>
              ))}
            </List>
          </Paper>
        </Grid>

        {/* Quick Actions */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Account Information
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Name
              </Typography>
              <Typography variant="body1" gutterBottom>
                {user.name}
              </Typography>

              <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                Email
              </Typography>
              <Typography variant="body1" gutterBottom>
                {user.email}
              </Typography>

              <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                Account ID
              </Typography>
              <Typography
                variant="body1"
                sx={{ fontFamily: 'monospace', fontSize: '0.9rem' }}
              >
                {user.id}
              </Typography>
            </Box>
          </Paper>
        </Grid>

        {/* Welcome Card */}
        <Grid size={{ xs: 12 }}>
          <Card sx={{ bgcolor: 'primary.main', color: 'primary.contrastText' }}>
            <CardContent sx={{ py: 4, textAlign: 'center' }}>
              <Typography variant="h5" gutterBottom>
                Your account is all set up!
              </Typography>
              <Typography variant="body1">
                You can now access all features of the application. Explore the
                menu to manage your profile and settings.
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}
