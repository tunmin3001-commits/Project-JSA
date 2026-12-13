// Khởi tạo giao diện, tải dữ liệu người dùng và mở màn hình phù hợp khi bắt đầu.
async function openApp() {
  document.getElementById("authScreen").classList.add("hidden");
  await loadCurriculumData();
  loadUserData();
  initializeAuthControls();
  renderNotifications();
  renderTasks();
  renderDashboard();
  renderSubjects();
  renderQuizOptions();
  renderQuizHistory();
  renderErrors();
  renderKnowledgeMap();
  renderAnalytics();
  renderPlanner();
}

const now = new Date();
document.getElementById("todayLabel").textContent = now.toLocaleDateString("vi-VN", { weekday:"long", day:"2-digit", month:"2-digit" });
document.getElementById("dateBadge").textContent = `${String(now.getDate()).padStart(2,"0")}/${String(now.getMonth()+1).padStart(2,"0")}`;

initializeAuthControls();
if (currentUser) {
  openApp();
} else {
  openAuth();
}
