const defaultTasks = [];

let accounts = JSON.parse(localStorage.getItem("studyPathAccounts") || "[]");
let currentUser = JSON.parse(sessionStorage.getItem("studyPathCurrentUser") || "null");
let tasks = [];

const subjectColors = {
  "Vật lý": "#f3bd63",
  "Toán": "#6b8fbd",
  "Tiếng Anh": "#8b78b4",
  "Hóa học": "#79a68b"
};

let curriculumData = null;
let selectedCurriculumSubject = null;
let selectedCurriculumChapter = null;
let quizSession = null;
let quizTimerId = null;

async function loadCurriculumData() {
  if (curriculumData) return curriculumData;
  try {
    const response = await fetch("curriculum.json");
    if (!response.ok) throw new Error("Không tải được dữ liệu môn học");
    curriculumData = await response.json();
  } catch (error) {
    console.error(error);
    curriculumData = null;
  }
  return curriculumData;
}

function getCurriculumSubject(name) {
  if (!curriculumData) return null;
  return curriculumData.subjects.find((subject) =>
    subject.name === name || subject.app_label === name || subject.id === name
  ) || null;
}

function getGradeCurriculum(name) {
  const subject = getCurriculumSubject(name);
  if (!subject) return null;
  const grade = Number(currentUser?.grade || 12);
  return subject.grades.find((item) => Number(item.grade) === grade) || null;
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[character]));
}

function getCurriculumTopic(name, topicTitle) {
  const gradeData = getGradeCurriculum(name);
  if (!gradeData) return null;
  for (const chapter of gradeData.chapters || []) {
    const topic = (chapter.topics || []).find((item) => item.title === topicTitle);
    if (topic) return { chapter, topic };
  }
  return null;
}

function getCurriculumQuestions(name, topicTitle) {
  const match = topicTitle && topicTitle !== "Tất cả chủ đề"
    ? getCurriculumTopic(name, topicTitle)
    : null;
  if (match) return match.topic.questions || [];

  const gradeData = getGradeCurriculum(name);
  if (!gradeData) return [];
  return (gradeData.chapters || []).flatMap((chapter) =>
    (chapter.topics || []).flatMap((topic) => topic.questions || [])
  );
}

const AVAILABLE_SUBJECTS = ["Toán","Ngữ văn","Tiếng Anh","Vật lý","Hóa học","Sinh học","Lịch sử","Địa lý","Giáo dục công dân","Tin học","Công nghệ","Khoa học","Âm nhạc","Mỹ thuật","Thể dục"];

const SUBJECT_CATALOG = {
  "Toán": {
    icon:"∑", chapters:[
      ["Số và phép tính","Số tự nhiên, phân số, số thập phân, số nguyên, biểu thức và phép tính."],
      ["Hình học","Đo lường, hình phẳng, hình khối, góc, chu vi, diện tích và thể tích."],
      ["Đại số và hàm số","Biểu thức đại số, phương trình, bất phương trình và hàm số."],
      ["Thống kê và xác suất","Thu thập, biểu diễn dữ liệu, xác suất và phân tích số liệu."]
    ],
    topics:["Số học cơ bản","Phân số","Hàm số","Phương trình","Hình học","Xác suất"]
  },
  "Ngữ văn": {
    icon:"V", chapters:[
      ["Đọc - hiểu văn bản","Xác định ý chính, nhân vật, luận điểm, hình thức và ý nghĩa văn bản."],
      ["Tiếng Việt","Từ vựng, ngữ pháp, câu, biện pháp tu từ và phép liên kết."],
      ["Tập làm văn","Viết đoạn, bài văn kể chuyện, miêu tả, thuyết minh và nghị luận."],
      ["Văn học","Nhận biết tác phẩm, tác giả, thể loại và giá trị nội dung."]
    ],
    topics:["Đọc hiểu","Từ vựng","Ngữ pháp","Luyện viết","Tác phẩm"]
  },
  "Tiếng Anh": {
    icon:"A", chapters:[
      ["Ngữ âm","Phiên âm, trọng âm và các quy tắc phát âm cơ bản."],
      ["Từ vựng","Từ theo chủ đề, từ ghép, cụm động từ và cách sử dụng từ."],
      ["Ngữ pháp","Thì, câu điều kiện, câu bị động, mệnh đề và câu gián tiếp."],
      ["Kỹ năng","Nghe, nói, đọc hiểu và viết theo bối cảnh thực tế."]
    ],
    topics:["Thì động từ","Câu điều kiện","Từ vựng","Đọc hiểu","Viết đoạn"]
  },
  "Vật lý": {
    icon:"⚡", chapters:[
      ["Cơ học","Chuyển động, lực, công, năng lượng và động lượng."],
      ["Nhiệt học","Nhiệt độ, nhiệt lượng, chất khí và các quá trình nhiệt."],
      ["Điện học","Điện tích, điện trường, dòng điện, mạch điện và công suất."],
      ["Quang học","Gương, thấu kính, ánh sáng và các hiện tượng quang học."]
    ],
    topics:["Chuyển động","Lực","Năng lượng","Điện học","Dao động","Sóng cơ","Quang học"]
  },
  "Hóa học": {
    icon:"⚗", chapters:[
      ["Nguyên tử và bảng tuần hoàn","Cấu tạo nguyên tử, hạt nhân, electron và quy luật tuần hoàn."],
      ["Liên kết hóa học","Liên kết ion, cộng hóa trị, phân tử và tinh thể."],
      ["Phản ứng hóa học","Phương trình phản ứng, tính toán hóa học và tốc độ phản ứng."],
      ["Hóa vô cơ và hữu cơ","Tính chất, điều chế và ứng dụng của chất vô cơ, hữu cơ."]
    ],
    topics:["Nguyên tử","Liên kết","Phản ứng","Tính toán","Cân bằng","Hữu cơ"]
  },
  "Sinh học": {
    icon:"◉", chapters:[
      ["Tế bào","Cấu trúc tế bào, trao đổi chất và phân chia tế bào."],
      ["Di truyền","Gen, ADN, NST, di truyền Mendel và biến dị."],
      ["Sinh vật và môi trường","Quần thể, quần xã, hệ sinh thái và chu trình vật chất."],
      ["Cơ thể sinh vật","Cấu trúc cơ quan, quá trình sinh lí và sức khỏe."]
    ],
    topics:["Tế bào","Di truyền","Tiến hóa","Sinh thái","Cơ thể"]
  },
  "Lịch sử": {
    icon:"⌛", chapters:[["Thời gian và nguồn sử liệu","Cách xác định thời gian, nguồn tư liệu và bối cảnh lịch sử."],["Xã hội cổ đại","Sự hình thành nhà nước, văn minh và trao đổi văn hóa."],["Thời trung đại","Quốc gia, xã hội, tôn giáo và phát triển kinh tế."],["Thời hiện đại","Cách mạng, chiến tranh, hòa bình và hội nhập."]],
    topics:["Sử liệu","Cổ đại","Trung đại","Hiện đại","Chiến tranh","Hội nhập"]
  },
  "Địa lý": {
    icon:"◎", chapters:[["Bản đồ","Kí hiệu, tỉ lệ, tọa độ và phương pháp biểu hiện bản đồ."],["Trái Đất","Vũ trụ, vận động Trái Đất và hệ quả địa lí."],["Khí hậu và địa hình","Khí quyển, thủy quyển, địa hình và tài nguyên."],["Dân cư và kinh tế","Dân số, đô thị hóa, ngành kinh tế và vùng lãnh thổ."]],
    topics:["Bản đồ","Trái Đất","Khí hậu","Địa hình","Dân cư","Kinh tế"]
  },
  "Giáo dục công dân": { icon:"⚖", chapters:[["Con người và xã hội","Quyền, nghĩa vụ, đạo đức và trách nhiệm cá nhân."],["Pháp luật","Hệ thống pháp luật, kĩ năng tuân thủ và thực thi."],["Gia đình và nhà trường","Giá trị gia đình, học tập và các mối quan hệ xã hội."],["Công dân toàn cầu","Quyền con người, bảo vệ môi trường và hòa nhập."]], topics:["Đạo đức","Pháp luật","Gia đình","Công dân"] },
  "Tin học": { icon:"<>", chapters:[["Máy tính và dữ liệu","Phần cứng, phần mềm, hệ điều hành và xử lí dữ liệu."],["Mạng máy tính","Internet, an toàn mạng, tìm kiếm và chia sẻ thông tin."],["Lập trình","Thuật toán, biến, cấu trúc điều khiển và dữ liệu."],["Ứng dụng","Văn bản, bảng tính, trình chiếu và giải quyết vấn đề."]], topics:["Máy tính","Mạng","Thuật toán","Lập trình","Ứng dụng"] },
  "Công nghệ": { icon:"⚙", chapters:[["Kĩ thuật và thiết kế","Bản vẽ kĩ thuật, quy trình thiết kế và an toàn lao động."],["Vật liệu","Tính chất, lựa chọn và chế tạo vật liệu."],["Năng lượng","Nguồn năng lượng, chuyển hóa và sử dụng tiết kiệm."],["Công nghệ thực tế","Cơ khí, nông nghiệp, điện tử và ứng dụng trong đời sống."]], topics:["Thiết kế","Vật liệu","Năng lượng","Cơ khí"] },
  "Khoa học": { icon:"🔬", chapters:[["Thế giới sống","Sinh vật, cơ thể, môi trường và sức khỏe."],["Vật chất","Chất, lực, chuyển động, năng lượng và ánh sáng."],["Trái Đất","Đất đá, khí quyển, nước và thiên tai."],["Kĩ thuật","Quan sát, thí nghiệm, đo lường và giải thích hiện tượng."]], topics:["Sinh vật","Vật chất","Năng lượng","Trái Đất","Thí nghiệm"] },
  "Âm nhạc": { icon:"♪", chapters:[["Nhịp điệu","Tiết tấu, nhịp, phách và hình thức âm nhạc."],["Giai điệu","Cao độ, gam, quãng và kí hiệu nhạc."],["Hòa thanh","Hợp âm, bè, hòa âm và phối hợp."],["Âm nhạc văn hóa","Thể loại, dân ca, nhạc cụ và biểu diễn."]], topics:["Nhịp điệu","Giai điệu","Hòa thanh","Biểu diễn"] },
  "Mỹ thuật": { icon:"◈", chapters:[["Màu sắc","Màu cơ bản, tương phản, sắc độ và cảm xúc."],["Hình họa","Đường nét, hình khối, bố cục và chất liệu."],["Tạo hình","Vẽ, nặn, cắt dán và thiết kế."],["Thẩm mỹ","Nghệ thuật truyền thống, ứng dụng và đánh giá tác phẩm."]], topics:["Màu sắc","Hình họa","Tạo hình","Thẩm mỹ"] },
  "Thể dục": { icon:"●", chapters:[["Khởi động","Kĩ thuật khởi động, sức bền, dẻo dai và an toàn."],["Điền kinh","Chạy, nhảy, ném và quy tắc thi đấu."],["Trò chơi thể thao","Động tác cá nhân, chiến thuật và tinh thần đồng đội."],["Chăm sóc sức khỏe","Chế độ vận động, dinh dưỡng, ngủ và phòng chấn thương."]], topics:["Khởi động","Điền kinh","Thể thao","Sức khỏe"] }
};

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

function loadUserData() {
  tasks = JSON.parse(localStorage.getItem(`studyPathTasks:${currentUser.email}`) || "null") || defaultTasks.map((task) => ({ ...task }));
  applyProfileToInterface();
}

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

function openAuth() {
  document.getElementById("authScreen").classList.remove("hidden");
  document.getElementById("loginEmail").focus();
}

function renderTasks() {
  ["dashboardTasks", "plannerTasks"].forEach((containerId) => {
    const container = document.getElementById(containerId);
    if (!container) return;
    const items = containerId === "dashboardTasks" ? tasks.slice(0, 5) : tasks;
    container.innerHTML = items.map((task) => `
      <div class="task-row ${task.done ? "done" : ""}" data-task-id="${task.id}">
        <button class="task-check" type="button" aria-label="${task.done ? "Mở lại" : "Hoàn thành"}"></button>
        <div class="task-main">
          <span class="task-name">${task.title}</span>
          <div class="task-meta"><span class="subject-dot" style="background:${subjectColors[task.subject] || "#77a08a"}"></span><span>${task.subject}</span><span>•</span><span>Hôm nay</span></div>
        </div>
        <span class="priority-badge ${task.priority}">${task.priority === "high" ? "Cao" : task.priority === "medium" ? "TB" : "Thấp"}</span>
      </div>
    `).join("");
  });

  const doneCount = tasks.filter((task) => task.done).length;
  document.getElementById("completedToday").textContent = `${doneCount}/${tasks.length}`;
}

function showView(viewName) {
  document.querySelectorAll(".view").forEach((view) => view.classList.remove("active"));
  document.querySelectorAll(".nav-link").forEach((link) => link.classList.remove("active"));
  const view = document.getElementById(`${viewName}View`);
  if (view) view.classList.add("active");
  const navLink = document.querySelector(`.nav-link[data-view="${viewName}"]`);
  if (navLink) navLink.classList.add("active");
  document.getElementById("sidebar").classList.remove("open");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-view]").forEach((element) => {
  element.addEventListener("click", (event) => {
    event.preventDefault();
    showView(element.dataset.view);
  });
});

document.getElementById("menuButton").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("open");
});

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

document.addEventListener("click", (event) => {
  const check = event.target.closest(".task-check");
  if (check) {
    const row = check.closest(".task-row");
    const task = tasks.find((item) => item.id === Number(row.dataset.taskId));
    if (!task) return;
    task.done = !task.done;
    currentUser.taskRewards = currentUser.taskRewards || [];
    if (task.done && !currentUser.taskRewards.includes(task.id)) {
      currentUser.xp = (currentUser.xp || 0) + 10;
      currentUser.taskRewards.push(task.id);
      saveCurrentUser();
      applyProfileToInterface();
      addNotification("Hoàn thành nhiệm vụ", `Bạn đã hoàn thành "${task.title}" và nhận 10 XP.`, "task");
    } else if (!task.done) {
      addNotification("Mở lại nhiệm vụ", `Nhiệm vụ "${task.title}" đã được chuyển về chưa hoàn thành.`, "task");
    }
    saveTasks();
    renderTasks();
    showToast(task.done ? "Đã hoàn thành nhiệm vụ +10 XP" : "Đã mở lại nhiệm vụ");
  }
});

const modal = document.getElementById("taskModal");
document.querySelectorAll("[data-open-task]").forEach((button) => {
  button.addEventListener("click", () => {
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.getElementById("taskTitle").focus();
  });
});
document.querySelector("[data-close-task]").addEventListener("click", closeTaskModal);
modal.addEventListener("click", (event) => {
  if (event.target === modal) closeTaskModal();
});
function closeTaskModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.getElementById("taskForm").reset();
}

document.getElementById("taskForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const title = document.getElementById("taskTitle").value.trim();
  if (!title) return;
  tasks.unshift({
    id: Date.now(),
    title,
    subject: document.getElementById("taskSubject").value,
    priority: document.getElementById("taskPriority").value,
    done: false,
    day: (new Date().getDay()+6)%7
  });
  saveTasks();
  renderTasks();
  closeTaskModal();
  addNotification("Thêm nhiệm vụ mới", `"${title}" đã được thêm vào môn ${document.getElementById("taskSubject").value}.`, "task");
  showToast("Đã thêm nhiệm vụ mới");
});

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

function validEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(email);
}

function subjectCheckboxes(containerId, selectedSubjects = []) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = AVAILABLE_SUBJECTS.map((subject) => `
    <label class="subject-checkbox"><input type="checkbox" value="${subject}" ${selectedSubjects.includes(subject) ? "checked" : ""}><span>${subject}</span></label>
  `).join("");
}

function getSelectedSubjects(containerId) {
  return [...document.querySelectorAll(`#${containerId} input:checked`)].map((input) => input.value);
}

function initializeAuthControls() {
  const gradeSelects = [document.getElementById("registerGrade"), document.getElementById("profileGradeSelect")];
  gradeSelects.forEach((select) => {
    if (!select) return;
    select.innerHTML = Array.from({length:12}, (_, i) => `<option value="${i + 1}">Lớp ${i + 1}</option>`).join("");
  });
  subjectCheckboxes("registerSubjects", ["Toán"]);
  document.getElementById("registerGrade").value = "12";
  subjectCheckboxes("profileSubjects", currentUser ? currentUser.subjects : ["Toán"]);
  const taskSubject = document.getElementById("taskSubject");
  if (taskSubject) {
    const subjects = currentUser?.subjects?.length ? currentUser.subjects : ["Toán","Ngữ văn","Tiếng Anh","Vật lý","Hóa học","Sinh học"];
    taskSubject.innerHTML = subjects.map((subject) => `<option>${subject}</option>`).join("");
  }
}

function getUserSubjects() {
  if (!currentUser) return [];
  if (Array.isArray(currentUser.subjects)) return currentUser.subjects;
  return currentUser.subject ? [currentUser.subject] : [];
}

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
    const catalog = SUBJECT_CATALOG[subject] || {icon:"•"};
    const chapterTitle = gradeData?.chapters?.[0]?.title || "Chưa có chương";
    const topicAttempts = attempts.filter((item) => item.subject === subject);
    const progress = topicAttempts.length ? Math.round(topicAttempts.reduce((sum, item) => sum + item.percentage, 0) / topicAttempts.length) : 0;
    return `<button class="subject-card" type="button" data-open-subject="${subject}"><div class="subject-icon physics">${catalog.icon}</div><div class="subject-info"><small>Lớp ${currentUser.grade} · ${subject}</small><strong>${chapterTitle}</strong><div class="subject-progress"><span style="width:${progress}%"></span></div></div><span class="subject-percent">${progress}%</span></button>`;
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

function renderSubjects(selectedSubject) {
  if (!currentUser) return;
  const subjects = getUserSubjects();
  document.getElementById("subjectsSubtitle").textContent = `Lớp ${currentUser.grade} · ${subjects.length} môn đã đăng ký`;
  document.getElementById("subjectFilterRow").innerHTML = subjects.map((subject) => `<button class="subject-filter ${subject === selectedSubject ? "active" : ""}" type="button" data-filter-subject="${subject}">${subject}</button>`).join("") || '<span class="empty-state">Chưa chọn môn học</span>';
  document.querySelectorAll("[data-filter-subject]").forEach((button) => button.addEventListener("click", () => renderSubjects(button.dataset.filterSubject)));
  document.getElementById("subjectsGrid").innerHTML = subjects.map((subject) => {
    const gradeData = getGradeCurriculum(subject);
    const catalog = SUBJECT_CATALOG[subject] || {icon:"•"};
    const chapterCount = gradeData?.chapters?.length || 0;
    const topicCount = gradeData?.chapters?.reduce((sum, chapter) => sum + (chapter.topics?.length || 0), 0) || 0;
    const statusLabel = gradeData?.status === "core" ? "Bắt buộc" : gradeData?.status === "elective" ? "Tự chọn" : gradeData?.status === "integrated" ? "Tích hợp" : "Nội dung";
    return `<article class="subject-page-card" data-subject-card="${subject}"><div class="subject-card-top"><div class="subject-icon physics">${catalog.icon}</div><span class="curriculum-status">${statusLabel}</span></div><h3>${subject}</h3><p>Lớp ${currentUser.grade} · ${chapterCount} chương · ${topicCount} chủ đề</p><div class="subject-card-progress"><span>${gradeData?.official_subject_name || subject}</span></div></article>`;
  }).join("");
  document.querySelectorAll("[data-subject-card]").forEach((card) => card.addEventListener("click", () => renderSubjectDetail(card.dataset.subjectCard)));
  if (subjects.length) renderSubjectDetail(selectedSubject || subjects[0]);
  else document.getElementById("subjectDetailCard").innerHTML = '<div class="knowledge-empty"><div><div class="knowledge-empty-icon">＋</div><h2>Chưa có môn học</h2><p>Cập nhật môn quan tâm trong Hồ sơ cá nhân.</p></div></div>';
}

function renderSubjectDetail(subject) {
  selectedCurriculumSubject = subject;
  const gradeData = getGradeCurriculum(subject);
  const card = document.getElementById("subjectDetailCard");
  if (!card) return;
  if (!gradeData) {
    card.innerHTML = '<div class="knowledge-empty"><div><div class="knowledge-empty-icon">◎</div><h2>Chưa có dữ liệu lớp</h2><p>Hiện chưa có nội dung này trong bộ chương trình cho môn và lớp đã chọn.</p></div></div>';
    return;
  }
  const chapters = gradeData.chapters || [];
  if (!selectedCurriculumChapter || !chapters.some((chapter) => chapter.id === selectedCurriculumChapter)) {
    selectedCurriculumChapter = chapters[0]?.id || null;
  }
  const statusLabel = gradeData.status === "core" ? "Bắt buộc" : gradeData.status === "elective" ? "Tự chọn" : gradeData.status === "integrated" ? "Tích hợp" : "Nội dung";
  card.innerHTML = `
    <div class="curriculum-detail-header">
      <div><p class="eyebrow">${subject} · Lớp ${currentUser.grade}</p><h2>${gradeData.official_subject_name || subject}</h2></div>
      <span class="curriculum-status">${statusLabel}</span>
    </div>
    ${gradeData.delivery_note ? `<p class="curriculum-note">${gradeData.delivery_note}</p>` : ""}
    <div class="chapter-tabs">${chapters.map((chapter) => `<button type="button" class="chapter-tab ${chapter.id === selectedCurriculumChapter ? "active" : ""}" data-chapter-id="${chapter.id}">${chapter.title}</button>`).join("")}</div>
    <div id="curriculumTopicList"></div>
  `;
  card.querySelectorAll("[data-chapter-id]").forEach((button) => {
    button.addEventListener("click", () => {
      selectedCurriculumChapter = button.dataset.chapterId;
      renderSubjectDetail(subject);
    });
  });
  renderCurriculumTopics(subject);
}

function renderCurriculumTopics(subject) {
  const gradeData = getGradeCurriculum(subject);
  const chapter = gradeData?.chapters?.find((item) => item.id === selectedCurriculumChapter);
  const container = document.getElementById("curriculumTopicList");
  if (!container) return;
  if (!chapter) {
    container.innerHTML = '<div class="empty-state">Chương này chưa có chủ đề lý thuyết.</div>';
    return;
  }
  container.innerHTML = `
    <article class="chapter-overview"><span>${chapter.description || "Nội dung chương"}</span></article>
    <div class="topic-stack">${(chapter.topics || []).map((topic, index) => `
      <details class="topic-card" ${index === 0 ? "open" : ""}>
        <summary><span>${topic.title}</span><small>${topic.content_type === "theory" ? "Lý thuyết" : "Nội dung học tập"}</small></summary>
        <div class="topic-content">
          <p>${topic.theory || "Nội dung đang được hoàn thiện."}</p>
          ${(topic.key_points || []).length ? `<h4>Điểm cần nhớ</h4><ul>${topic.key_points.map((point) => `<li>${point}</li>`).join("")}</ul>` : ""}
        </div>
      </details>
    `).join("")}</div>
  `;
}

function renderQuizOptions() {
  if (!currentUser) return;
  const subjects = getUserSubjects();
  const subject = subjects[0] || "";
  const gradeData = getGradeCurriculum(subject);
  const topics = gradeData?.chapters?.flatMap((chapter) =>
    (chapter.topics || []).map((topic) => topic.title)
  ) || [];
  const bankCount = getCurriculumQuestions(subject, "Tất cả chủ đề").length;
  document.getElementById("quizLayout").innerHTML = `
    <article class="card quiz-builder"><div class="card-heading"><div><p class="eyebrow">Tạo bài kiểm tra</p><h2>Bộ câu hỏi cá nhân</h2></div><span class="quiz-ready" id="quizReadyCount">${bankCount} câu sẵn sàng</span></div><div class="quiz-selectors"><label>Môn học<select id="quizSubject">${subjects.map((item) => `<option>${item}</option>`).join("") || '<option value="">Chưa chọn môn</option>'}</select></label><label>Chủ đề<select id="quizTopic">${'<option>Tất cả chủ đề</option>' + topics.map((topic) => `<option>${topic}</option>`).join("")}</select></label><label>Mức độ<select id="quizType"><option value="all">Hỗn hợp</option><option value="easy">Nhận biết</option><option value="medium">Thông hiểu</option><option value="hard">Vận dụng</option></select></label></div><div class="quiz-options"><label>Số câu<select id="questionCount"><option value="5">5 câu</option><option value="10" selected>10 câu</option><option value="15">15 câu</option></select></label><label>Thời gian<select id="quizTime"><option value="10">10 phút</option><option value="15" selected>15 phút</option><option value="20">20 phút</option></select></label></div><button class="primary-button full-button" type="button" id="startQuiz">Bắt đầu làm bài</button></article>
    <article class="card quiz-history"><div class="card-heading"><div><p class="eyebrow">Lịch sử cá nhân</p><h2>Bài gần nhất</h2></div></div><div id="quizHistoryList" class="quiz-history-list"></div></article>
  `;
  document.getElementById("startQuiz").addEventListener("click", startQuizFlow);
  document.getElementById("quizSubject").addEventListener("change", () => {
    const nextSubject = document.getElementById("quizSubject").value;
    const nextGradeData = getGradeCurriculum(nextSubject);
    const nextTopics = nextGradeData?.chapters?.flatMap((chapter) =>
      (chapter.topics || []).map((topic) => topic.title)
    ) || [];
    document.getElementById("quizTopic").innerHTML = '<option>Tất cả chủ đề</option>' + nextTopics.map((topic) => `<option>${topic}</option>`).join("");
    document.getElementById("quizReadyCount").textContent = `${getCurriculumQuestions(nextSubject, "Tất cả chủ đề").length} câu sẵn sàng`;
  });
  renderQuizHistory();
}


function renderQuizHistory() {
  if (!currentUser) return;
  const container = document.getElementById("quizHistoryList");
  if (!container) return;
  const attempts = currentUser.quizAttempts || [];
  container.innerHTML = attempts.length ? attempts.slice(0,5).map((attempt) => `
    <div class="history-row"><span class="history-score ${attempt.percentage >= 80 ? "good" : ""}">${attempt.percentage}%</span><div><strong>${attempt.subject}</strong><small>${attempt.topic} · ${new Date(attempt.submittedAt).toLocaleDateString("vi-VN")}</small></div><span>${attempt.score}/${attempt.total}</span></div>
  `).join("") : '<div class="empty-state">Chưa có bài làm. Hoàn thành bài kiểm tra đầu tiên để tạo lịch sử thật.</div>';
}

function renderErrors() {
  if (!currentUser) return;
  const container = document.getElementById("errorsLayout");
  if (!container) return;
  const errors = currentUser.errors || [];
  container.innerHTML = errors.length ? errors.map((error, index) => `
    <article class="error-card"><div class="error-card-top"><span class="eyebrow">${error.subject} · ${error.topic}</span><span class="error-status">Cần ôn</span></div><h3>${error.question}</h3><p><strong>Đáp án bạn chọn:</strong> ${error.selected || "Bỏ trống"}</p><p><strong>Đáp án đúng:</strong> ${error.correct}</p><p><strong>Giải thích:</strong> ${error.explanation}</p><button class="text-button" type="button" data-review-error="${index}">Ôn lại câu này →</button></article>
  `).join("") : '<div class="empty-state" style="grid-column:1/-1">Sổ lỗi sai trống. Chỉ câu sai được lưu sau khi bạn làm bài kiểm tra.</div>';
  document.querySelectorAll("[data-review-error]").forEach((button) => button.addEventListener("click", () => showToast("Câu này đã được thêm vào ưu tiên ôn tập")));
}

function renderKnowledgeMap() {
  if (!currentUser) return;
  const card = document.getElementById("knowledgeCard");
  if (!card) return;
  const attempts = currentUser.quizAttempts || [];
  if (!attempts.length) {
    card.innerHTML = '<div class="knowledge-empty"><div><div class="knowledge-empty-icon">◎</div><h2>Bản đồ chưa được tạo</h2><p>Hãy hoàn thành ít nhất một bài luyện tập. Hệ thống sẽ tính tỷ lệ đúng theo từng chủ đề để xác định trạng thái kiến thức của bạn.</p></div></div>';
    return;
  }
  const grouped = {};
  attempts.forEach((attempt) => {
    const key = `${attempt.subject} · ${attempt.topic}`;
    grouped[key] = grouped[key] || [];
    grouped[key].push(attempt.percentage);
  });
  const entries = Object.entries(grouped).slice(0,3);
  card.innerHTML = `
    <div class="knowledge-map-real"><div class="knowledge-root">${currentUser.subjects?.[0] || "Kiến thức"}</div><div class="knowledge-lines"></div>
    ${entries.map(([name, values], index) => {
      const accuracy = Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
      const status = accuracy >= 80 ? "good" : accuracy >= 50 ? "progress" : "weak";
      const label = accuracy >= 80 ? "Nắm vững" : accuracy >= 50 ? "Đang tiến bộ" : "Cần cải thiện";
      return `<article class="knowledge-topic ${status} topic-${["a","b","c"][index]}"><strong>${name}</strong><small>${accuracy}% · ${label}</small></article>`;
    }).join("")}</div>
  `;
}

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

function getDemoUser() {
  let demo = accounts.find((account) => account.email === "demo@studypath.vn");
  if (!demo) {
    demo = { name:"Thanh Hương", email:"demo@studypath.vn", password:"123456", grade:"12", subjects:["Vật lý","Toán","Hóa học"], target:"8.5", xp:0, quizAttempts:[], errors:[], focusSessions:[], activityDates:[] };
    accounts.push(demo);
    saveAccounts();
  }
  return demo;
}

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

document.getElementById("logoutButton").addEventListener("click", () => {
  addNotification("Đăng xuất", "Phiên học tập đã kết thúc.", "account");
  sessionStorage.removeItem("studyPathCurrentUser");
  currentUser = null;
  openAuth();
});

function startQuizFlow() {
  const subject = document.getElementById("quizSubject").value;
  const topic = document.getElementById("quizTopic").value;
  const difficulty = document.getElementById("quizType").value;
  let pool = getCurriculumQuestions(subject, topic);
  if (difficulty !== "all") {
    pool = pool.filter((question) => question.difficulty === difficulty);
  }
  const count = Math.min(Number(document.getElementById("questionCount").value), pool.length);
  const selectedQuestions = pool.slice(0, count).map((question) => ({...question}));
  if (!selectedQuestions.length) {
    showToast("Chưa có câu hỏi phù hợp với lựa chọn");
    return;
  }

  clearInterval(quizTimerId);
  quizSession = {
    subject, topic, questions:selectedQuestions, index:0,
    answers:{}, startedAt:new Date().toISOString(),
    timeLeft:Number(document.getElementById("quizTime").value) * 60
  };
  renderQuizQuestion();
  quizTimerId = setInterval(() => {
    if (!quizSession) return clearInterval(quizTimerId);
    quizSession.timeLeft -= 1;
    const timer = document.getElementById("quizTimer");
    if (timer) timer.textContent = formatQuizTime(quizSession.timeLeft);
    if (quizSession.timeLeft <= 0) finishQuizSession(true);
  }, 1000);
}

function formatQuizTime(seconds) {
  const safe = Math.max(0, seconds);
  return `${String(Math.floor(safe / 60)).padStart(2,"0")}:${String(safe % 60).padStart(2,"0")}`;
}

function renderQuizQuestion() {
  if (!quizSession) return;
  const quizLayout = document.getElementById("quizLayout");
  const question = quizSession.questions[quizSession.index];
  const selectedAnswer = quizSession.answers[question.id];
  const progress = Math.round(((quizSession.index + 1) / quizSession.questions.length) * 100);
  const difficultyLabel = question.difficulty === "easy" ? "Nhận biết" : question.difficulty === "medium" ? "Thông hiểu" : "Vận dụng";
  quizLayout.innerHTML = `
    <article class="card quiz-taking">
      <div class="quiz-taking-header">
        <div><p class="eyebrow">${escapeHtml(quizSession.subject)} · ${escapeHtml(quizSession.topic)}</p><h2>Câu ${quizSession.index + 1} / ${quizSession.questions.length}</h2></div>
        <div class="quiz-header-actions"><span class="quiz-difficulty">${difficultyLabel}</span><span class="quiz-timer" id="quizTimer">${formatQuizTime(quizSession.timeLeft)}</span><button class="quiz-exit" type="button" id="exitQuiz">Thoát bài</button></div>
      </div>
      <div class="question-progress"><span style="width:${progress}%"></span></div>
      <div class="quiz-question-body">
        <h3>${escapeHtml(question.question)}</h3>
        <div class="quiz-answer-grid">
          ${(question.options || []).map((option) => `
            <button type="button" class="answer-button ${selectedAnswer === option.id ? "selected" : ""}" data-answer="${option.id}">
              <span class="answer-key">${option.id}</span><span>${escapeHtml(option.text)}</span>
            </button>
          `).join("")}
        </div>
      </div>
      <div class="quiz-navigation">
        <button type="button" class="secondary-button" id="prevQuizQuestion" ${quizSession.index === 0 ? "disabled" : ""}>← Câu trước</button>
        ${quizSession.index < quizSession.questions.length - 1
          ? '<button type="button" class="primary-button" id="nextQuizQuestion">Câu tiếp theo →</button>'
          : '<button type="button" class="primary-button" id="submitQuizAnswer">Nộp bài</button>'}
      </div>
    </article>
    <aside class="card quiz-side-panel">
      <p class="eyebrow">Tiến độ</p><h2>${quizSession.questions.filter((item) => quizSession.answers[item.id]).length}/${quizSession.questions.length} câu đã trả lời</h2>
      <div class="quiz-question-map">${quizSession.questions.map((item, index) => `<button type="button" class="${index === quizSession.index ? "active" : ""} ${quizSession.answers[item.id] ? "answered" : ""}" data-go-question="${index}">${index + 1}</button>`).join("")}</div>
      ${quizSession.topic !== "Tất cả chủ đề" ? `<div class="quiz-topic-tip"><span>Chủ đề</span><strong>${escapeHtml(quizSession.topic)}</strong></div>` : ""}
    </aside>
  `;

  document.getElementById("exitQuiz").addEventListener("click", exitQuizSession);
  document.querySelectorAll("[data-answer]").forEach((button) => {
    button.addEventListener("click", () => {
      quizSession.answers[question.id] = button.dataset.answer;
      renderQuizQuestion();
    });
  });
  document.querySelectorAll("[data-go-question]").forEach((button) => {
    button.addEventListener("click", () => {
      quizSession.index = Number(button.dataset.goQuestion);
      renderQuizQuestion();
    });
  });
  const prevButton = document.getElementById("prevQuizQuestion");
  if (prevButton) prevButton.addEventListener("click", () => {
    if (quizSession.index > 0) { quizSession.index -= 1; renderQuizQuestion(); }
  });
  const nextButton = document.getElementById("nextQuizQuestion");
  if (nextButton) nextButton.addEventListener("click", () => {
    if (quizSession.index < quizSession.questions.length - 1) { quizSession.index += 1; renderQuizQuestion(); }
  });
  const submitButton = document.getElementById("submitQuizAnswer");
  if (submitButton) submitButton.addEventListener("click", () => finishQuizSession(false));
}

function exitQuizSession() {
  if (!window.confirm("Thoát bài luyện tập? Kết quả chưa nộp sẽ không được lưu.")) return;
  clearInterval(quizTimerId);
  quizTimerId = null;
  quizSession = null;
  addNotification("Thoát bài luyện tập", "Bài làm chưa nộp đã được hủy.", "quiz");
  renderQuizOptions();
  showToast("Đã thoát bài luyện tập");
}

function finishQuizSession(timedOut) {
  if (!quizSession) return;
  clearInterval(quizTimerId);
  quizTimerId = null;

  let score = 0;
  const wrongAnswers = [];
  quizSession.questions.forEach((question) => {
    const selectedId = quizSession.answers[question.id];
    if (selectedId === question.correct_answer) {
      score += question.points || 1;
    } else {
      const selectedOption = (question.options || []).find((option) => option.id === selectedId);
      const correctOption = (question.options || []).find((option) => option.id === question.correct_answer);
      wrongAnswers.push({
        subject:quizSession.subject,
        topic:quizSession.topic === "Tất cả chủ đề" ? question.source_topic || "Nhiều chủ đề" : quizSession.topic,
        question:question.question,
        selected:selectedOption?.text || "Chưa trả lời",
        correct:correctOption?.text || question.correct_answer,
        explanation:question.explanation,
        at:new Date().toISOString()
      });
    }
  });

  const percentage = Math.round((score / quizSession.questions.length) * 100);
  const attempt = {
    id:Date.now(),
    subject:quizSession.subject,
    topic:quizSession.topic,
    score,
    total:quizSession.questions.length,
    percentage,
    startedAt:quizSession.startedAt,
    submittedAt:new Date().toISOString(),
    timedOut:Boolean(timedOut)
  };

  currentUser.quizAttempts = currentUser.quizAttempts || [];
  currentUser.errors = currentUser.errors || [];
  currentUser.activityDates = currentUser.activityDates || [];
  currentUser.quizAttempts.unshift(attempt);
  currentUser.errors.unshift(...wrongAnswers);
  const today = new Date().toISOString().slice(0,10);
  if (!currentUser.activityDates.includes(today)) currentUser.activityDates.push(today);
  currentUser.xp = (currentUser.xp || 0) + 20;
  saveCurrentUser();
  saveAccounts();
  addNotification("Hoàn thành bài luyện tập", `Bạn đạt ${percentage}% ở ${quizSession.subject} - ${quizSession.topic} và nhận 20 XP.`, "quiz");

  applyProfileToInterface();
  renderQuizHistory();
  renderErrors();
  renderKnowledgeMap();
  renderAnalytics();

  const quizLayout = document.getElementById("quizLayout");
  quizLayout.innerHTML = `
    <article class="card quiz-result">
      <div class="quiz-result-badge ${percentage >= 80 ? "excellent" : percentage >= 50 ? "progress" : "review"}">${percentage}%</div>
      <p class="eyebrow">${escapeHtml(quizSession.subject)} · ${escapeHtml(quizSession.topic)}</p>
      <h2>${timedOut ? "Hết thời gian làm bài" : percentage >= 80 ? "Làm bài rất tốt!" : "Bạn đã xác định được phần cần ôn!"}</h2>
      <p>Đúng ${score}/${quizSession.questions.length} câu${wrongAnswers.length ? ` · Đã lưu ${wrongAnswers.length} câu sai` : " · Không có câu sai"}</p>
      <div class="quiz-result-actions">
        <button type="button" class="secondary-button" id="backToQuizList">Về danh sách</button>
        <button type="button" class="primary-button" id="retryQuiz">Làm lại chủ đề</button>
      </div>
    </article>
    <aside class="card quiz-result-side">
      <p class="eyebrow">Kết quả vừa lưu</p>
      <div class="quiz-result-score"><strong>${percentage}%</strong><span>Điểm bài làm</span></div>
      <div class="result-stat-list">
        <div><span>Đúng</span><strong>${score}</strong></div>
        <div><span>Sai</span><strong>${wrongAnswers.length}</strong></div>
        <div><span>XP</span><strong>+20</strong></div>
      </div>
    </aside>
  `;
  quizSession = null;
  document.getElementById("backToQuizList").addEventListener("click", renderQuizOptions);
  document.getElementById("retryQuiz").addEventListener("click", () => renderQuizOptions());
}
const initialStartQuiz = document.getElementById("startQuiz");
if (initialStartQuiz) initialStartQuiz.addEventListener("click", startQuizFlow);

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

document.getElementById("globalSearch").addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    const term = event.currentTarget.value.trim().toLowerCase();
    if (!term) return;
    if (term.includes("quiz") || term.includes("bài") || term.includes("luyện")) showView("quiz");
    else if (term.includes("lịch") || term.includes("nhiệm")) showView("planner");
    else if (term.includes("lỗi") || term.includes("sai")) showView("errors");
    else if (term.includes("bản đồ") || term.includes("kiến thức")) showView("knowledge");
    else showToast(`Tìm kiếm: ${term}`);
  }
});

document.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    document.getElementById("globalSearch").focus();
  }
  if (event.key === "Escape") closeTaskModal();
});

const now = new Date();
document.getElementById("todayLabel").textContent = now.toLocaleDateString("vi-VN", { weekday:"long", day:"2-digit", month:"2-digit" });
document.getElementById("dateBadge").textContent = `${String(now.getDate()).padStart(2,"0")}/${String(now.getMonth()+1).padStart(2,"0")}`;

initializeAuthControls();
if (currentUser) {
  openApp();
} else {
  openAuth();
}
