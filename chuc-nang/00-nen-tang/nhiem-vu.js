// Hiển thị, thêm và cập nhật trạng thái hoàn thành của nhiệm vụ.
function renderTasks() {
  ["dashboardTasks", "plannerTasks"].forEach((containerId) => {
    const container = document.getElementById(containerId);
    if (!container) return;
    const items = containerId === "dashboardTasks" ? tasks.slice(0, 5) : tasks;
    container.innerHTML = items.map((task) => `
      <div class="task-row ${task.done ? "done" : ""}" data-task-id="${task.id}">
        <button class="task-check" type="button" aria-label="${task.done ? "Mở lại" : "Hoàn thành"}"></button>
        <div class="task-main">
          <span class="task-name">${task.title}</span>
          <div class="task-meta"><span class="subject-dot" style="background:${subjectColors[task.subject] || "#77a08a"}"></span><span>${task.subject}</span><span>•</span><span>Hôm nay</span></div>
        </div>
        <span class="priority-badge ${task.priority}">${task.priority === "high" ? "Cao" : task.priority === "medium" ? "TB" : "Thấp"}</span>
      </div>
    `).join("");
  });

  const doneCount = tasks.filter((task) => task.done).length;
  document.getElementById("completedToday").textContent = `${doneCount}/${tasks.length}`;
}

document.addEventListener("click", (event) => {
  const check = event.target.closest(".task-check");
  if (check) {
    const row = check.closest(".task-row");
    const task = tasks.find((item) => item.id === Number(row.dataset.taskId));
    if (!task) return;
    task.done = !task.done;
    currentUser.taskRewards = currentUser.taskRewards || [];
    if (task.done && !currentUser.taskRewards.includes(task.id)) {
      currentUser.xp = (currentUser.xp || 0) + 10;
      currentUser.taskRewards.push(task.id);
      saveCurrentUser();
      applyProfileToInterface();
      addNotification("Hoàn thành nhiệm vụ", `Bạn đã hoàn thành "${task.title}" và nhận 10 XP.`, "task");
    } else if (!task.done) {
      addNotification("Mở lại nhiệm vụ", `Nhiệm vụ "${task.title}" đã được chuyển về chưa hoàn thành.`, "task");
    }
    saveTasks();
    renderTasks();
    showToast(task.done ? "Đã hoàn thành nhiệm vụ +10 XP" : "Đã mở lại nhiệm vụ");
  }
});

const modal = document.getElementById("taskModal");
document.querySelectorAll("[data-open-task]").forEach((button) => {
  button.addEventListener("click", () => {
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.getElementById("taskTitle").focus();
  });
});
document.querySelector("[data-close-task]").addEventListener("click", closeTaskModal);
modal.addEventListener("click", (event) => {
  if (event.target === modal) closeTaskModal();
});
function closeTaskModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.getElementById("taskForm").reset();
}

document.getElementById("taskForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const title = document.getElementById("taskTitle").value.trim();
  if (!title) return;
  tasks.unshift({
    id: Date.now(),
    title,
    subject: document.getElementById("taskSubject").value,
    priority: document.getElementById("taskPriority").value,
    done: false,
    day: (new Date().getDay()+6)%7
  });
  saveTasks();
  renderTasks();
  closeTaskModal();
  addNotification("Thêm nhiệm vụ mới", `"${title}" đã được thêm vào môn ${document.getElementById("taskSubject").value}.`, "task");
  showToast("Đã thêm nhiệm vụ mới");
});
