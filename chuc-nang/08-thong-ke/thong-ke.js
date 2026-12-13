// Tổng hợp thời gian học, điểm bài làm và hoạt động theo ngày.
function renderAnalytics() {
  if (!currentUser) return;
  const attempts = currentUser.quizAttempts || [];
  const focusSessions = currentUser.focusSessions || [];
  const focusMinutes = focusSessions.reduce((sum, session) => sum + session.minutes, 0);
  const average = attempts.length ? Math.round(attempts.reduce((sum, item) => sum + item.percentage, 0) / attempts.length) : 0;
  const stats = [
    ["Thời gian học", `${Math.floor(focusMinutes/60)}h ${focusMinutes%60}p`, "Tính từ phiên Pomodoro đã hoàn thành"],
    ["Bài đã làm", String(attempts.length), "Tổng bài kiểm tra hợp lệ"],
    ["Tỷ lệ đúng", attempts.length ? `${average}%` : "Chưa có", "Trung bình các bài đã làm"]
  ];
  document.getElementById("analyticsStats").innerHTML = stats.map(([label, value, caption]) => `<article class="stat-card"><span>${label}</span><strong>${value}</strong><small>${caption}</small></article>`).join("");
  const lastSeven = Array.from({length:7}, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6-i));
    const key = date.toISOString().slice(0,10);
    const quizCount = attempts.filter((attempt) => attempt.submittedAt?.slice(0,10) === key).length;
    const focused = focusSessions.filter((session) => session.at?.slice(0,10) === key).reduce((sum, session) => sum + session.minutes, 0);
    return {key, value:quizCount * 30 + focused, label:date.toLocaleDateString("vi-VN",{weekday:"narrow"})};
  });
  const max = Math.max(1, ...lastSeven.map((day) => day.value));
  document.getElementById("barChart").innerHTML = lastSeven.map((day) => `<div class="bar-column"><div class="bar" style="height:${Math.max(day.value ? 18 : 4, day.value/max*180)}px"></div><span>${day.label}</span></div>`).join("");
  const activeDates = new Set(currentUser.activityDates || []);
  document.getElementById("streakCalendar").innerHTML = `<div class="streak-grid">${Array.from({length:14},(_,i) => {
    const date = new Date(); date.setDate(date.getDate()-13+i); const key=date.toISOString().slice(0,10);
    return `<div><div class="streak-day ${activeDates.has(key) ? "active" : ""}"></div><small>${date.toLocaleDateString("vi-VN",{day:"2-digit"})}</small></div>`;
  }).join("")}</div>`;
  renderStreak();
}
