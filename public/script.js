const form = document.getElementById("generatorForm");
const fileInput = document.getElementById("productImage");
const uploadZone = document.getElementById("uploadZone");
const preview = document.getElementById("preview");
const generateBtn = document.getElementById("generateBtn");
const emptyState = document.getElementById("emptyState");
const loader = document.getElementById("loader");
const resultImage = document.getElementById("resultImage");
const resultActions = document.getElementById("resultActions");
const downloadBtn = document.getElementById("downloadBtn");
const toast = document.getElementById("toast");
const apiStatus = document.getElementById("apiStatus");
let toastTimer;

async function updateApiStatus() {
  try {
    const response = await fetch("/api/health");
    const health = await response.json();
    if (!response.ok || !health.ok) {
      throw new Error("Server holatini tekshirib bo‘lmadi.");
    }

    if (health.apiKeyConfigured) {
      apiStatus.textContent = "🔒 API kaliti serverda saqlanadi, brauzerga yuborilmaydi.";
      apiStatus.classList.remove("api-warning");
    } else {
      apiStatus.textContent = "⚠️ API kaliti sozlanmagan. Vercel sozlamalarida OPENAI_API_KEY qo‘shing.";
      apiStatus.classList.add("api-warning");
    }
  } catch (_error) {
    apiStatus.textContent = "⚠️ Server holatini tekshirib bo‘lmadi. Keyinroq qayta urinib ko‘ring.";
    apiStatus.classList.add("api-warning");
  }
}

updateApiStatus();

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 4200);
}

document.querySelectorAll(".style-option input").forEach((radio) => {
  radio.addEventListener("change", () => {
    document.querySelectorAll(".style-option").forEach((el) => el.classList.remove("selected"));
    radio.closest(".style-option").classList.add("selected");
  });
});

fileInput.addEventListener("change", () => {
  const file = fileInput.files[0];
  if (!file) return;
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
    fileInput.value = "";
    return showToast("Faqat PNG, JPG yoki WebP rasm tanlang.");
  }
  if (file.size > 10 * 1024 * 1024) {
    fileInput.value = "";
    return showToast("Rasm hajmi 10 MB dan oshmasligi kerak.");
  }
  preview.src = URL.createObjectURL(file);
  uploadZone.classList.add("has-image");
});

uploadZone.addEventListener("dragover", (event) => {
  event.preventDefault();
  uploadZone.style.borderColor = "#a78bfa";
});
uploadZone.addEventListener("dragleave", () => uploadZone.style.borderColor = "");
uploadZone.addEventListener("drop", (event) => {
  event.preventDefault();
  uploadZone.style.borderColor = "";
  const file = event.dataTransfer.files[0];
  if (!file) return;
  const transfer = new DataTransfer();
  transfer.items.add(file);
  fileInput.files = transfer.files;
  fileInput.dispatchEvent(new Event("change"));
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const file = fileInput.files[0];
  const editMode = document.getElementById("editMode").checked;
  if (editMode && !file) return showToast("Tahrirlash uchun avval mahsulot rasmini yuklang.");

  const data = new FormData(form);
  data.set("mode", editMode ? "edit" : "generate");
  generateBtn.disabled = true;
  generateBtn.innerHTML = "<span>✦</span> Yaratilmoqda...";
  emptyState.classList.add("hidden");
  resultImage.classList.add("hidden");
  resultActions.classList.add("hidden");
  loader.classList.remove("hidden");

  try {
    const response = await fetch("/api/generate", { method: "POST", body: data });
    const result = await response.json();
    if (!response.ok || !result.ok) throw new Error(result.error || "Noma’lum xatolik");
    resultImage.src = result.imageUrl.startsWith("data:")
      ? result.imageUrl
      : `${result.imageUrl}?t=${Date.now()}`;
    resultImage.classList.remove("hidden");
    resultActions.classList.remove("hidden");
    downloadBtn.href = result.imageUrl;
    document.getElementById("promptText").textContent = result.prompt;
    showToast("Reklama muvaffaqiyatli yaratildi!");
  } catch (error) {
    emptyState.classList.remove("hidden");
    showToast(error.message || "Server bilan bog‘lanib bo‘lmadi.");
  } finally {
    loader.classList.add("hidden");
    generateBtn.disabled = false;
    generateBtn.innerHTML = "<span>✦</span> Reklama yaratish <span class=\"arrow\">→</span>";
  }
});