// JavaScript dasar: selector, variabel, event, array, dan manipulasi DOM.
const menuButton = document.querySelector("#menu-button");
const navigation = document.querySelector("#navigation");
const list = document.querySelector("#project-list");
const filters = document.querySelector("#project-filters");
const dialog = document.querySelector("#project-dialog");
const dialogContent = document.querySelector("#dialog-content");
let projects = [];
let activeFilter = "all";
let lastDetailButton;

document.body.classList.add("js-ready");
menuButton.hidden = false;
menuButton.addEventListener("click", () => {
  const open = menuButton.getAttribute("aria-expanded") !== "true";
  menuButton.setAttribute("aria-expanded", String(open));
  navigation.classList.toggle("is-open", open);
});
navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    menuButton.setAttribute("aria-expanded", "false");
    navigation.classList.remove("is-open");
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navigation.classList.contains("is-open")) {
    navigation.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.focus();
  }
});
document.querySelector("#year").textContent = new Date().getFullYear();

// Memakai textContent agar isi data tidak dianggap sebagai kode HTML.
function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}
function externalLink(text, url) {
  const link = element("a", "text-link", text);
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  return link;
}
function tags(items) {
  const ul = element("ul", "tags");
  items.forEach((item) => ul.append(element("li", "", item)));
  return ul;
}
function renderProjects() {
  const selected = projects.filter(
    (project) => activeFilter === "all" || project.category === activeFilter,
  );
  list.replaceChildren();
  selected.forEach((project) => {
    const card = element("article", "project-card");
    const tone = {
      web: "image-bombo",
      desktop: "image-bibit",
      cli: "image-agro", security: "image-bombo", embedded: "image-bibit",
    };
    const imageBox = element("div", "project-image " + tone[project.category]);
    const image = element("img");
    image.src = project.image;
    image.alt = project.alt;
    image.loading = "lazy";
    image.width = 940;
    image.height = 500;
    imageBox.append(image);
    const content = element("div", "project-content");
    const number = String(projects.indexOf(project) + 1).padStart(2, "0");
    content.append(
      element("p", "eyebrow", number + " / " + project.label),
      element("h3", "", project.title),
      element("p", "", project.description),
      tags(project.tech),
    );
    const actions = element("div", "project-actions");
    if (project.demo || project.repository) actions.append(
      externalLink(
        project.demo ? "Kunjungi website ↗" : "Lihat repository ↗",
        project.demo || project.repository,
      ),
    );
    const detail = element("button", "detail-button", "Detail proyek +");
    detail.type = "button";
    detail.setAttribute("aria-label", "Detail proyek " + project.title);
    detail.addEventListener("click", () => {
      lastDetailButton = detail;
      showDetail(project);
    });
    actions.append(detail);
    content.append(actions);
    card.append(imageBox, content);
    list.append(card);
  });
  document.querySelector("#project-count").textContent =
    selected.length + " proyek";
}
function showDetail(project) {
  dialogContent.replaceChildren();
  const heading = element("h2", "", project.title);
  heading.id = "dialog-title";
  const image = element("img");
  image.src = project.image;
  image.alt = project.alt;
  const features = element("ul");
  project.features.forEach((feature) =>
    features.append(element("li", "", feature)),
  );
  dialogContent.append(
    element("p", "eyebrow", project.label),
    heading,
    element("p", "", project.description),
    image,
    tags(project.tech),
    element("h3", "", "Peran: " + project.role),
    element("h3", "", "Yang dikerjakan"),
    features,
    element("h3", "", "Yang dipelajari"),
    element("p", "", project.learning),
  );
  if (project.id === "mybibit") {
    const login = element("img");
    login.src = "assets/mybibit-login.png";
    login.alt = "Dokumentasi halaman login MyBibit";
    dialogContent.append(login);
  }
  if (project.note)
    dialogContent.append(element("p", "dialog-note", project.note));
  const links = element("div", "dialog-links");
  if (project.repository) links.append(externalLink("Repository GitHub ↗", project.repository));
  if (project.demo)
    links.append(externalLink("Website langsung ↗", project.demo));
  dialogContent.append(links);
  dialog.showModal();
}
document
  .querySelector("#dialog-close")
  .addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) {
    const box = dialog.getBoundingClientRect();
    if (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    )
      dialog.close();
  }
});
dialog.addEventListener("close", () => lastDetailButton?.focus());
filters.addEventListener("click", (event) => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;
  activeFilter = button.dataset.filter;
  filters.querySelectorAll("button").forEach((item) => {
    item.classList.toggle("active", item === button);
    item.setAttribute("aria-pressed", String(item === button));
  });
  renderProjects();
});

// Fetch API + async/await. Bila gagal, kartu HTML awal tetap bisa dibaca.
async function loadProjects() {
  list.setAttribute("aria-busy", "true");
  try {
    const endpoint = document.body.dataset.projectsUrl || "data/projects.json";
    const embedded = document.querySelector("#project-data");
    const response = embedded
      ? { ok: true, json: async () => JSON.parse(embedded.textContent) }
      : await fetch(endpoint);
    if (!response.ok) throw new Error("Data proyek belum tersedia.");
    projects = await response.json();
    renderProjects();
    filters.hidden = false;
  } catch (error) {
    document.querySelector("#project-status").textContent =
      "Mode ringkas ditampilkan. Tautan proyek tetap bisa dibuka.";
  } finally {
    list.setAttribute("aria-busy", "false");
  }
}
loadProjects();

const copyButton = document.querySelector("#copy-email");
copyButton.hidden = false;
copyButton.addEventListener("click", async () => {
  const status = document.querySelector("#copy-status");
  try {
    await navigator.clipboard.writeText("diegovalentino197@gmail.com");
    status.textContent = "Alamat email berhasil disalin.";
  } catch {
    status.textContent = "Salin manual: diegovalentino197@gmail.com";
  }
});

const form = document.querySelector("#contact-form");
const contactStatus = document.querySelector("#contact-status");
const contactSubmit = form.querySelector('button[type="submit"]');
const copyMessage = document.querySelector("#copy-contact-message");
const recipient = "diegovalentino197@gmail.com";
// Web3Forms: isi data-web3forms-key setelah pemilik memperoleh key untuk alamat di atas.
// Key formulir bersifat publik, bukan kredensial server. Jangan aktifkan sebelum diverifikasi.
const accessKey = (form.dataset.web3formsKey || "").trim();
let contactBusy = false;
let lastAccepted = "";
contactSubmit.disabled = false;
if (copyMessage) copyMessage.disabled = false;
if (accessKey) {
  contactSubmit.textContent = "Kirim pesan";
  contactStatus.textContent = "Pesan dikirim melalui Web3Forms. Alternatif: salin isi email dan kirim secara manual.";
}
function contactDetails() {
  if (!form.reportValidity()) return null;
  const name = form.elements.name.value.trim();
  const email = form.elements.email.value.trim();
  const message = form.elements.message.value.trim();
  if (!name || !email || message.length < 10) {
    contactStatus.textContent = "Isi nama, email yang valid, dan pesan minimal 10 karakter.";
    return null;
  }
  if (form.elements.botcheck?.checked) {
    contactStatus.textContent = "Formulir tidak dapat diproses.";
    return null;
  }
  return {
    name, email, message,
    subject: "Kontak portofolio dari " + name.replace(/[\r\n]/g, " "),
    body: "Nama: " + name + "\nEmail: " + email + "\n\n" + message,
  };
}
function openGmail(details) {
  const url = new URL("https://mail.google.com/mail/");
  url.search = new URLSearchParams({ view: "cm", fs: "1", to: recipient, su: details.subject, body: details.body });
  // Navigasi tab saat ini agar tidak bergantung pada popup atau handler mailto.
  contactStatus.textContent = "Membuka draf Gmail. Pesan belum dikirim; tekan Kirim di Gmail.";
  window.location.assign(url.href);
}
copyMessage?.addEventListener("click", async () => {
  const details = contactDetails();
  if (!details) return;
  const text = "Kepada: " + recipient + "\nSubjek: " + details.subject + "\n\n" + details.body;
  try {
    await navigator.clipboard.writeText(text);
    contactStatus.textContent = "Isi email disalin. Tempel ke aplikasi email lalu kirim.";
  } catch {
    // Tetap dapat disalin manual ketika clipboard diblokir.
    const draft = document.createElement("textarea");
    draft.value = text;
    draft.readOnly = true;
    draft.setAttribute("aria-label", "Draf email untuk disalin");
    const previous = form.querySelector("#manual-contact-draft");
    previous?.remove();
    draft.id = "manual-contact-draft";
    form.append(draft);
    draft.select();
    contactStatus.textContent = "Salin draf yang dipilih secara manual, lalu kirim lewat email.";
  }
});
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (contactBusy) return;
  const details = contactDetails();
  if (!details) return;
  if (!accessKey && form.dataset.mode !== "server") {
    openGmail(details);
    return;
  }
  const fingerprint = JSON.stringify([details.name, details.email, details.message]);
  if (lastAccepted === fingerprint) {
    contactStatus.textContent = "Pesan yang sama sudah diterima layanan. Ubah isi jika ingin mengirim pesan baru.";
    return;
  }
  contactBusy = true;
  contactSubmit.disabled = true;
  form.setAttribute("aria-busy", "true");
  contactStatus.textContent = "Mengirim pesan...";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const server = form.dataset.mode === "server";
    const payload = server ? new FormData(form) : new FormData();
    if (!server) {
      Object.entries({ access_key: accessKey, name: details.name, email: details.email, message: details.message, subject: details.subject, from_name: "Portfolio Diego" }).forEach(([key, value]) => payload.append(key, value));
    }
    const response = await fetch(server ? form.action : "https://api.web3forms.com/submit", {
      method: "POST",
      headers: { Accept: "application/json" },
      body: payload,
      signal: controller.signal,
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || (!server && result.success !== true)) throw new Error("Not accepted");
    lastAccepted = fingerprint;
    contactStatus.textContent = server ? "Pesan tersimpan." : "Pesan diterima layanan pengiriman. Terima kasih!";
    form.reset();
  } catch {
    contactStatus.textContent = "Pengiriman belum dapat dipastikan. Jangan langsung kirim ulang; kamu bisa menyalin isi email sebagai alternatif.";
  } finally {
    clearTimeout(timeout);
    contactBusy = false;
    contactSubmit.disabled = false;
    form.removeAttribute("aria-busy");
  }
});
