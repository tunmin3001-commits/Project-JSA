// Hiển thị các câu trả lời sai đã lưu để người học ôn lại.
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
