// Bộ đếm Pomodoro và lưu phiên tập trung đã hoàn thành.
let timerSeconds = 25 * 60;
let timerRunning = false;
let timerInterval;
function updateTimer() {
  const minutes = Math.floor(timerSeconds / 60);
  const seconds = timerSeconds % 60;
  document.getElementById("timerLabel").textContent = `${String(minutes).padStart(2,"0")}:${String(seconds).padStart(2,"0")}`;
}
document.getElementById("timerButton").addEventListener("click", (event) => {
  if (timerRunning) {
    clearInterval(timerInterval);
    timerRunning = false;
    event.currentTarget.textContent = "Tiếp tục";
    document.getElementById("timerStatus").textContent = "Đang tạm dừng";
  } else {
    timerRunning = true;
    event.currentTarget.textContent = "Tạm dừng";
    document.getElementById("timerStatus").textContent = "Đang tập trung";
    timerInterval = setInterval(() => {
      timerSeconds--;
      updateTimer();
      if (timerSeconds <= 0) {
        clearInterval(timerInterval);
        timerRunning = false;
        event.currentTarget.textContent = "Bắt đầu";
        document.getElementById("timerStatus").textContent = "Hoàn thành phiên học!";
        if (currentUser) {
          currentUser.focusSessions = currentUser.focusSessions || [];
          currentUser.focusSessions.push({minutes:25, at:new Date().toISOString()});
          currentUser.activityDates = currentUser.activityDates || [];
          const today = new Date().toISOString().slice(0,10);
          if (!currentUser.activityDates.includes(today)) currentUser.activityDates.push(today);
          currentUser.xp = (currentUser.xp || 0) + 10;
          saveCurrentUser();
          applyProfileToInterface();
          renderAnalytics();
          addNotification("Hoàn thành phiên tập trung", "Phiên Pomodoro 25 phút đã được ghi nhận, bạn nhận 10 XP.", "focus");
        }
        showToast("Hoàn thành phiên Pomodoro +10 XP");
      }
    }, 1000);
  }
});
document.getElementById("resetTimer").addEventListener("click", () => {
  clearInterval(timerInterval);
  timerRunning = false;
  timerSeconds = 25 * 60;
  updateTimer();
  document.getElementById("timerButton").textContent = "Bắt đầu";
  document.getElementById("timerStatus").textContent = "Sẵn sàng tập trung";
});
