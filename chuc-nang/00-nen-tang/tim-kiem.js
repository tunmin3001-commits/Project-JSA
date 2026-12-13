// Tìm nhanh các khu vực chính từ ô tìm kiếm trên thanh đầu trang.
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
