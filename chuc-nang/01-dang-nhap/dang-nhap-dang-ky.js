// Xử lý gửi biểu mẫu đăng nhập, đăng ký và đăng xuất.
document.getElementById("loginForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const password = document.getElementById("loginPassword").value;
  if (!validEmail(email)) {
    document.getElementById("authError").textContent = "Email không đúng cấu trúc.";
    return;
  }
  const account = accounts.find((item) => item.email === email && item.password === password);
  if (!account) {
    document.getElementById("authError").textContent = "Email hoặc mật khẩu không đúng.";
    return;
  }
  currentUser = { ...account };
  saveCurrentUser();
  addNotification("Đăng nhập thành công", "Phiên học tập cá nhân đã được khởi động.", "account");
  openApp();
});

document.getElementById("demoLogin").addEventListener("click", () => {
  currentUser = { ...getDemoUser() };
  saveCurrentUser();
  addNotification("Tài khoản demo đã sẵn sàng", "Bạn có thể khám phá toàn bộ dữ liệu và bài luyện tập.", "account");
  openApp();
});

document.getElementById("registerForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const email = document.getElementById("registerEmail").value.trim().toLowerCase();
  const name = document.getElementById("registerName").value.trim();
  const password = document.getElementById("registerPassword").value;
  if (name.length < 2) {
    document.getElementById("authError").textContent = "Vui lòng nhập họ và tên.";
    return;
  }
  if (!validEmail(email)) {
    document.getElementById("authError").textContent = "Email không đúng cấu trúc.";
    return;
  }
  if (password.length < 6) {
    document.getElementById("authError").textContent = "Mật khẩu phải có ít nhất 6 ký tự.";
    return;
  }
  const subjects = getSelectedSubjects("registerSubjects");
  if (!subjects.length) {
    document.getElementById("authError").textContent = "Hãy chọn ít nhất một môn quan tâm.";
    return;
  }
  if (accounts.some((account) => account.email === email)) {
    document.getElementById("authError").textContent = "Email này đã được sử dụng.";
    return;
  }
  currentUser = {
    name,
    email,
    password,
    grade: document.getElementById("registerGrade").value,
    subjects,
    target: "8.5",
    xp: 0,
    quizAttempts: [],
    errors: [],
    focusSessions: [],
    activityDates: []
  };
  accounts.push(currentUser);
  saveAccounts();
  saveCurrentUser();
  addNotification("Tài khoản đã được tạo", `Chào mừng ${name}! Hồ sơ Lớp ${currentUser.grade} đã sẵn sàng.`, "account");
  openApp();
});

document.getElementById("logoutButton").addEventListener("click", () => {
  addNotification("Đăng xuất", "Phiên học tập đã kết thúc.", "account");
  sessionStorage.removeItem("studyPathCurrentUser");
  currentUser = null;
  openAuth();
});
