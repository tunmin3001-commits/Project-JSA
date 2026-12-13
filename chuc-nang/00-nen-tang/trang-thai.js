// Trạng thái dùng chung: tài khoản, người dùng hiện tại, nhiệm vụ và phiên luyện tập.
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
