// Tải và tra cứu chương trình học, môn học, chủ đề và ngân hàng câu hỏi.
async function loadCurriculumData() {
  if (curriculumData) return curriculumData;
  try {
    const response = await fetch("du-lieu-chuong-trinh.json");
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

const SUBJECT_ICONS = {
  "Toán": "∑",
  "Ngữ văn": "V",
  "Tiếng Anh": "A",
  "Vật lý": "⚡",
  "Hóa học": "⚗",
  "Sinh học": "◉",
  "Lịch sử": "⌛",
  "Địa lý": "◎",
  "Giáo dục công dân": "⚖",
  "Tin học": "<>",
  "Công nghệ": "⚙",
  "Khoa học": "🔬",
  "Âm nhạc": "♪",
  "Mỹ thuật": "◈",
  "Thể dục": "●"
};
