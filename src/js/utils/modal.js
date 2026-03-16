export function showModal(title, message, isSuccess = true) {
  const modal = document.querySelector("#modal-container");
  const modalBody = document.querySelector(".modal-body");
  const closeBtn = document.querySelector("#modal-close");

  if (!modal || !modalBody) return;

  modalBody.innerHTML = `
    <i class="bi ${isSuccess ? "bi-check-circle success-icon" : "bi-exclamation-circle error-icon"}"></i>
    <h2 class="modal-title">${title}</h2>
    <p class="modal-text">${message}</p>
    <button class="modal-btn" id="modal-ok-btn">OK</button>
  `;

  modal.classList.add("open");
  document.body.classList.add("no-scroll");

  const closeAction = () => {
    modal.classList.remove("open");
    document.body.classList.remove("no-scroll");
    document.removeEventListener("keydown", handleKeydown);
  };

  const handleKeydown = (e) => {
    if (e.key === "Enter" || e.key === "Escape") {
      closeAction();
    }
  };

  document.addEventListener("keydown", handleKeydown);

  closeBtn.onclick = closeAction;
  document.querySelector("#modal-ok-btn").onclick = closeAction;

  modal.onclick = (e) => {
    if (e.target === modal) closeAction();
  };
}
