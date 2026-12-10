// Careers form: builds a pre-written email and opens the mail app.
// Without JS the form falls back to a plain mailto: post.
const form = document.querySelector("form[data-careers]");
if (form) {
  form.addEventListener("submit", (e) => {
    if (!form.checkValidity()) return; // let the browser show its messages
    e.preventDefault();
    const lines = [];
    for (const el of form.elements) {
      if (!el.name || !el.value.trim()) continue;
      const label = form.querySelector(`label[for="${el.id}"]`);
      const name = label ? label.childNodes[0].textContent.trim() : el.name;
      lines.push(`${name}: ${el.value.trim()}`);
    }
    lines.push("", form.dataset.attach || "");
    const to = form.getAttribute("action").replace(/^mailto:/, "");
    location.href = `mailto:${to}?subject=${encodeURIComponent(form.dataset.subject || "")}&body=${encodeURIComponent(lines.join("\n"))}`;
  });
}
