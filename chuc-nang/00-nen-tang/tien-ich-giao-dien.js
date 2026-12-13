// Các tiện ích giao diện nhỏ dùng chung, như thông báo nhanh và tab đăng nhập.
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2600);
}

document.querySelectorAll("[data-auth-tab]").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll("[data-auth-tab]").forEach((item) => item.classList.remove("active"));
    tab.classList.add("active");
    const isLogin = tab.dataset.authTab === "login";
    document.getElementById("loginFormWrap").hidden = !isLogin;
    document.getElementById("registerFormWrap").hidden = isLogin;
    document.getElementById("authError").textContent = "";
  });
});
