// Kết xuất trang tổng quan, tiến độ mục tiêu và chuỗi ngày học.
function renderDashboard() {
  if (!currentUser) return;
  const attempts = currentUser.quizAttempts || [];
  const average = attempts.length ? Math.round(attempts.reduce((sum, item) => sum + item.percentage, 0) / attempts.length) : 0;
  const target = Number(currentUser.target || 8.5);
  const targetPercent = attempts.length ? Math.min(100, Math.round((average / 100 * 10 / target) * 100)) : 0;
  document.getElementById("goalTarget").textContent = target.toFixed(1);
  document.getElementById("goalAverage").textContent = attempts.length ? `${(average / 10).toFixed(1)}/10` : "Chưa có";
  document.getElementById("goalPercent").textContent = `${targetPercent}%`;
  document.getElementById("goalRing").style.setProperty("--progress", targetPercent);
  document.getElementById("goalBar").style.width = `${targetPercent}%`;
  document.getElementById("goalCaption").textContent = attempts.length ? `${attempts.length} bài đã hoàn thành trong hồ sơ học tập.` : "Hãy làm bài đầu tiên để bắt đầu theo dõi mục tiêu.";

  const subjects = getUserSubjects();
  document.getElementById("dashboardSubjects").innerHTML = subjects.length ? subjects.map((subject) => {
    const gradeData = getGradeCurriculum(subject);
    const icon = SUBJECT_ICONS[subject] || "•";
    const chapterTitle = gradeData?.chapters?.[0]?.title || "Chưa có chương";
    const topicAttempts = attempts.filter((item) => item.subject === subject);
    const progress = topicAttempts.length ? Math.round(topicAttempts.reduce((sum, item) => sum + item.percentage, 0) / topicAttempts.length) : 0;
    return `<button class="subject-card" type="button" data-open-subject="${subject}"><div class="subject-icon physics">${icon}</div><div class="subject-info"><small>Lớp ${currentUser.grade} · ${subject}</small><strong>${chapterTitle}</strong><div class="subject-progress"><span style="width:${progress}%"></span></div></div><span class="subject-percent">${progress}%</span></button>`;
  }).join("") : '<div class="empty-state" style="grid-column:1/-1">Tài khoản chưa chọn môn học. Hãy cập nhật tại Hồ sơ cá nhân.</div>';

  document.querySelectorAll("[data-open-subject]").forEach((button) => {
    button.addEventListener("click", () => {
      showView("subjects");
      renderSubjectDetail(button.dataset.openSubject);
    });
  });

  const dueTasks = tasks.filter((task) => !task.done).slice(0,3);
  document.getElementById("todaySchedule").innerHTML = dueTasks.length ? dueTasks.map((task, index) => `
    <div class="timeline-item"><time>${["08:00","10:30","14:00"][index]}</time><div class="timeline-dot"></div><div class="timeline-content"><span>${task.subject}</span><strong>${task.title}</strong><small>${task.priority === "high" ? "Ưu tiên cao" : "Theo lịch cá nhân"}</small></div></div>
  `).join("") : '<div class="empty-state">Chưa có lịch học. Thêm nhiệm vụ để tạo lịch cá nhân.</div>';

  renderStreak();
}

function renderStreak() {
  if (!currentUser) return;
  const dates = currentUser.activityDates || [];
  document.getElementById("streakValue").textContent = calculateStreak(dates);
  document.getElementById("notificationDot").style.display = dates.length ? "block" : "none";
}

function calculateStreak(dates) {
  if (!dates.length) return 0;
  const set = new Set(dates);
  let count = 0;
  const cursor = new Date();
  while (set.has(cursor.toISOString().slice(0,10))) {
    count++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}
