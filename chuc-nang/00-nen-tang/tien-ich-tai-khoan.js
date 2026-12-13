// Tiện ích dùng chung cho tài khoản: kiểm tra email, chọn môn và tài khoản demo.
function openAuth() {
  document.getElementById("authScreen").classList.remove("hidden");
  document.getElementById("loginEmail").focus();
}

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

function getDemoUser() {
  let demo = accounts.find((account) => account.email === "demo@studypath.vn");
  if (!demo) {
    demo = { name:"Thanh Hương", email:"demo@studypath.vn", password:"123456", grade:"12", subjects:["Vật lý","Toán","Hóa học"], target:"8.5", xp:0, quizAttempts:[], errors:[], focusSessions:[], activityDates:[] };
    accounts.push(demo);
    saveAccounts();
  }
  return demo;
}
