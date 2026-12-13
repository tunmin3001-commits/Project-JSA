// Kết xuất lịch tuần và danh sách nhiệm vụ cần chú ý.
function renderPlanner() {
  if (!currentUser) return;
  const now = new Date();
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  document.getElementById("plannerWeekTitle").textContent = `Tuần ${monday.toLocaleDateString("vi-VN",{day:"2-digit",month:"2-digit"})} - ${new Date(monday.getTime()+6*86400000).toLocaleDateString("vi-VN",{day:"2-digit",month:"2-digit"})}`;
  document.getElementById("weekGrid").innerHTML = Array.from({length:7}, (_, i) => {
    const day = new Date(monday);
    day.setDate(monday.getDate()+i);
    const isToday = day.toISOString().slice(0,10) === now.toISOString().slice(0,10);
    const dayTasks = tasks.filter((task) => task.day === i);
    return `<div class="day-column ${isToday ? "today" : ""}"><strong>${["CN","T2","T3","T4","T5","T6","T7"][day.getDay()]}</strong><small>${day.toLocaleDateString("vi-VN",{day:"2-digit",month:"2-digit"})}</small>${dayTasks.length ? dayTasks.map((task) => `<div class="day-task">${task.title}</div>`).join("") : ""}</div>`;
  }).join("");
  const done = tasks.filter((task) => task.done).length;
  document.getElementById("taskSummary").textContent = `${done}/${tasks.length} hoàn thành`;
  document.getElementById("plannerAgenda").innerHTML = tasks.filter((task) => !task.done).slice(0,4).map((task) => `<div class="agenda-item"><strong>${task.title}</strong><small>${task.subject} · ${task.priority === "high" ? "Ưu tiên cao" : "Ưu tiên thường"}</small></div>`).join("") || '<div class="empty-state">Chưa có công việc.</div>';
}
