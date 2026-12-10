/* Quote form: validate -> (optional) POST to Formspree -> always open WhatsApp with a neat, pre-written message.
   The unsent draft is kept in localStorage. Files are never uploaded here: the customer attaches them in WhatsApp. */
const form = document.querySelector("[data-quote]");
if (form) {
  const KEY = "lm-quote-draft";
  const d = form.dataset;
  const status = form.querySelector(".form-status");
  const mail = form.querySelector("#qf-mail");
  const store = { get: () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; } }, set: (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }, clear: () => { try { localStorage.removeItem(KEY); } catch (e) {} } };

  /* labels come from the form itself, so the message is in the page's language */
  const labelOf = (el) => {
    const lab = el.type === "radio" ? el.closest("fieldset")?.querySelector("legend") : form.querySelector(`label[for="${el.id}"]`);
    return (lab?.childNodes[0]?.textContent || el.name).trim();
  };
  const valueOf = (el) => {
    if (el.tagName === "SELECT") return el.value ? el.options[el.selectedIndex].text : "";
    if (el.type === "radio") return el.checked ? el.parentElement.textContent.trim() : null;
    return el.value.trim();
  };
  const fields = () => [...form.elements].filter((el) => el.name && el.type !== "submit");

  /* prefill: saved draft first, then ?service= / ?doc= / ?lang= from the link that brought the visitor here */
  const draft = store.get();
  fields().forEach((el) => {
    const v = draft[el.name];
    if (v == null) return;
    if (el.type === "radio") el.checked = el.value === v; else el.value = v;
  });
  const q = new URLSearchParams(location.search);
  if (q.get("service") && form.service) form.service.value = q.get("service");
  if (q.get("doc") && form.doc) form.doc.value = q.get("doc");
  if (q.get("to") && form.to) form.to.value = q.get("to");

  const save = () => {
    const v = {};
    fields().forEach((el) => { if (el.type === "radio") { if (el.checked) v[el.name] = el.value; } else v[el.name] = el.value; });
    store.set(v);
  };

  const message = () => {
    const lines = [`*${d.msgTitle}*`, ""];
    fields().forEach((el) => {
      const v = valueOf(el);
      if (v) lines.push(`${labelOf(el)}: ${v}`);
    });
    lines.push("", d.msgAttach);
    return lines.join("\n");
  };
  const updateMail = () => { if (mail) mail.href = `mailto:${d.email}?subject=${encodeURIComponent(d.msgTitle)}&body=${encodeURIComponent(message())}`; };

  form.addEventListener("input", () => { save(); updateMail(); });
  updateMail();

  const validate = () => {
    let ok = true, first = null;
    fields().forEach((el) => {
      if (el.type === "radio") return;
      const bad = !el.checkValidity() || (el.required && !el.value.trim());
      el.setAttribute("aria-invalid", bad ? "true" : "false");
      const err = document.getElementById(el.id + "-err");
      if (err) err.hidden = !bad;
      if (bad) { ok = false; first = first || el; }
    });
    if (first) first.focus();
    return ok;
  };

  const show = (text, isErr) => { status.hidden = false; status.textContent = text; status.classList.toggle("err", !!isErr); };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!validate()) return show(d.tInvalid, true);
    const text = message();
    /* open WhatsApp synchronously so pop-up blockers allow it */
    const wa = window.open(`https://wa.me/${d.wa}?text=${encodeURIComponent(text)}`, "_blank");
    if (wa) wa.opener = null;
    else location.href = `https://wa.me/${d.wa}?text=${encodeURIComponent(text)}`;
    if (!d.endpoint) { show(d.tWa); store.clear(); return; }
    const btn = form.querySelector("[type=submit]");
    btn.disabled = true;
    show(d.tSending);
    try {
      const body = new FormData();
      fields().forEach((el) => { const v = valueOf(el); if (v) body.append(labelOf(el), v); });
      body.append("_subject", d.msgTitle);
      const res = await fetch(d.endpoint, { method: "POST", body, headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(res.status);
      show(d.tSent);
      store.clear();
      form.reset();
    } catch (err) {
      show(d.tError, true);
    } finally {
      btn.disabled = false;
    }
  });
}
