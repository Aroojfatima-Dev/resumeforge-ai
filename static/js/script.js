const form = document.getElementById("generatorForm");
const submitBtn = document.getElementById("submitBtn");
const submitLabel = document.getElementById("submitLabel");
const formError = document.getElementById("formError");

const outputEmpty = document.getElementById("outputEmpty");
const outputLoading = document.getElementById("outputLoading");
const outputContent = document.getElementById("outputContent");

const bulletsBlock = document.getElementById("bulletsBlock");
const bulletsText = document.getElementById("bulletsText");
const coverLetterBlock = document.getElementById("coverLetterBlock");
const coverLetterText = document.getElementById("coverLetterText");

const creditsCount = document.getElementById("creditsCount");

const DAILY_FREE_LIMIT = 3;
const STORAGE_KEY = "resumeforge_credits";

function getCreditsState() {
  const today = new Date().toISOString().slice(0, 10);
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    const parsed = JSON.parse(raw);
    if (parsed.date === today) return parsed;
  }
  const fresh = { date: today, used: 0 };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  return fresh;
}

function renderCredits() {
  const state = getCreditsState();
  const remaining = Math.max(0, DAILY_FREE_LIMIT - state.used);
  creditsCount.textContent = remaining;
  return remaining;
}

function useCredit() {
  const state = getCreditsState();
  state.used += 1;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  renderCredits();
}

renderCredits();

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  formError.textContent = "";

  const remaining = renderCredits();
  if (remaining <= 0) {
    formError.textContent = "You've used today's free generations. Come back tomorrow, or upgrade for unlimited access.";
    return;
  }

  const payload = {
    full_name: document.getElementById("full_name").value.trim(),
    job_title: document.getElementById("job_title").value.trim(),
    job_description: document.getElementById("job_description").value.trim(),
    background: document.getElementById("background").value.trim(),
    tone: document.getElementById("tone").value,
    output_type: document.getElementById("output_type").value,
  };

  if (!payload.job_title || !payload.job_description || !payload.background) {
    formError.textContent = "Please fill in job title, job description, and your background.";
    return;
  }

  setLoading(true);

  try {
    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || "Something went wrong. Please try again.");
    }

    renderOutput(data, payload.output_type);
    useCredit();
  } catch (err) {
    formError.textContent = err.message;
    outputEmpty.classList.remove("hidden");
    outputContent.classList.add("hidden");
  } finally {
    setLoading(false);
  }
});

function setLoading(isLoading) {
  submitBtn.disabled = isLoading;
  submitLabel.textContent = isLoading ? "Drafting..." : "Generate my draft";
  if (isLoading) {
    outputEmpty.classList.add("hidden");
    outputContent.classList.add("hidden");
    outputLoading.classList.remove("hidden");
  } else {
    outputLoading.classList.add("hidden");
  }
}

function renderOutput(data, outputType) {
  outputEmpty.classList.add("hidden");
  outputContent.classList.remove("hidden");

  const hasBullets = outputType === "bullets" || outputType === "both";
  const hasCoverLetter = outputType === "cover_letter" || outputType === "both";

  if (hasBullets && Array.isArray(data.resume_bullets) && data.resume_bullets.length) {
    bulletsBlock.classList.remove("hidden");
    bulletsText.innerHTML = "";
    data.resume_bullets.forEach((bullet) => {
      const li = document.createElement("li");
      li.textContent = bullet;
      bulletsText.appendChild(li);
    });
  } else {
    bulletsBlock.classList.add("hidden");
  }

  if (hasCoverLetter && data.cover_letter) {
    coverLetterBlock.classList.remove("hidden");
    coverLetterText.textContent = data.cover_letter;
  } else {
    coverLetterBlock.classList.add("hidden");
  }
}

document.querySelectorAll(".copy-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const targetId = btn.getAttribute("data-target");
    const el = document.getElementById(targetId);
    const text = targetId === "bulletsText"
      ? Array.from(el.querySelectorAll("li")).map((li) => "• " + li.textContent).join("\n")
      : el.textContent;

    navigator.clipboard.writeText(text).then(() => {
      const original = btn.textContent;
      btn.textContent = "Copied!";
      setTimeout(() => (btn.textContent = original), 1500);
    });
  });
});
