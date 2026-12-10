/* Price estimator: document type x pages x urgency.
   It is only rendered when every price in pricing.json is a real number, and it hides itself if anything is missing. */
const form = document.querySelector("[data-estimator]");
if (form) {
  const out = form.querySelector("output");
  const lang = document.documentElement.lang;
  const fmt = new Intl.NumberFormat(lang === "ar" ? "ar-SD-u-nu-latn" : "en-GB");
  const calc = () => {
    const price = parseFloat(form.doc.value);
    const pages = Math.max(1, parseInt(form.pages.value, 10) || 1);
    const urgent = form.urgent.checked ? parseFloat(form.urgent.value) : 0;
    if (!isFinite(price) || !isFinite(urgent)) { form.closest("section").hidden = true; return; }
    out.textContent = fmt.format(Math.round(price * pages * (1 + urgent / 100))) + " SDG";
  };
  form.addEventListener("input", calc);
  calc();
}
