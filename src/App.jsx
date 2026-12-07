import { useState } from 'react'

function App() {
  const [tasks, setTasks] = useState([
    "Learn React Basics",
    "Practice IP Subnetting"
  ]);
  const [newTask, setNewTask] = useState("");

  // අලුත් Task එකක් එකතු කරන Function එක
  const addTask = (e) => {
    e.preventDefault();
    if (newTask.trim() === "") return;
    setTasks([...tasks, newTask]);
    setNewTask("");
  };

  // Task එකක් Delete කරන Function එක
  const deleteTask = (indexToDelete) => {
    setTasks(tasks.filter((_, index) => index !== indexToDelete));
  };

  return (
    // මුළු Screen එකටම Background Photo එකක් දාන කොටස
    <div style={{
      minHeight: "100vh",
      width: "100vw",
      backgroundImage: "url('https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1920&q=80')",
      backgroundSize: "cover",
      backgroundPosition: "center",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      margin: 0,
      padding: "20px",
      boxSizing: "border-box"
    }}>
      
      {/* මැද තියෙන ලස්සන Card එක */}
      <div style={{
        width: "100%",
        maxWidth: "450px",
        backgroundColor: "rgba(255, 255, 255, 0.92)", // පොඩි විනිවිද පෙනෙන ගතියක්
        backdropFilter: "blur(10px)",
        padding: "30px",
        borderRadius: "16px",
        boxShadow: "0 10px 30px rgba(0, 0, 0, 0.4)"
      }}>
        
        {/* ඔයාට ඕන විදිහට වෙනස් කරගන්න පුළුවන් Title එක */}
        <h2 style={{ textAlign: "center", color: "#1a1a2e", marginTop: 0, marginBottom: "20px" }}>
          My Daily Goals & Tasks
        </h2>
        
        {/* Task එකතු කරන Form එක */}
        <form onSubmit={addTask} style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
          <input 
            type="text" 
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="Add a new goal..."
            style={{
              flex: 1,
              padding: "12px",
              borderRadius: "8px",
              border: "1px solid #ccc",
              fontSize: "15px",
              outline: "none"
            }}
          />
          <button type="submit" style={{
            padding: "12px 20px",
            backgroundColor: "#2563eb",
            color: "white",
            border: "none",
            borderRadius: "8px",
            fontWeight: "bold",
            cursor: "pointer"
          }}>
            Add
          </button>
        </form>

        {/* Tasks ලිස්ට් එක */}
        <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {tasks.map((task, index) => (
            <li key={index} style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "12px",
              marginBottom: "8px",
              backgroundColor: "#f8fafc",
              borderRadius: "8px",
              border: "1px solid #e2e8f0",
              color: "#334155"
            }}>
              <span style={{ fontWeight: "500" }}>{task}</span>
              <button 
                onClick={() => deleteTask(index)}
                style={{
                  backgroundColor: "#ef4444",
                  color: "white",
                  border: "none",
                  padding: "6px 12px",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontSize: "13px"
                }}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>

      </div>
    </div>
  )
}

export default App