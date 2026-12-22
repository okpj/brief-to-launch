const progressKey = 'brief-to-launch.lessons.v1';

function readProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(progressKey));
    return new Set(Array.isArray(saved) ? saved : []);
  } catch {
    return new Set();
  }
}

const completed = readProgress();

function refreshProgress() {
  document.querySelectorAll('[data-complete]').forEach((button) => {
    const done = completed.has(button.dataset.complete);
    button.setAttribute('aria-pressed', String(done));
    button.textContent = done ? 'Урок пройден ✓' : 'Отметить пройденным';
  });

  let totalDone = 0;
  document.querySelectorAll('[data-week-status]').forEach((label) => {
    const total = Number(label.dataset.total);
    const done = Array.from({ length: total }, (_, index) =>
      completed.has(`${label.dataset.weekStatus}.${index + 1}`)).filter(Boolean).length;
    totalDone += done;
    label.textContent = done ? `${done} из ${total} пройдено` : `${total} урока`;
  });

  const box = document.querySelector('[data-progress-box]');
  if (box) {
    const meter = box.querySelector('progress');
    meter.value = totalDone;
    box.querySelector('[data-progress-label]').textContent = `${totalDone} из ${meter.max} уроков`;
    box.hidden = false;
  }
}

document.querySelectorAll('[data-complete]').forEach((button) => {
  button.hidden = false;
  button.addEventListener('click', () => {
    const id = button.dataset.complete;
    if (completed.has(id)) {
      completed.delete(id);
    } else {
      completed.add(id);
    }
    try {
      localStorage.setItem(progressKey, JSON.stringify([...completed]));
    } catch {
      // Keep progress usable for the current page if storage is blocked.
    }
    refreshProgress();
  });
});

document.querySelectorAll('[data-copy]').forEach((button) => {
  button.hidden = false;
  button.addEventListener('click', async () => {
    const snippet = button.closest('.snippet');
    const code = snippet.querySelector('code');
    const status = snippet.querySelector('.copy-status');
    try {
      await navigator.clipboard.writeText(code.textContent);
      status.textContent = 'Скопировано';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Текст выделен. Скопируйте его с клавиатуры или через меню.';
    }
  });
});

refreshProgress();
