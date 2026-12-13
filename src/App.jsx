import { useEffect, useState } from 'react'
import { supabase, supabaseConfigError } from './supabaseClient.js'

function getErrorMessage(error) {
  return error instanceof Error ? error.message : 'An unexpected error occurred.'
}

function formatDueDate(dateString) {
  if (!dateString) return null
  const [year, month, day] = dateString.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function isOverdue(dateString) {
  if (!dateString) return false
  const [year, month, day] = dateString.split('-').map(Number)
  const due = new Date(year, month - 1, day)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return due < today
}

function App() {
  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(Boolean(supabase))
  const [isSignUp, setIsSignUp] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authSubmitting, setAuthSubmitting] = useState(false)
  const [authMessage, setAuthMessage] = useState('')

  const [tasks, setTasks] = useState([])
  const [newTask, setNewTask] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isAdding, setIsAdding] = useState(false)
  const [deletingTaskId, setDeletingTaskId] = useState(null)
  const [error, setError] = useState(supabaseConfigError)

  useEffect(() => {
    if (!supabase) return

    supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
      setSession(currentSession)
      setAuthLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
      setAuthLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!supabase || !session) {
      setTasks([])
      return
    }

    async function fetchTasks() {
      setIsLoading(true)
      setError('')
      try {
        const { data, error: fetchError } = await supabase
          .from('tasks')
          .select('id, created_at, title, due_date')
          .order('created_at', { ascending: true })

        if (fetchError) throw fetchError
        setTasks(data)
      } catch (fetchError) {
        setError(getErrorMessage(fetchError))
      } finally {
        setIsLoading(false)
      }
    }

    fetchTasks()
  }, [session])

  async function handleAuth(event) {
    event.preventDefault()
    if (!supabase) return

    setAuthSubmitting(true)
    setError('')
    setAuthMessage('')

    try {
      if (isSignUp) {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        })
        if (signUpError) throw signUpError
        if (!data.session) {
          setAuthMessage('Account created! Please check your email or sign in.')
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        })
        if (signInError) throw signInError
      }
    } catch (authErr) {
      setError(getErrorMessage(authErr))
    } finally {
      setAuthSubmitting(false)
    }
  }

  async function handleLogout() {
    if (!supabase) return
    await supabase.auth.signOut()
    setEmail('')
    setPassword('')
    setError('')
  }

  async function addTask(event) {
    event.preventDefault()
    const title = newTask.trim()
    if (!title || !session) return

    setIsAdding(true)
    setError('')

    try {
      const { data, error: insertError } = await supabase
        .from('tasks')
        .insert({
          title,
          due_date: dueDate || null,
          user_id: session.user.id,
        })
        .select('id, created_at, title, due_date')
        .single()

      if (insertError) throw insertError
      setTasks((currentTasks) => [...currentTasks, data])
      setNewTask('')
      setDueDate('')
    } catch (insertError) {
      setError(getErrorMessage(insertError))
    } finally {
      setIsAdding(false)
    }
  }

  async function deleteTask(taskId) {
    setDeletingTaskId(taskId)
    setError('')

    try {
      const { error: deleteError } = await supabase
        .from('tasks')
        .delete()
        .eq('id', taskId)

      if (deleteError) throw deleteError
      setTasks((currentTasks) => currentTasks.filter((task) => task.id !== taskId))
    } catch (deleteError) {
      setError(getErrorMessage(deleteError))
    } finally {
      setDeletingTaskId(null)
    }
  }

  const pageBackground = {
    minHeight: '100vh',
    width: '100vw',
    backgroundImage: "url('https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1920&q=80')",
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    margin: 0,
    padding: '20px',
    boxSizing: 'border-box',
  }

  const cardStyle = {
    width: '100%',
    maxWidth: '480px',
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    backdropFilter: 'blur(10px)',
    padding: '30px',
    borderRadius: '16px',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.4)',
  }

  if (authLoading) {
    return (
      <div style={pageBackground}>
        <div style={cardStyle}>
          <p style={{ textAlign: 'center', color: '#334155', margin: 0 }}>Loading...</p>
        </div>
      </div>
    )
  }

  if (!session) {
    return (
      <div style={pageBackground}>
        <div style={cardStyle}>
          <h2 style={{ textAlign: 'center', color: '#1a1a2e', marginTop: 0, marginBottom: '8px' }}>
            {isSignUp ? 'Create an Account' : 'Welcome Back'}
          </h2>
          <p style={{ textAlign: 'center', color: '#64748b', fontSize: '14px', marginTop: 0, marginBottom: '24px' }}>
            {isSignUp ? 'Sign up to manage your private daily tasks' : 'Sign in to access your private tasks'}
          </p>

          <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              style={{
                padding: '12px',
                borderRadius: '8px',
                border: '1px solid #ccc',
                fontSize: '15px',
                outline: 'none',
              }}
            />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (min 6 characters)"
              style={{
                padding: '12px',
                borderRadius: '8px',
                border: '1px solid #ccc',
                fontSize: '15px',
                outline: 'none',
              }}
            />
            <button
              type="submit"
              disabled={!supabase || authSubmitting}
              style={{
                padding: '12px',
                backgroundColor: '#2563eb',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontWeight: 'bold',
                fontSize: '15px',
                cursor: !supabase || authSubmitting ? 'not-allowed' : 'pointer',
                opacity: !supabase || authSubmitting ? 0.7 : 1,
                marginTop: '4px',
              }}
            >
              {authSubmitting ? 'Please wait...' : isSignUp ? 'Sign Up' : 'Sign In'}
            </button>
          </form>

          {error && (
            <p role="alert" style={{ color: '#b91c1c', marginTop: '14px', marginBottom: 0, fontSize: '14px', textAlign: 'center' }}>
              {error}
            </p>
          )}

          {authMessage && (
            <p style={{ color: '#15803d', marginTop: '14px', marginBottom: 0, fontSize: '14px', textAlign: 'center' }}>
              {authMessage}
            </p>
          )}

          <p style={{ textAlign: 'center', marginTop: '20px', marginBottom: 0, fontSize: '14px', color: '#475569' }}>
            {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              type="button"
              onClick={() => {
                setIsSignUp(!isSignUp)
                setError('')
                setAuthMessage('')
              }}
              style={{
                background: 'none',
                border: 'none',
                color: '#2563eb',
                fontWeight: 'bold',
                cursor: 'pointer',
                padding: 0,
                textDecoration: 'underline',
              }}
            >
              {isSignUp ? 'Sign In' : 'Sign Up'}
            </button>
          </p>
        </div>
      </div>
    )
  }

  return (
    <div style={pageBackground}>
      <div style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {session.user.email}
          </span>
          <button
            type="button"
            onClick={handleLogout}
            style={{
              backgroundColor: '#e2e8f0',
              color: '#334155',
              border: 'none',
              padding: '5px 10px',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: '600',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            Logout
          </button>
        </div>

        <h2 style={{ textAlign: 'center', color: '#1a1a2e', marginTop: 0, marginBottom: '20px' }}>
          My Daily Goals &amp; Tasks
        </h2>

        <form onSubmit={addTask} style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
          <input
            type="text"
            value={newTask}
            onChange={(event) => setNewTask(event.target.value)}
            placeholder="Add a new goal..."
            aria-label="New task"
            disabled={!supabase}
            style={{
              width: '100%',
              boxSizing: 'border-box',
              padding: '12px',
              borderRadius: '8px',
              border: '1px solid #ccc',
              fontSize: '15px',
              outline: 'none',
            }}
          />
          <div style={{ display: 'flex', gap: '10px' }}>
            <input
              type="date"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
              aria-label="Due date"
              disabled={!supabase}
              style={{
                flex: 1,
                minWidth: 0,
                padding: '10px 12px',
                borderRadius: '8px',
                border: '1px solid #ccc',
                fontSize: '14px',
                color: dueDate ? '#1e293b' : '#64748b',
                outline: 'none',
                backgroundColor: 'white',
              }}
            />
            <button
              type="submit"
              disabled={!supabase || isAdding || !newTask.trim()}
              style={{
                padding: '10px 24px',
                backgroundColor: '#2563eb',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontWeight: 'bold',
                cursor: !supabase || isAdding || !newTask.trim() ? 'not-allowed' : 'pointer',
                opacity: !supabase || isAdding || !newTask.trim() ? 0.7 : 1,
              }}
            >
              {isAdding ? 'Adding...' : 'Add'}
            </button>
          </div>
        </form>

        {error && (
          <p role="alert" style={{ color: '#b91c1c', marginBottom: '16px', fontSize: '14px' }}>
            Could not update tasks: {error}
          </p>
        )}

        {isLoading ? (
          <p role="status" style={{ color: '#334155' }}>Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <p style={{ color: '#334155' }}>No tasks yet. Add one to get started.</p>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {tasks.map((task) => {
              const overdue = isOverdue(task.due_date)
              return (
                <li key={task.id} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px',
                  marginBottom: '8px',
                  backgroundColor: '#f8fafc',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                  color: '#334155',
                }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0 }}>
                    <span style={{ fontWeight: '500', overflowWrap: 'anywhere' }}>{task.title}</span>
                    {task.due_date && (
                      <span style={{
                        fontSize: '12px',
                        color: overdue ? '#dc2626' : '#64748b',
                        fontWeight: overdue ? '600' : '400',
                      }}>
                        📅 {formatDueDate(task.due_date)} {overdue ? '(Overdue)' : ''}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteTask(task.id)}
                    disabled={!supabase || deletingTaskId !== null}
                    style={{
                      flexShrink: 0,
                      backgroundColor: '#ef4444',
                      color: 'white',
                      border: 'none',
                      padding: '6px 12px',
                      borderRadius: '6px',
                      cursor: !supabase || deletingTaskId !== null ? 'not-allowed' : 'pointer',
                      fontSize: '13px',
                      opacity: !supabase || deletingTaskId !== null ? 0.7 : 1,
                    }}
                  >
                    {deletingTaskId === task.id ? 'Deleting...' : 'Delete'}
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}

export default App