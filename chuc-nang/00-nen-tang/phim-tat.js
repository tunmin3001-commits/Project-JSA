// Phím tắt toàn cục: Ctrl/Cmd+K để tìm kiếm, Escape để đóng hộp thoại.
document.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    document.getElementById("globalSearch").focus();
  }
  if (event.key === "Escape") closeTaskModal();
});
