// Chọn câu hỏi, chạy đồng hồ và điều khiển câu hỏi trong một bài luyện tập.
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

const initialStartQuiz = document.getElementById("startQuiz");
if (initialStartQuiz) initialStartQuiz.addEventListener("click", startQuizFlow);
