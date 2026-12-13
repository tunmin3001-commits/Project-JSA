// Đọc và ghi tài khoản, hồ sơ hiện tại cùng danh sách nhiệm vụ vào bộ nhớ trình duyệt.
function saveTasks() {
  if (!currentUser) return;
  localStorage.setItem(`studyPathTasks:${currentUser.email}`, JSON.stringify(tasks));
}

function userInitials(name) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}

function saveAccounts() {
  localStorage.setItem("studyPathAccounts", JSON.stringify(accounts));
}

function saveCurrentUser() {
  sessionStorage.setItem("studyPathCurrentUser", JSON.stringify(currentUser));
  if (currentUser) {
    accounts = accounts.map((account) => account.email === currentUser.email ? currentUser : account);
    saveAccounts();
  }
}

function loadUserData() {
  tasks = JSON.parse(localStorage.getItem(`studyPathTasks:${currentUser.email}`) || "null") || defaultTasks.map((task) => ({ ...task }));
  applyProfileToInterface();
}
