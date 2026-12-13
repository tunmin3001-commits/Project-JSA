// Đồng bộ thông tin hồ sơ lên giao diện và xử lý cập nhật hồ sơ người dùng.
function applyProfileToInterface() {
  if (!currentUser) return;
  const firstName = currentUser.name.split(/\s+/)[0];
  const initials = userInitials(currentUser.name);
  document.getElementById("profileName").textContent = currentUser.name;
  document.getElementById("profileGrade").textContent = `Lớp ${currentUser.grade}`;
  document.getElementById("profileAvatar").textContent = initials;
  document.querySelector(".welcome-row h1").innerHTML = `Chào buổi sáng, ${firstName} <span>👋</span>`;
  document.getElementById("profileBigAvatar").textContent = initials;
  document.getElementById("profileBigName").textContent = currentUser.name;
  document.getElementById("profileBigEmail").textContent = currentUser.email;
  document.getElementById("profileBigRole").textContent = `Học sinh · Lớp ${currentUser.grade}`;
  document.getElementById("profileFullName").value = currentUser.name;
  document.getElementById("profileEmail").value = currentUser.email;
  document.getElementById("profileGradeSelect").value = currentUser.grade;
  document.getElementById("profileTarget").value = currentUser.target || "8.5";
  const xp = currentUser.xp || 0;
  document.getElementById("xpValue").textContent = xp.toLocaleString("vi-VN");
  const level = Math.floor(xp / 100) + 1;
  document.querySelector(".xp-next").textContent = `Còn ${100 - (xp % 100)} XP để lên cấp`;
  document.querySelector(".xp-progress span").style.width = `${xp % 100}%`;
  document.querySelector(".level-badge strong").textContent = level;
}

document.getElementById("profileForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const oldEmail = currentUser.email;
  const newEmail = document.getElementById("profileEmail").value.trim().toLowerCase();
  if (!validEmail(newEmail)) {
    showToast("Email không đúng cấu trúc");
    return;
  }
  if (newEmail !== oldEmail && accounts.some((account) => account.email === newEmail)) {
    showToast("Email này đã được sử dụng");
    return;
  }
  const subjects = getSelectedSubjects("profileSubjects");
  if (!subjects.length) {
    showToast("Hãy chọn ít nhất một môn quan tâm");
    return;
  }
  currentUser.name = document.getElementById("profileFullName").value.trim();
  currentUser.email = newEmail;
  currentUser.grade = document.getElementById("profileGradeSelect").value;
  currentUser.subjects = subjects;
  currentUser.target = document.getElementById("profileTarget").value;
  if (oldEmail !== newEmail) {
    const userTasks = localStorage.getItem(`studyPathTasks:${oldEmail}`);
    if (userTasks) localStorage.setItem(`studyPathTasks:${newEmail}`, userTasks);
  }
  saveAccounts();
  saveCurrentUser();
  applyProfileToInterface();
  selectedCurriculumSubject = null;
  selectedCurriculumChapter = null;
  renderSubjects();
  renderQuizOptions();
  addNotification("Cập nhật hồ sơ", `Thông tin cá nhân và môn học đã được lưu cho Lớp ${currentUser.grade}.`, "profile");
  showToast("Đã lưu thông tin hồ sơ");
});
