// Tạo, hiển thị và xử lý trạng thái đã đọc của thông báo.
function addNotification(title, message, type = "activity") {
  if (!currentUser) return;
  currentUser.notifications = currentUser.notifications || [];
  currentUser.notifications.unshift({
    id: `${Date.now()}_${Math.random().toString(36).slice(2,7)}`,
    title,
    message,
    type,
    read:false,
    createdAt:new Date().toISOString()
  });
  currentUser.notifications = currentUser.notifications.slice(0,50);
  saveCurrentUser();
  renderNotifications();
}

function formatNotificationTime(iso) {
  const date = new Date(iso);
  const diff = Date.now() - date.getTime();
  const minutes = Math.max(0, Math.floor(diff / 60000));
  if (minutes < 1) return "Vừa xong";
  if (minutes < 60) return `${minutes} phút trước`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} giờ trước`;
  return date.toLocaleDateString("vi-VN", { day:"2-digit", month:"2-digit" });
}

function renderNotifications() {
  if (!currentUser) return;
  currentUser.notifications = currentUser.notifications || [];
  const unread = currentUser.notifications.filter((item) => !item.read).length;
  const dot = document.getElementById("notificationDot");
  const count = document.getElementById("notificationCount");
  if (dot) dot.style.display = unread ? "block" : "none";
  if (count) {
    count.textContent = unread > 99 ? "99+" : String(unread);
    count.classList.toggle("visible", unread > 0);
  }

  const list = document.getElementById("notificationList");
  if (!list) return;
  if (!currentUser.notifications.length) {
    list.innerHTML = '<div class="notification-empty"><span>✓</span><strong>Chưa có hoạt động mới</strong><small>Các thao tác học tập sẽ xuất hiện tại đây.</small></div>';
    return;
  }
  list.innerHTML = currentUser.notifications.slice(0,12).map((item) => {
    const iconMap = { quiz:"?", task:"✓", xp:"★", focus:"◷", profile:"●", account:"◉", error:"!" };
    return `<article class="notification-item ${item.read ? "" : "unread"}" data-notification-id="${item.id}">
      <span class="notification-type ${item.type}">${iconMap[item.type] || "•"}</span>
      <div><strong>${escapeHtml(item.title)}</strong><p>${escapeHtml(item.message)}</p><small>${formatNotificationTime(item.createdAt)}</small></div>
    </article>`;
  }).join("");

  list.querySelectorAll(".notification-item").forEach((item) => {
    item.addEventListener("click", () => {
      const notification = currentUser.notifications.find((entry) => entry.id === item.dataset.notificationId);
      if (!notification) return;
      notification.read = true;
      saveCurrentUser();
      renderNotifications();
    });
  });
}

const notificationButton = document.getElementById("notificationButton");
const notificationPanel = document.getElementById("notificationPanel");
notificationButton.addEventListener("click", (event) => {
  event.stopPropagation();
  const open = notificationPanel.classList.toggle("open");
  notificationPanel.setAttribute("aria-hidden", String(!open));
  notificationButton.setAttribute("aria-expanded", String(open));
  if (open) renderNotifications();
});
document.getElementById("markNotificationsRead").addEventListener("click", () => {
  if (!currentUser) return;
  currentUser.notifications = (currentUser.notifications || []).map((item) => ({...item, read:true}));
  saveCurrentUser();
  renderNotifications();
  showToast("Đã đánh dấu tất cả thông báo là đã đọc");
});
document.addEventListener("click", (event) => {
  if (!event.target.closest(".notification-wrapper")) {
    notificationPanel.classList.remove("open");
    notificationPanel.setAttribute("aria-hidden", "true");
    notificationButton.setAttribute("aria-expanded", "false");
  }
});
