(() => {
  const STORAGE_KEY = "todo-app:v1";

  const $ = (sel) => document.querySelector(sel);
  const form = $("#add-form");
  const input = $("#new-todo");
  const list = $("#list");
  const empty = $("#empty");
  const count = $("#count");
  const clearBtn = $("#clear-done");
  const filterBtns = document.querySelectorAll(".filters button");

  let todos = load();
  let filter = "all";

  function load() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }

  function newId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function visibleTodos() {
    if (filter === "active") return todos.filter((t) => !t.done);
    if (filter === "done") return todos.filter((t) => t.done);
    return todos;
  }

  function render() {
    list.textContent = "";
    const items = visibleTodos();

    for (const todo of items) {
      const li = document.createElement("li");
      li.dataset.id = todo.id;
      if (todo.done) li.classList.add("done");

      const check = document.createElement("input");
      check.type = "checkbox";
      check.checked = todo.done;
      check.setAttribute("aria-label", "완료 표시");

      const text = document.createElement("span");
      text.className = "text";
      text.textContent = todo.text;

      const del = document.createElement("button");
      del.className = "del";
      del.type = "button";
      del.textContent = "×";
      del.setAttribute("aria-label", "삭제");

      li.append(check, text, del);
      list.append(li);
    }

    const remaining = todos.filter((t) => !t.done).length;
    count.textContent = `남은 할 일 ${remaining}개`;
    clearBtn.hidden = !todos.some((t) => t.done);

    const messages = {
      all: "할 일이 없어요. 하나 추가해 보세요!",
      active: "진행 중인 할 일이 없어요.",
      done: "완료한 할 일이 없어요.",
    };
    empty.hidden = items.length > 0;
    empty.textContent = messages[filter];

    filterBtns.forEach((b) => b.classList.toggle("active", b.dataset.filter === filter));
  }

  function startEdit(li) {
    const todo = todos.find((t) => t.id === li.dataset.id);
    const textEl = li.querySelector(".text");
    if (!todo || !textEl) return;

    const editor = document.createElement("input");
    editor.className = "edit";
    editor.type = "text";
    editor.maxLength = 200;
    editor.value = todo.text;
    textEl.replaceWith(editor);
    editor.focus();
    editor.select();

    let finished = false;
    const finish = (commit) => {
      if (finished) return;
      finished = true;
      const value = editor.value.trim();
      if (commit) {
        if (value) todo.text = value;
        else todos = todos.filter((t) => t !== todo); // 빈 값이면 삭제
        save();
      }
      render();
    };
    editor.addEventListener("keydown", (e) => {
      if (e.key === "Enter") finish(true);
      else if (e.key === "Escape") finish(false);
    });
    editor.addEventListener("blur", () => finish(true));
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const value = input.value.trim();
    if (!value) return;
    todos.unshift({ id: newId(), text: value, done: false });
    input.value = "";
    save();
    render();
  });

  list.addEventListener("change", (e) => {
    if (e.target.type !== "checkbox") return;
    const todo = todos.find((t) => t.id === e.target.closest("li").dataset.id);
    if (!todo) return;
    todo.done = e.target.checked;
    save();
    render();
  });

  list.addEventListener("click", (e) => {
    if (!e.target.classList.contains("del")) return;
    const id = e.target.closest("li").dataset.id;
    todos = todos.filter((t) => t.id !== id);
    save();
    render();
  });

  list.addEventListener("dblclick", (e) => {
    if (e.target.classList.contains("text")) startEdit(e.target.closest("li"));
  });

  clearBtn.addEventListener("click", () => {
    todos = todos.filter((t) => !t.done);
    save();
    render();
  });

  filterBtns.forEach((b) =>
    b.addEventListener("click", () => {
      filter = b.dataset.filter;
      render();
    })
  );

  // 다른 탭에서 변경되면 동기화
  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEY) {
      todos = load();
      render();
    }
  });

  render();
})();
