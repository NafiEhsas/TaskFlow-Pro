// ---------- GLOBALS ----------
let notes = JSON.parse(localStorage.getItem("allNotes")) || [];
let favoriteNotes = [];
let deletedNotes = [];
let isFavoriteNotes = false;
let isDeletedNotes = false;
let searching = false;
let tempArr = [];
let isCreating = false;
let newNoteColor = "";
let newNoteTextColor = "";

const notesContainer = document.querySelector("#notesContainer");
const h1 = document.querySelector("#notesView h1");
const searchInput = document.querySelector("#searchInput");
const penIcon = document.querySelector("#editModePen");
const createNoteContainer = document.querySelector("#createNoteContainer");
const notesView = document.querySelector("#notesView");
const noteTitleInput = document.querySelector("#noteTitleInput");
const noteDescInput = document.querySelector("#desc");
const createBtn = document.querySelector("#createNoteBtn");

// ---------- CONFIRM / TOAST ----------
function showConfirmPopup(title, message, onConfirm) {
  const overlay = document.createElement('div');
  overlay.className = 'confirm-overlay';
  overlay.style.cssText = `
    position: fixed; top:0; left:0; width:100%; height:100%;
    background: rgba(0,0,0,0.5);
    display: flex; justify-content: center; align-items: center;
    z-index: 1000; animation: fadeIn 0.3s ease;
  `;
  const popup = document.createElement('div');
  popup.className = 'confirm-popup';
  popup.style.cssText = `
    background: white; border-radius: 16px; padding: 30px 28px;
    width: 400px; max-width: 90%;
    box-shadow: 0 20px 60px rgba(0,0,0,0.25);
    animation: slideDown 0.3s ease; text-align: center;
  `;
  let iconHTML = '';
  if (title.includes('Delete')) iconHTML = '<i class="fas fa-exclamation-triangle" style="font-size:48px;color:#ff9800;margin-bottom:15px;"></i>';
  else if (title.includes('Complete')) iconHTML = '<i class="fas fa-check-circle" style="font-size:48px;color:#4CAF50;margin-bottom:15px;"></i>';
  else iconHTML = '<i class="fas fa-question-circle" style="font-size:48px;color:#2196F3;margin-bottom:15px;"></i>';
  popup.innerHTML = `
    ${iconHTML}
    <h2 style="margin:0 0 10px; color:#0f172a; font-size:24px;">${title}</h2>
    <p style="color:#475569; margin-bottom:25px; font-size:16px; line-height:1.5;">${message}</p>
    <div style="display:flex; gap:12px; justify-content:center; flex-wrap:wrap;">
      <button id="confirmCancelBtn" style="padding:12px 32px; border:2px solid #e2e8f0; background:white; border-radius:40px; cursor:pointer; font-weight:600; color:#475569; transition:0.2s;">Cancel</button>
      <button id="confirmOkBtn" style="padding:12px 32px; border:none; background:${title.includes('Delete')?'#f44336':'#2563eb'}; color:white; border-radius:40px; cursor:pointer; font-weight:600; transition:0.2s;">${title.includes('Delete')?'Delete':'Confirm'}</button>
    </div>
  `;
  overlay.appendChild(popup);
  document.body.appendChild(overlay);

  const cancelBtn = popup.querySelector('#confirmCancelBtn');
  const okBtn = popup.querySelector('#confirmOkBtn');
  cancelBtn.onmouseover = () => { cancelBtn.style.background='#f1f5f9'; };
  cancelBtn.onmouseout = () => { cancelBtn.style.background='white'; };
  okBtn.onmouseover = () => { okBtn.style.opacity='0.9'; okBtn.style.transform='scale(1.02)'; };
  okBtn.onmouseout = () => { okBtn.style.opacity='1'; okBtn.style.transform='scale(1)'; };

  function closePopup() {
    popup.style.animation = 'slideUp 0.25s ease';
    overlay.style.animation = 'fadeOut 0.25s ease';
    setTimeout(() => { if (overlay.parentNode) document.body.removeChild(overlay); }, 250);
  }
  cancelBtn.onclick = closePopup;
  overlay.onclick = (e) => { if (e.target === overlay) closePopup(); };
  okBtn.onclick = () => { closePopup(); if (onConfirm) onConfirm(); };
}

function showToast(message, type = 'info') {
  const existing = document.querySelector('.toast-notification');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.className = 'toast-notification';
  toast.textContent = message;
  const colors = { success:'#22c55e', error:'#ef4444', warning:'#f59e0b', info:'#3b82f6' };
  toast.style.backgroundColor = colors[type] || '#3b82f6';
  document.body.appendChild(toast);
  setTimeout(() => { if (toast.parentNode) toast.remove(); }, 3000);
}

// ---------- RENDER ----------
function renderNotesHTML() {
  notesContainer.innerHTML = "";
  let displayArr = [];
  if (isDeletedNotes) {
    h1.textContent = "Deleted Notes";
    displayArr = JSON.parse(localStorage.getItem("deletedNotes")) || [];
  } else if (isFavoriteNotes) {
    h1.textContent = "Favorite Notes";
    displayArr = (JSON.parse(localStorage.getItem("favoriteNotes")) || []).filter(n => n.isDeleted === false);
  } else if (searching) {
    h1.textContent = "Search Results";
    displayArr = tempArr;
  } else {
    h1.textContent = "All Notes";
    displayArr = (JSON.parse(localStorage.getItem("allNotes")) || []).filter(n => n.isDeleted === false);
  }

  if (isDeletedNotes) {
    displayArr.forEach((note, idx) => {
      notesContainer.innerHTML += createNoteHTML(note, idx, true);
    });
  } else {
    displayArr.forEach((note, idx) => {
      notesContainer.innerHTML += createNoteHTML(note, idx, false);
    });
  }

  // re-apply heart colors
  document.querySelectorAll('[id^="heart"]').forEach(el => {
    const id = parseInt(el.id.replace('heart',''));
    let all = JSON.parse(localStorage.getItem("allNotes")) || [];
    const found = all.find(n => n.id === id);
    if (found && found.isFavorite) el.style.color = 'red';
    else el.style.color = '';
  });
}

function createNoteHTML(note, index, isDeletedView) {
  const actions = isDeletedView ? `
    <i class="fa-solid fa-rotate-left" onclick="toggleDelete(${note.id})"></i>
    <i class="fa-solid fa-xmark" style="margin-left:6px; cursor:pointer;" onclick="permanentlyDelete(${note.id})"></i>
  ` : `
    <i class="fa fa-pen" onclick="editNote(${note.id})"></i>
    <i class="fa fa-trash" onclick="toggleDelete(${note.id})"></i>
    <i class="fa fa-heart" id="heart${note.id}" onclick="toggleHeartColorById(${note.id})"></i>
  `;
  return `
    <div id="note" style="background-color:${note.color || 'white'}; color:${note.textColor || '#0f172a'};">
      <div id="titleContainer"><h1>${note.title || 'Untitled'}</h1></div>
      <div id="descContainer"><p>${note.description || ''}</p></div>
      <div id="footerContainer">
        <div id="actions">${actions}</div>
        <div id="dateContainer"><small>${note.date || ''}</small></div>
      </div>
    </div>
  `;
}

// ---------- CRUD ----------
function toggleThePage() {
  if (isCreating) {
    createNoteContainer.style.display = "none";
    notesView.style.display = "block";
    penIcon.style.display = "block";
    isCreating = false;
  } else {
    createNoteContainer.style.display = "flex";
    notesView.style.display = "none";
    penIcon.style.display = "none";
    isCreating = true;
  }
}

function addNewNoteColor(color, text) {
  newNoteColor = color;
  newNoteTextColor = text;
}

function createNewNote() {
  if (!noteTitleInput.value.trim() && !noteDescInput.value.trim()) {
    showToast("Please enter a title or description", "warning");
    return;
  }
  const date = new Date();
  const newNote = {
    id: Date.now(),
    title: noteTitleInput.value.trim() || "Untitled",
    description: noteDescInput.value.trim() || "",
    color: newNoteColor || "#ffffff",
    textColor: newNoteTextColor || "#0f172a",
    isFavorite: false,
    isDeleted: false,
    date: date.getUTCFullYear()+'/'+String(date.getUTCDate()).padStart(2,'0')+'/'+String(date.getMonth()+1).padStart(2,'0')
  };
  notes.push(newNote);
  localStorage.setItem("allNotes", JSON.stringify(notes));
  renderNotesHTML();
  toggleThePage();
  noteTitleInput.value = "";
  noteDescInput.value = "";
  newNoteColor = "";
  newNoteTextColor = "";
  showToast("Note created ✓", "success");
}

function toggleHeartColorById(id) {
  let allNotes = JSON.parse(localStorage.getItem("allNotes")) || [];
  const idx = allNotes.findIndex(n => n.id === id);
  if (idx === -1) return;
  allNotes[idx].isFavorite = !allNotes[idx].isFavorite;
  localStorage.setItem("allNotes", JSON.stringify(allNotes));
  const favs = allNotes.filter(n => n.isFavorite && !n.isDeleted);
  localStorage.setItem("favoriteNotes", JSON.stringify(favs));
  renderNotesHTML();
  const heart = document.getElementById(`heart${id}`);
  if (heart) heart.style.color = allNotes[idx].isFavorite ? 'red' : '';
}

function toggleDelete(id) {
  if (isDeletedNotes) {
    let deletedArr = JSON.parse(localStorage.getItem("deletedNotes")) || [];
    let allArr = JSON.parse(localStorage.getItem("allNotes")) || [];
    const idx = deletedArr.findIndex(n => n.id === id);
    if (idx > -1) {
      const restored = deletedArr[idx];
      restored.isDeleted = false;
      allArr.push(restored);
      deletedArr.splice(idx, 1);
      localStorage.setItem("allNotes", JSON.stringify(allArr));
      localStorage.setItem("deletedNotes", JSON.stringify(deletedArr));
      showToast("Note restored", "success");
      renderNotesHTML();
    }
    return;
  }
  showConfirmPopup("Delete Note", "Move this note to trash?", () => {
    let allArr = JSON.parse(localStorage.getItem("allNotes")) || [];
    const idx = allArr.findIndex(n => n.id === id);
    if (idx === -1) return;
    const note = allArr[idx];
    note.isDeleted = true;
    let deletedArr = JSON.parse(localStorage.getItem("deletedNotes")) || [];
    deletedArr.push(note);
    allArr.splice(idx, 1);
    localStorage.setItem("allNotes", JSON.stringify(allArr));
    localStorage.setItem("deletedNotes", JSON.stringify(deletedArr));
    const favs = allArr.filter(n => n.isFavorite && !n.isDeleted);
    localStorage.setItem("favoriteNotes", JSON.stringify(favs));
    renderNotesHTML();
    showToast("Note moved to trash", "info");
  });
}

function permanentlyDelete(id) {
  showConfirmPopup("Permanently Delete", "This action cannot be undone.", () => {
    let deletedArr = JSON.parse(localStorage.getItem("deletedNotes")) || [];
    const idx = deletedArr.findIndex(n => n.id === id);
    if (idx > -1) {
      deletedArr.splice(idx, 1);
      localStorage.setItem("deletedNotes", JSON.stringify(deletedArr));
      renderNotesHTML();
      showToast("Note deleted permanently", "error");
    }
  });
}

function editNote(id) {
  showToast("Edit feature coming soon", "info");
}

// ---------- EVENTS ----------
document.querySelector("#favoriteNotesBtn").addEventListener("click", () => {
  isFavoriteNotes = true;
  isDeletedNotes = false;
  searching = false;
  const all = JSON.parse(localStorage.getItem("allNotes")) || [];
  const favs = all.filter(n => n.isFavorite && !n.isDeleted);
  localStorage.setItem("favoriteNotes", JSON.stringify(favs));
  renderNotesHTML();
});

document.querySelector("#deletedNotesBtn").addEventListener("click", () => {
  isDeletedNotes = true;
  isFavoriteNotes = false;
  searching = false;
  renderNotesHTML();
});

searchInput.addEventListener("input", () => {
  const query = searchInput.value.trim().toLowerCase();
  if (query === '') { searching = false; renderNotesHTML(); return; }
  searching = true;
  let source = [];
  if (isDeletedNotes) {
    source = JSON.parse(localStorage.getItem("deletedNotes")) || [];
  } else {
    source = (JSON.parse(localStorage.getItem("allNotes")) || []).filter(n => !n.isDeleted);
  }
  tempArr = source.filter(n => n.title && n.title.toLowerCase().includes(query));
  renderNotesHTML();
});

// clock
function updateClock() {
  const now = new Date();
  document.querySelector("#time").textContent = now.toLocaleTimeString('en-US', { hour12: false });
}
setInterval(updateClock, 1000);
updateClock();

// initial render
renderNotesHTML();

// pen icon toggle
penIcon.addEventListener("click", toggleThePage);
createBtn.addEventListener("click", createNewNote);