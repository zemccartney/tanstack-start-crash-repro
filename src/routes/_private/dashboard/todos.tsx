import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Container,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Paper,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material'
import { Delete, Edit, Save, Undo } from 'lucide-react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useTRPC } from '@/integrations/trpc/react'

export const Route = createFileRoute('/_private/dashboard/todos')({
  component: TodosPage,
})

function TodosPage() {
  const [activeTab, setActiveTab] = useState(0)
  const [newTodoTitle, setNewTodoTitle] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editTitle, setEditTitle] = useState('')

  const trpc = useTRPC()

  const {
    data: todos,
    isLoading,
    refetch,
  } = useQuery(
    trpc.todos.list.queryOptions({
      status: activeTab === 0 ? 'todo' : 'complete',
    }),
  )

  const { mutate: addTodo, isPending: isAddingTodo } = useMutation({
    ...trpc.todos.create.mutationOptions(),
    onSuccess: () => {
      refetch()
      setNewTodoTitle('')
    },
  })

  const { mutateAsync: toggleTodo, isPending: isTogglingTodo } = useMutation({
    ...trpc.todos.toggle.mutationOptions(),
    onSuccess: () => {
      refetch()
    },
  })

  const { mutateAsync: updateTodo, isPending: isUpdatingTodo } = useMutation({
    ...trpc.todos.update.mutationOptions(),
    onSuccess: () => {
      refetch()
      setEditingId(null)
      setEditTitle('')
    },
  })

  const { mutateAsync: deleteTodo, isPending: isDeletingTodo } = useMutation({
    ...trpc.todos.delete.mutationOptions(),
    onSuccess: () => {
      refetch()
    },
  })

  const handleAddTodo = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTodoTitle.trim()) return
    addTodo({ title: newTodoTitle.trim() })
  }

  const handleToggleTodo = async (id: number) => {
    await toggleTodo({ id })
  }

  const handleStartEdit = (id: number, currentTitle: string) => {
    setEditingId(id)
    setEditTitle(currentTitle)
  }

  const handleSaveEdit = async () => {
    if (!editTitle.trim() || editingId === null) return
    await updateTodo({
      id: editingId,
      title: editTitle.trim(),
    })
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setEditTitle('')
  }

  const handleDelete = async (id: number) => {
    await deleteTodo({ id })
  }

  if (isLoading) {
    return (
      <Container maxWidth="md">
        <Box display="flex" justifyContent="center" mt={4}>
          <CircularProgress />
        </Box>
      </Container>
    )
  }

  return (
    <Container maxWidth="md">
      <Box py={4}>
        <Typography variant="h4" gutterBottom>
          My Todos
        </Typography>

        {/* Add new todo form */}
        <Paper sx={{ p: 2, mb: 3 }}>
          <form onSubmit={handleAddTodo}>
            <Stack direction="row" spacing={2}>
              <TextField
                fullWidth
                placeholder="Add a new todo..."
                value={newTodoTitle}
                onChange={(e) => setNewTodoTitle(e.target.value)}
                disabled={isAddingTodo}
                size="small"
              />
              <Button
                type="submit"
                variant="contained"
                disabled={isAddingTodo || !newTodoTitle.trim()}
              >
                Add
              </Button>
            </Stack>
          </form>
        </Paper>

        {/* Tabs for active/completed */}
        <Paper sx={{ mb: 2 }}>
          <Tabs
            value={activeTab}
            onChange={(_, newValue) => setActiveTab(newValue)}
          >
            <Tab label="Active" />
            <Tab label="Completed" />
          </Tabs>
        </Paper>

        {/* Todos list */}
        <Paper>
          <List>
            {todos && todos.length > 0 ? (
              todos.map((todo) => (
                <ListItem
                  key={todo.id}
                  divider
                  secondaryAction={
                    <Stack direction="row" spacing={1}>
                      {editingId === todo.id ? (
                        <>
                          <IconButton
                            size="small"
                            onClick={handleSaveEdit}
                            disabled={isUpdatingTodo}
                          >
                            <Save />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={handleCancelEdit}
                            disabled={isUpdatingTodo}
                          >
                            <Undo />
                          </IconButton>
                        </>
                      ) : (
                        <>
                          <IconButton
                            size="small"
                            onClick={() => handleStartEdit(todo.id, todo.title)}
                          >
                            <Edit />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => handleDelete(todo.id)}
                            disabled={isDeletingTodo}
                            color="error"
                          >
                            <Delete />
                          </IconButton>
                        </>
                      )}
                    </Stack>
                  }
                >
                  <Checkbox
                    edge="start"
                    checked={todo.status === 'complete'}
                    onChange={() => handleToggleTodo(todo.id)}
                    disabled={isTogglingTodo}
                  />
                  {editingId === todo.id ? (
                    <TextField
                      fullWidth
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      size="small"
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          handleSaveEdit()
                        } else if (e.key === 'Escape') {
                          handleCancelEdit()
                        }
                      }}
                    />
                  ) : (
                    <ListItemText
                      primary={todo.title}
                      sx={{
                        textDecoration:
                          todo.status === 'complete' ? 'line-through' : 'none',
                        opacity: todo.status === 'complete' ? 0.6 : 1,
                      }}
                    />
                  )}
                </ListItem>
              ))
            ) : (
              <ListItem>
                <ListItemText
                  primary={
                    activeTab === 0
                      ? 'No active todos. Add one above!'
                      : 'No completed todos yet.'
                  }
                  sx={{ textAlign: 'center', color: 'text.secondary' }}
                />
              </ListItem>
            )}
          </List>
        </Paper>
      </Box>
    </Container>
  )
}
