// Tạo bộ chọn môn/chủ đề và hiển thị lịch sử bài luyện tập.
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
