// Hiển thị môn đã đăng ký, chương và nội dung từng chủ đề.
function renderSubjects(selectedSubject) {
  if (!currentUser) return;
  const subjects = getUserSubjects();
  document.getElementById("subjectsSubtitle").textContent = `Lớp ${currentUser.grade} · ${subjects.length} môn đã đăng ký`;
  document.getElementById("subjectFilterRow").innerHTML = subjects.map((subject) => `<button class="subject-filter ${subject === selectedSubject ? "active" : ""}" type="button" data-filter-subject="${subject}">${subject}</button>`).join("") || '<span class="empty-state">Chưa chọn môn học</span>';
  document.querySelectorAll("[data-filter-subject]").forEach((button) => button.addEventListener("click", () => renderSubjects(button.dataset.filterSubject)));
  document.getElementById("subjectsGrid").innerHTML = subjects.map((subject) => {
    const gradeData = getGradeCurriculum(subject);
    const icon = SUBJECT_ICONS[subject] || "•";
    const chapterCount = gradeData?.chapters?.length || 0;
    const topicCount = gradeData?.chapters?.reduce((sum, chapter) => sum + (chapter.topics?.length || 0), 0) || 0;
    const statusLabel = gradeData?.status === "core" ? "Bắt buộc" : gradeData?.status === "elective" ? "Tự chọn" : gradeData?.status === "integrated" ? "Tích hợp" : "Nội dung";
    return `<article class="subject-page-card" data-subject-card="${subject}"><div class="subject-card-top"><div class="subject-icon physics">${icon}</div><span class="curriculum-status">${statusLabel}</span></div><h3>${subject}</h3><p>Lớp ${currentUser.grade} · ${chapterCount} chương · ${topicCount} chủ đề</p><div class="subject-card-progress"><span>${gradeData?.official_subject_name || subject}</span></div></article>`;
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
