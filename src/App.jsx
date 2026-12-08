import { useEffect, useState } from 'react'
import { supabase, supabaseConfigError } from './supabaseClient.js'

function getErrorMessage(error) {
  return error instanceof Error ? error.message : 'An unexpected error occurred.'
}

function App() {
  const [tasks, setTasks] = useState([])
  const [newTask, setNewTask] = useState('')
  const [isLoading, setIsLoading] = useState(Boolean(supabase))
  const [isAdding, setIsAdding] = useState(false)
  const [deletingTaskId, setDeletingTaskId] = useState(null)
  const [error, setError] = useState(supabaseConfigError)

  useEffect(() => {
    if (!supabase) return

    async function fetchTasks() {
      try {
        const { data, error: fetchError } = await supabase
          .from('tasks')
          .select('id, created_at, title')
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
  }, [])

  async function addTask(event) {
    event.preventDefault()
    const title = newTask.trim()
    if (!title) return

    setIsAdding(true)
    setError('')

    try {
      const { data, error: insertError } = await supabase
        .from('tasks')
        .insert({ title })
        .select('id, created_at, title')
        .single()

      if (insertError) throw insertError
      setTasks((currentTasks) => [...currentTasks, data])
      setNewTask('')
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

  return (
    <div style={{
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
    }}>
      <div style={{
        width: '100%',
        maxWidth: '450px',
        backgroundColor: 'rgba(255, 255, 255, 0.92)',
        backdropFilter: 'blur(10px)',
        padding: '30px',
        borderRadius: '16px',
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.4)',
      }}>
        <h2 style={{ textAlign: 'center', color: '#1a1a2e', marginTop: 0, marginBottom: '20px' }}>
          My Daily Goals &amp; Tasks
        </h2>

        <form onSubmit={addTask} style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          <input
            type="text"
            value={newTask}
            onChange={(event) => setNewTask(event.target.value)}
            placeholder="Add a new goal..."
            aria-label="New task"
            disabled={!supabase}
            style={{
              flex: 1,
              minWidth: 0,
              padding: '12px',
              borderRadius: '8px',
              border: '1px solid #ccc',
              fontSize: '15px',
              outline: 'none',
            }}
          />
          <button
            type="submit"
            disabled={!supabase || isAdding || !newTask.trim()}
            style={{
              padding: '12px 20px',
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
            {tasks.map((task) => (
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
                <span style={{ fontWeight: '500', overflowWrap: 'anywhere' }}>{task.title}</span>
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
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default App
