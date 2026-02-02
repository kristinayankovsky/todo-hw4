// backend url
const api_url = "http://localhost:3000";

// cookie helpers
function setCookie(name, value) {
  document.cookie = `${name}=${value}; path=/`;
}

function getCookie(name) {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop().split(';').shift();
}

function deleteCookie(name) {
  document.cookie = `${name}=; Max-Age=0; path=/`;
}

// ui helpers
function showTodos() {
  document.getElementById("registerSection").hidden = true;
  document.getElementById("loginSection").hidden = true;
  document.getElementById("todoSection").hidden = false;
}

function showAuth() {
  document.getElementById("registerSection").hidden = false;
  document.getElementById("loginSection").hidden = false;
  document.getElementById("todoSection").hidden = true;
}

// register user
document.getElementById("registerForm").onsubmit = async (e) => {
  e.preventDefault();

  const res = await fetch(`${api_url}/register`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      username: regUsername.value,
      password: regPassword.value
    })
  });

  const data = await res.json();

  if (!res.ok) {
    alert(data.error || "registration failed");
    return;
  }

  alert("registered! you can now log in.");
};

// login user
document.getElementById("loginForm").onsubmit = async (e) => {
  e.preventDefault();

  const res = await fetch(`${api_url}/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      username: loginUsername.value,
      password: loginPassword.value
    })
  });

  const data = await res.json();

  if (!res.ok) {
    alert(data.error || "login failed");
    return;
  }

  setCookie("authToken", data.token);
  showTodos();
  loadTodos();
};

// logout user
document.getElementById("logoutBtn").onclick = () => {
  deleteCookie("authToken");
  showAuth();
};

// load todos
async function loadTodos() {
  const res = await fetch(`${api_url}/todos`, {
    headers: { "authorization": `Bearer ${getCookie("authToken")}` }
  });

  const todos = await res.json();
  const list = document.getElementById("todoList");
  list.innerHTML = "";

  todos.forEach(todo => {
    const li = document.createElement("li");

    li.innerHTML = `
      <input type="checkbox" ${todo.completed ? "checked" : ""}>
      <span class="${todo.completed ? "completed" : ""}">
        ${todo.title} - ${todo.description}
      </span>
      <button class="editBtn">edit</button>
      <button class="deleteBtn">x</button>
    `;

    // toggle completion
    li.querySelector("input").onchange = () =>
      updateTodo(todo.id, todo.title, todo.description, !todo.completed);

    // delete todo
    li.querySelector(".deleteBtn").onclick = () =>
      deleteTodo(todo.id);

    // edit todo
    li.querySelector(".editBtn").onclick = () => {
      const newTitle = prompt("edit title:", todo.title);
      const newDesc = prompt("edit description:", todo.description);

      if (newTitle !== null && newTitle.trim() !== "") {
        updateTodo(todo.id, newTitle, newDesc, todo.completed);
      }
    };

    list.appendChild(li);
  });
}

// create todo
document.getElementById("todoForm").onsubmit = async (e) => {
  e.preventDefault();

  await fetch(`${api_url}/todos`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "authorization": `Bearer ${getCookie("authToken")}`
    },
    body: JSON.stringify({
      title: todoTitle.value,
      description: todoDesc.value,
      completed: false
    })
  });

  e.target.reset(); // clear input fields
  loadTodos();       // refresh list
};

// update todo
async function updateTodo(id, title, description, completed) {
  await fetch(`${api_url}/todos/${id}`, {
    method: "PUT",
    headers: {
      "content-type": "application/json",
      "authorization": `Bearer ${getCookie("authToken")}`
    },
    body: JSON.stringify({ title, description, completed })
  });

  loadTodos(); // refresh list after update
}

// delete todo
async function deleteTodo(id) {
  await fetch(`${api_url}/todos/${id}`, {
    method: "DELETE",
    headers: {
      "authorization": `Bearer ${getCookie("authToken")}`
    }
  });

  loadTodos(); // refresh list after delete
}

// persist login if cookie exists
window.onload = () => {
  if (getCookie("authToken")) {
    showTodos();
    loadTodos();
  }
};
