const API_URL = "http://localhost:5000";
let token = localStorage.getItem("token") || null;
let authMode = "login"; // login or signup

// Switch between Login and Signup
function toggleAuthMode() {
  authMode = authMode === "login" ? "signup" : "login";
  document.getElementById("auth-title").innerText = authMode === "login" ? "Login" : "Sign Up";
  document.getElementById("signup-fields").style.display = authMode === "login" ? "none" : "block";
  document.getElementById("toggle-auth").innerHTML = authMode === "login" 
    ? "Don't have an account? <span onclick='toggleAuthMode()'>Sign Up</span>"
    : "Already have an account? <span onclick='toggleAuthMode()'>Login</span>";
}

// Handle Login or Signup
async function handleAuth() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const name = document.getElementById("name")?.value;

  const endpoint = authMode === "login" ? "/api/auth/login" : "/api/auth/signup";
  const body = authMode === "login" ? { email, password } : { name, email, password };

  const res = await fetch(`${API_URL}${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });

  const data = await res.json();
  if (authMode === "login" && data.token) {
    token = data.token;
    localStorage.setItem("token", token);
    showDashboard();
  } else if (authMode === "signup" && data.message) {
    alert("Signup successful! Please login now.");
    toggleAuthMode();
  } else {
    alert("Error: " + (data.message || JSON.stringify(data)));
  }
}

// Show Dashboard
function showDashboard() {
  document.getElementById("auth-section").style.display = "none";
  document.getElementById("dashboard").style.display = "block";
  fetchTasks();
}

// Logout
function logout() {
  localStorage.removeItem("token");
  token = null;
  location.reload();
}

// Fetch Tasks
async function fetchTasks() {
  const res = await fetch(`${API_URL}/api/tasks`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  const tasks = await res.json();
  renderTasks(tasks);
}

// Render Tasks with proper formatting
function renderTasks(tasks) {
  const list = document.getElementById("taskList");
  list.innerHTML = "";

  const search = document.getElementById("searchBox").value.toLowerCase();
  const statusFilter = document.getElementById("statusFilter").value;

  tasks
    .filter(task => (!search || task.title.toLowerCase().includes(search)))
    .filter(task => (!statusFilter || task.status === statusFilter))
    .forEach((task) => {
      const li = document.createElement("li");
      li.className = task.status === "completed" ? "completed" : "";

      // Format due date nicely
      let dueDate = task.due_date 
        ? new Date(task.due_date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) 
        : "No date";

      // Status color
      let statusColor = 
        task.status === "completed" ? "#4CAF50" : 
        task.status === "in_progress" ? "#FFA500" : "#FF5252";

      li.innerHTML = `
        <div>
          <b style="color:${statusColor}">${task.title}</b> - ${task.description} 
          <br><small>Due: ${dueDate}</small>
        </div>
        <div>
          ${task.status !== "completed" ? `<button onclick="markCompleted(${task.id})">✅</button>` : ""}
          <button onclick="deleteTask(${task.id})">❌</button>
        </div>
      `;
      list.appendChild(li);
    });
}

// Create Task
async function createTask() {
  const title = document.getElementById("taskTitle").value;
  const description = document.getElementById("taskDesc").value;
  const due_date = document.getElementById("taskDate").value;

  await fetch(`${API_URL}/api/tasks`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ title, description, due_date }),
  });

  document.getElementById("taskTitle").value = "";
  document.getElementById("taskDesc").value = "";
  document.getElementById("taskDate").value = "";

  fetchTasks();
}

// Mark Task Completed
async function markCompleted(id) {
  await fetch(`${API_URL}/api/tasks/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ status: "completed" }),
  });
  fetchTasks();
}

// Delete Task
async function deleteTask(id) {
  await fetch(`${API_URL}/api/tasks/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  fetchTasks();
}

// Filter & Search Tasks
function filterTasks() {
  fetchTasks();
}

// Auto-login if token exists
if (token) showDashboard();
