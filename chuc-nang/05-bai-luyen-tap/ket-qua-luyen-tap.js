// Chấm bài, lưu câu sai/kết quả và hiển thị tổng kết sau khi nộp.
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
