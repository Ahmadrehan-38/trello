const STORAGE_KEY = "trello-clone-board";

const defaultBoard = {
  todo: [
    { id: crypto.randomUUID(), title: "Draft sprint plan" },
    { id: crypto.randomUUID(), title: "Review design mockups" }
  ],
  progress: [
    { id: crypto.randomUUID(), title: "Build landing page" }
  ],
  done: [
    { id: crypto.randomUUID(), title: "Set up project structure" }
  ]
};

let board = loadBoard();
let draggedCard = null;
let draggedFromColumn = null;

function loadBoard() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : defaultBoard;
  } catch {
    return defaultBoard;
  }
}

function saveBoard() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(board));
}

function createCard(card, columnId) {
  const article = document.createElement("article");
  article.className = "card";
  article.draggable = true;
  article.dataset.id = card.id;
  article.innerHTML = `
    <span class="card-text">${escapeHtml(card.title)}</span>
    <button class="delete-btn" aria-label="Delete task" data-id="${card.id}">×</button>
  `;

  article.addEventListener("dragstart", () => {
    draggedCard = card.id;
    draggedFromColumn = columnId;
    article.classList.add("dragging");
  });

  article.addEventListener("dragend", () => {
    article.classList.remove("dragging");
    document.querySelectorAll(".card-list").forEach((list) => list.classList.remove("drag-over"));
  });

  return article;
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function render() {
  const columns = ["todo", "progress", "done"];

  columns.forEach((columnId) => {
    const list = document.getElementById(`${columnId}-list`);
    const cards = board[columnId] || [];
    const count = document.getElementById(`${columnId}-count`);

    list.innerHTML = "";
    count.textContent = cards.length;

    if (!cards.length) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = "Drop a task here";
      list.appendChild(empty);
      return;
    }

    cards.forEach((card) => list.appendChild(createCard(card, columnId)));
  });

  saveBoard();
}

function addCard(columnId, title) {
  const trimmed = title.trim();
  if (!trimmed) return;

  board[columnId].push({ id: crypto.randomUUID(), title: trimmed });
  render();
}

function moveCard(cardId, targetColumn) {
  const sourceColumn = draggedFromColumn;
  if (!sourceColumn || !cardId || sourceColumn === targetColumn) {
    return;
  }

  const fromList = board[sourceColumn];
  const toList = board[targetColumn];
  const cardIndex = fromList.findIndex((card) => card.id === cardId);

  if (cardIndex === -1) return;

  const [movedCard] = fromList.splice(cardIndex, 1);
  toList.push(movedCard);
  render();
}

function attachEvents() {
  document.querySelectorAll(".add-card-form").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const columnId = form.dataset.column;
      const input = form.querySelector("input");
      addCard(columnId, input.value);
      input.value = "";
    });
  });

  document.querySelectorAll(".card-list").forEach((list) => {
    list.addEventListener("dragover", (event) => {
      event.preventDefault();
      list.classList.add("drag-over");
    });

    list.addEventListener("dragleave", () => {
      list.classList.remove("drag-over");
    });

    list.addEventListener("drop", (event) => {
      event.preventDefault();
      const columnId = list.id.replace("-list", "");
      if (draggedCard) {
        moveCard(draggedCard, columnId);
        draggedCard = null;
        draggedFromColumn = null;
      }
      list.classList.remove("drag-over");
    });
  });

  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    if (target.classList.contains("delete-btn")) {
      const cardId = target.dataset.id;
      const columnId = target.closest(".column")?.dataset.column;
      if (!columnId) return;

      board[columnId] = board[columnId].filter((card) => card.id !== cardId);
      render();
    }
  });

  document.getElementById("resetBoardBtn").addEventListener("click", () => {
    board = JSON.parse(JSON.stringify(defaultBoard));
    render();
  });
}

attachEvents();
render();
