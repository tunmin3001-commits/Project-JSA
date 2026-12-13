// Nhóm kết quả bài làm theo chủ đề để hiển thị mức độ nắm kiến thức.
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
