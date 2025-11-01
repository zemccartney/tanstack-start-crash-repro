import {
  Navigate,
  Outlet,
  createFileRoute,
  redirect,
} from '@tanstack/react-router'
import { authQueryOptions, useAuthQuery } from '@/auth'

export const Route = createFileRoute('/_public_redir')({
  component: RedirectToAuthLayout,
  beforeLoad: async ({ context }) => {
    const data = await context.queryClient.getQueryData(
      authQueryOptions.queryKey,
    )

    if (data) {
      throw redirect({
        to: '/dashboard',
      })
    }
  },
})

function RedirectToAuthLayout() {
  const { data, isFetching, isPending } = useAuthQuery()

  // TODO not sure necessary to check both isFetching and isPending
  if (data && !(isFetching || isPending)) {
    return <Navigate to="/dashboard" />
  }

  return <Outlet />
}
