let taskContainer = document.querySelector("#tasks");
let completedTasksContainer = document.querySelector("#completedTasks");
let expiredTasksContainer = document.querySelector("#expiredtasks");

// Track which description is currently open
let currentlyOpenDesc = null;

// Function to generate unique ID
function generateUniqueId() {
  return 'task_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function renderHTML() {
  taskContainer.innerHTML = "<h1>Tasks</h1>";
  let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  for (let i in tasks) {
    taskContainer.innerHTML += `
   <div id="task">
                    <div id="taskOverview">
                        <div>
                            <input type="checkbox" name="" id="" onchange="completeTask(${i})">
                        </div>

                        <div onclick="displayDesc('${tasks[i].id}desc')">
                            <h3>${tasks[i].title}</h3>
                        </div>

                        <div>
                            <p>${tasks[i].date}</p>
                        </div>

                        <div id="taskActionsContainer">
                             <i class="fas fa-edit" id="editBtn" onclick="renderEditHTML(${i})"></i>

                            <i class="fas fa-trash" onclick="deleteTask(${i})"></i>
                        </div>

                    </div>
                    <div class="taskDesc" id="${tasks[i].id}desc">
                        <p>${tasks[i].desc}</p>
                    </div>
                    </div> 
                    `;
  }
}

function renderHTMLForCompletedTask() {
  completedTasksContainer.innerHTML = "<h1>Completed Tasks</h1>";
  let completedTasks = JSON.parse(localStorage.getItem("completedTasks")) || [];
  if (completedTasks.length > 0) {
    for (let i in completedTasks) {
      completedTasksContainer.innerHTML += `
   <div id="task">
                    <div id="taskOverview">
                        <div>
                            <input type="checkbox" name="" id="" checked onchange="incompleteTheTask(${i})">
                        </div>

                        <div onclick="displayDesc('${completedTasks[i].id}desc')">
                            <h3>${completedTasks[i].title}</h3>
                        </div>

                        <div>
                            <p>${completedTasks[i].date}</p>
                        </div>

                        <div id="taskActionsContainer">
                            <i class="fas fa-trash" onclick="deleteCompletedTask(${i})"></i>
                        </div>

                    </div>
                    <div class="taskDesc" id="${completedTasks[i].id}desc">
                        <p>${completedTasks[i].desc}</p>
                    </div>
                    </div> 
                    `;
    }
  } else {
    completedTasksContainer.innerHTML += "<p style='color: #64748b; padding: 20px;'>No completed tasks</p>";
  }
}

renderHTML();
renderHTMLForCompletedTask();

function displayDesc(descId) {
  let desc = document.getElementById(descId);
  
  if (!desc) return;
  
  if (currentlyOpenDesc === descId) {
    desc.classList.remove('active');
    currentlyOpenDesc = null;
    return;
  }
  
  if (currentlyOpenDesc !== null) {
    let prevDesc = document.getElementById(currentlyOpenDesc);
    if (prevDesc) {
      prevDesc.classList.remove('active');
    }
  }
  
  desc.classList.add('active');
  currentlyOpenDesc = descId;
}

function deleteTask(index) {
  showConfirmPopup(
    "Delete Task",
    "Are you sure you want to delete this task? This action cannot be undone.",
    () => {
      let tasks = JSON.parse(localStorage.getItem("tasks"));
      tasks.splice(index, 1);
      localStorage.setItem("tasks", JSON.stringify(tasks));
      renderHTML();
      showToast("Task deleted successfully!", "success");
    }
  );
}

function completeTask(index) {
  showConfirmPopup(
    "Complete Task",
    "Mark this task as completed?",
    () => {
      let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
      let completedTasks = JSON.parse(localStorage.getItem("completedTasks")) || [];
      tasks[index].isComplete = !tasks[index].isComplete;
      completedTasks.push(tasks[index]);
      tasks.splice(index, 1);
      localStorage.setItem("tasks", JSON.stringify(tasks));
      localStorage.setItem("completedTasks", JSON.stringify(completedTasks));
      renderHTMLForCompletedTask();
      renderHTML();
      showToast("Task completed!", "success");
    }
  );
}

function incompleteTheTask(index) {
  showConfirmPopup(
    "Restore Task",
    "Move this task back to active tasks?",
    () => {
      let completedTasks = JSON.parse(localStorage.getItem("completedTasks"));
      let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
      completedTasks[index].isComplete = false;
      tasks.push(completedTasks[index]);
      completedTasks.splice(index, 1);
      localStorage.setItem("completedTasks", JSON.stringify(completedTasks));
      localStorage.setItem("tasks", JSON.stringify(tasks));
      renderHTML();
      renderHTMLForCompletedTask();
      showToast("Task moved back to active!", "info");
    }
  );
}

let newTaskBtn = document.querySelector("#newTaskBtn");
let tasksContainer = document.querySelector("#container");
let addNewTaskContainer = document.querySelector("#addNewTaskContainer");

let isAddingNewTask = false;

function renderTasksPage() {
  if (!isAddingNewTask) {
    addNewTaskContainer.style.display = "block";
    tasksContainer.style.display = "none";
    newTaskBtn.textContent = "Tasks";
    isAddingNewTask = true;
  } else {
    addNewTaskContainer.style.display = "none";
    tasksContainer.style.display = "block";
    newTaskBtn.textContent = "Add new Task";
    isAddingNewTask = false;
        titleInput.value = ""
    descInput.value = ""
    dateInput.value = ""
      formTitle.textContent = "Add new Task"
  addTaskBtn.textContent = "Add"

  }
}

newTaskBtn.addEventListener("click", renderTasksPage);

let taskForm = document.querySelector("#taskForm");
let titleInput = document.querySelector("#titleInput");
let descInput = document.querySelector("#descInput");
let dateInput = document.querySelector("#dateInput");

// Set minimum date to today
function setMinDate() {
  let today = new Date().toISOString().split("T")[0];
  dateInput.setAttribute("min", today);
}
setMinDate();

taskForm.addEventListener("submit", (e) => {
  e.preventDefault();
  
  let selectedDate = dateInput.value;
  let today = new Date().toISOString().split("T")[0];
  
  if (!selectedDate) {
    showToast("Please select a date!", "warning");
    return;
  }
  
  if (selectedDate < today) {
    showToast("Cannot set expired date! Please select today or future date.", "error");
    dateInput.style.borderColor = "#f44336";
    setTimeout(() => {
      dateInput.style.borderColor = "#e0e0e0";
    }, 3000);
    return;
  }
  
  let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

  if(isUpdaing){
    // When updating, keep the original ID
    let updateTask = {
      id: tasks[updatingTaskIndex].id, // Keep existing ID
      title: titleInput.value,
      desc: descInput.value,
      date: dateInput.value,
      isComplete: false
    }   

    tasks[updatingTaskIndex] = updateTask
    isUpdaing = false

    titleInput.value = ""
    descInput.value = ""
    dateInput.value = ""
    
    localStorage.setItem("tasks", JSON.stringify(tasks));
    renderTasksPage();
    renderHTML();
    showToast("Task updated successfully!", "success");
  } else {
    // Generate unique ID for new task
    let newTask = {
      id: generateUniqueId(), // Use unique ID generator
      title: titleInput.value,
      desc: descInput.value,
      date: dateInput.value,
      isComplete: false,
    };

    tasks.push(newTask);
    
    localStorage.setItem("tasks", JSON.stringify(tasks));
    renderTasksPage();
    renderHTML();
    showToast("New task added!", "success");
  }
});

function findExpireTask() {
  let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  let expiredTasks = JSON.parse(localStorage.getItem("expireTasks")) || [];

  let date = new Date();
  let today = date.toISOString().split("T")[0];
  let temp = [];
  
  for (let i = 0; i < tasks.length; i++) {
    if (today > tasks[i].date) {
      expiredTasks.push(tasks[i]);
      temp.push(i);
    }
  }

  // Remove from the end to avoid index shifting issues
  for (let i = temp.length - 1; i >= 0; i--) {
    tasks.splice(temp[i], 1);
  }

  localStorage.setItem("expireTasks", JSON.stringify(expiredTasks));
  localStorage.setItem("tasks", JSON.stringify(tasks));

  renderHTML();
  renderHTMLForExpiredTask();
  
  if (temp.length > 0) {
    showToast(`${temp.length} task(s) have expired!`, "warning");
  }
}

// SMART EXPIRY CHECKING
function checkForExpiredTasks() {
  const lastCheck = localStorage.getItem("lastExpiryCheck");
  const today = new Date().toDateString();
  
  if (!lastCheck || lastCheck !== today) {
    findExpireTask();
    localStorage.setItem("lastExpiryCheck", today);
  }
}

checkForExpiredTasks();

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    checkForExpiredTasks();
  }
});

setInterval(checkForExpiredTasks, 3600000);

function renderHTMLForExpiredTask() {
  let expiredTasks = JSON.parse(localStorage.getItem("expireTasks")) || [];
  expiredTasksContainer.innerHTML = "<h1>Expired Tasks</h1>";
  if (expiredTasks.length > 0) {
    for (let i in expiredTasks) {
      expiredTasksContainer.innerHTML += `
   <div id="task">
                    <div id="taskOverview">
                        <div>
                            <input type="checkbox" name="" id="" onchange="completeExpiredTask(${i})">
                        </div>

                        <div onclick="displayDesc('${expiredTasks[i].id}desc')">
                            <h3>${expiredTasks[i].title}</h3>
                        </div>

                        <div>
                            <p>${expiredTasks[i].date}</p>
                        </div>

                        <div id="taskActionsContainer">
                            <i class="fas fa-edit" onclick="renderEditExpiredHTML(${i})"></i>
                            <i class="fas fa-trash" onclick="deleteExpiredTask(${i})"></i>
                        </div>

                    </div>
                    <div class="taskDesc" id="${expiredTasks[i].id}desc">
                        <p>${expiredTasks[i].desc}</p>
                    </div>
                    </div> 
                    `;
    }
  } else {
    expiredTasksContainer.innerHTML += "<p style='color: #64748b; padding: 20px;'>No expired tasks</p>";
  }
}

function completeExpiredTask(index) {
  showConfirmPopup(
    "Complete Expired Task",
    "Mark this expired task as completed?",
    () => {
      let expiredTasks = JSON.parse(localStorage.getItem("expireTasks")) || [];
      let completedTasks = JSON.parse(localStorage.getItem("completedTasks")) || [];
      expiredTasks[index].isComplete = true;
      completedTasks.push(expiredTasks[index]);
      expiredTasks.splice(index, 1);
      localStorage.setItem("expireTasks", JSON.stringify(expiredTasks));
      localStorage.setItem("completedTasks", JSON.stringify(completedTasks));
      renderHTMLForExpiredTask();
      renderHTMLForCompletedTask();
      showToast("Expired task completed!", "success");
    }
  );
}

let isUpdaing = false;
let updatingTaskIndex = -1
let formTitle = document.querySelector("#formTitle")
let addTaskBtn = document.querySelector("#addTaskBtn")

function renderEditHTML(index){
  let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  console.log(tasks[index])
  formTitle.textContent = "Update Task"
  addTaskBtn.textContent = "Update"
  titleInput.value = tasks[index].title
  descInput.value = tasks[index].desc
  dateInput.value = tasks[index].date
  dateInput.removeAttribute("min");
  renderTasksPage();
  isUpdaing = true
  updatingTaskIndex = index
}


function deleteCompletedTask(index) {
  showConfirmPopup(
    "Delete Completed Task",
    "Are you sure you want to delete this completed task?",
    () => {
      let completedTasks = JSON.parse(localStorage.getItem("completedTasks"));
      completedTasks.splice(index, 1);
      localStorage.setItem("completedTasks", JSON.stringify(completedTasks));
      renderHTMLForCompletedTask();
      showToast("Completed task deleted!", "success");
    }
  );
}


function deleteExpiredTask(index) {
  showConfirmPopup(
    "Delete Expired Task",
    "Are you sure you want to delete this expired task?",
    () => {
      let expiredTasks = JSON.parse(localStorage.getItem("expireTasks")) || [];
      expiredTasks.splice(index, 1);
      localStorage.setItem("expireTasks", JSON.stringify(expiredTasks));
      renderHTMLForExpiredTask();
      showToast("Expired task deleted!", "success");
    }
  );
}


let isUpdatingExpired = false;
let updatingExpiredTaskIndex = -1;

function renderEditExpiredHTML(index) {
  let expiredTasks = JSON.parse(localStorage.getItem("expireTasks")) || [];
  
  formTitle.textContent = "Update Expired Task";
  addTaskBtn.textContent = "Update";
  
  titleInput.value = expiredTasks[index].title;
  descInput.value = expiredTasks[index].desc;
  dateInput.value = expiredTasks[index].date;
  dateInput.removeAttribute("min");
  
  renderTasksPage();
  
  isUpdatingExpired = true;
  updatingExpiredTaskIndex = index;
}

// ============ CUSTOM CONFIRM POPUP SYSTEM ============

function showConfirmPopup(title, message, onConfirm) {
  const overlay = document.createElement('div');
  overlay.className = 'confirm-overlay';
  overlay.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1000;
    animation: fadeIn 0.3s ease;
  `;

  const popup = document.createElement('div');
  popup.className = 'confirm-popup';
  popup.style.cssText = `
    background: white;
    border-radius: 12px;
    padding: 30px;
    width: 400px;
    max-width: 90%;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    animation: slideDown 0.3s ease;
    text-align: center;
  `;

  let iconHTML = '';
  if (title.includes('Delete')) {
    iconHTML = '<i class="fas fa-exclamation-triangle" style="font-size: 48px; color: #ff9800; margin-bottom: 15px;"></i>';
  } else if (title.includes('Complete')) {
    iconHTML = '<i class="fas fa-check-circle" style="font-size: 48px; color: #4CAF50; margin-bottom: 15px;"></i>';
  } else {
    iconHTML = '<i class="fas fa-question-circle" style="font-size: 48px; color: #2196F3; margin-bottom: 15px;"></i>';
  }

  popup.innerHTML = `
    ${iconHTML}
    <h2 style="margin: 0 0 10px 0; color: #333; font-size: 24px;">${title}</h2>
    <p style="color: #666; margin-bottom: 25px; font-size: 16px; line-height: 1.5;">${message}</p>
    <div style="display: flex; gap: 10px; justify-content: center;">
      <button id="confirmCancelBtn" style="
        padding: 12px 30px;
        border: 2px solid #ddd;
        background: white;
        border-radius: 8px;
        cursor: pointer;
        font-size: 16px;
        font-weight: 600;
        color: #666;
        transition: all 0.3s;
      ">Cancel</button>
      <button id="confirmOkBtn" style="
        padding: 12px 30px;
        border: none;
        background: ${title.includes('Delete') ? '#f44336' : '#4CAF50'};
        color: white;
        border-radius: 8px;
        cursor: pointer;
        font-size: 16px;
        font-weight: 600;
        transition: all 0.3s;
      ">${title.includes('Delete') ? 'Delete' : 'Confirm'}</button>
    </div>
  `;

  overlay.appendChild(popup);
  document.body.appendChild(overlay);

  const cancelBtn = popup.querySelector('#confirmCancelBtn');
  const okBtn = popup.querySelector('#confirmOkBtn');

  cancelBtn.onmouseover = () => {
    cancelBtn.style.background = '#f5f5f5';
    cancelBtn.style.borderColor = '#999';
  };
  cancelBtn.onmouseout = () => {
    cancelBtn.style.background = 'white';
    cancelBtn.style.borderColor = '#ddd';
  };

  okBtn.onmouseover = () => {
    okBtn.style.opacity = '0.9';
    okBtn.style.transform = 'scale(1.05)';
  };
  okBtn.onmouseout = () => {
    okBtn.style.opacity = '1';
    okBtn.style.transform = 'scale(1)';
  };

  function closePopup() {
    popup.style.animation = 'slideUp 0.3s ease';
    overlay.style.animation = 'fadeOut 0.3s ease';
    setTimeout(() => {
      document.body.removeChild(overlay);
    }, 300);
  }

  cancelBtn.onclick = closePopup;
  overlay.onclick = (e) => {
    if (e.target === overlay) {
      closePopup();
    }
  };

  okBtn.onclick = () => {
    closePopup();
    if (onConfirm) {
      onConfirm();
    }
  };

  if (!document.querySelector('#popup-animations')) {
    const style = document.createElement('style');
    style.id = 'popup-animations';
    style.textContent = `
      @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      @keyframes fadeOut {
        from { opacity: 1; }
        to { opacity: 0; }
      }
      @keyframes slideDown {
        from { transform: translateY(-50px); opacity: 0; }
        to { transform: translateY(0); opacity: 1; }
      }
      @keyframes slideUp {
        from { transform: translateY(0); opacity: 1; }
        to { transform: translateY(-50px); opacity: 0; }
      }
    `;
    document.head.appendChild(style);
  }
}

// Toast Notification System
function showToast(message, type = 'info') {
  const existingToast = document.querySelector('.toast-notification');
  if (existingToast) {
    existingToast.remove();
  }
  
  const toast = document.createElement('div');
  toast.className = `toast-notification toast-${type}`;
  toast.textContent = message;
  
  toast.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    padding: 15px 25px;
    border-radius: 8px;
    color: white;
    font-size: 16px;
    font-weight: 500;
    z-index: 1001;
    animation: slideInToast 0.3s ease, slideOutToast 0.3s ease 2.7s;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    max-width: 350px;
  `;
  
  switch(type) {
    case 'success':
      toast.style.backgroundColor = '#4CAF50';
      break;
    case 'error':
      toast.style.backgroundColor = '#f44336';
      break;
    case 'warning':
      toast.style.backgroundColor = '#ff9800';
      break;
    case 'info':
      toast.style.backgroundColor = '#2196F3';
      break;
  }
  
  if (!document.querySelector('#toast-animations')) {
    const style = document.createElement('style');
    style.id = 'toast-animations';
    style.textContent = `
      @keyframes slideInToast {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
      @keyframes slideOutToast {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
      }
    `;
    document.head.appendChild(style);
  }
  
  document.body.appendChild(toast);
  
  setTimeout(() => {
    if (toast.parentNode) {
      toast.remove();
    }
  }, 3000);
}


function updateClock() {
  const now = new Date();
  document.querySelector("#time").textContent = now.toLocaleTimeString('en-US', { hour12: false });
}
setInterval(updateClock, 1000);
updateClock();