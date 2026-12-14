const starterProjects = [
  {id:"italian-site",name:"Strona włoska",description:"Witryna poświęcona działalności i informacjom po włosku.",icon:"🇮🇹",type:"Strona internetowa"},
  {id:"pingwinblok",name:"PingwinBlok",description:"Własny edytor programowania inspirowany Scratch.",icon:"🐧",type:"Aplikacja"},
  {id:"pingwin-adventure",name:"Pingwin Adventure",description:"Przygoda w lodowym świecie budowanym z bloków.",icon:"🎮",type:"Gra"}
];

const storageKey = "operator-pingwina-projects-v1";
const workspacePrefix = "operator-pingwina-workspace-";
const projectGrid = document.querySelector("#project-grid");
const projectCount = document.querySelector("#project-count");
const dialog = document.querySelector("#project-dialog");
const form = document.querySelector("#project-form");
const codeEditor = document.querySelector("#code-editor");
const previewFrame = document.querySelector("#preview-frame");
const saveIndicator = document.querySelector("#save-indicator");
let projects = loadProjects();
let activeProject = null;
let activeFile = "html";
let workspace = null;

const fileNames = {html:"index.html",css:"style.css",js:"script.js"};

function loadProjects() {
  try {
    const saved = localStorage.getItem(storageKey);
    return saved ? JSON.parse(saved) : starterProjects;
  } catch {
    return starterProjects;
  }
}

function saveProjects() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(projects));
  } catch {
    console.warn("Nie udało się zapisać projektów w tej przeglądarce.");
  }
}

function createStarterWorkspace(project) {
  if (project && project.id === "italian-site") {
    return {
      html: `<!doctype html>
<html lang="it">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Benvenuti — Il nostro sito</title>
</head>
<body>
  <header class="hero">
    <nav><strong>IL NOSTRO SITO</strong><a href="#attivita">Attività</a><a href="#contatto">Contatto</a></nav>
    <p class="sopratitolo">BENVENUTI</p>
    <h1>Un posto pieno<br>di possibilità.</h1>
    <p>Scopri il nostro progetto e le attività che proponiamo.</p>
    <a class="pulsante" href="#attivita">Scopri di più</a>
  </header>
  <main>
    <section id="attivita"><p class="sopratitolo">COSA FACCIAMO</p><h2>Le nostre attività</h2><p>Qui puoi descrivere le attività, aggiungere informazioni e presentare il progetto.</p></section>
    <section id="contatto"><p class="sopratitolo">SCOPRICI</p><h2>Visita anche Boruja</h2><p>Per altre informazioni visita il sito collegato.</p><a class="pulsante" href="https://boruja.org/" target="_blank" rel="noopener">Apri boruja.org ↗</a></section>
  </main>
  <footer>© 2026 Il nostro sito</footer>
</body>
</html>`,
      css: `* { box-sizing: border-box; }
body { margin: 0; font-family: Arial, sans-serif; color: #243047; background: #f5f7fb; }
.hero { min-height: 390px; padding: 28px max(7vw, 24px) 65px; color: white; background: linear-gradient(125deg, #182d4b, #456c83); }
nav { display: flex; align-items: center; gap: 25px; }
nav strong { margin-right: auto; letter-spacing: 2px; }
nav a { color: white; text-decoration: none; font-size: 14px; }
.sopratitolo { color: #d29d68; font-size: 11px; font-weight: bold; letter-spacing: 3px; }
.hero .sopratitolo { margin-top: 75px; }
h1 { font-size: clamp(42px, 7vw, 76px); line-height: 1.02; margin: 12px 0; }
.hero p:not(.sopratitolo) { color: #e0e8f1; }
.pulsante { display: inline-block; margin-top: 14px; padding: 12px 18px; border-radius: 7px; color: white; background: #b87945; text-decoration: none; }
main { max-width: 900px; margin: auto; padding: 25px; }
section { padding: 40px 10px; border-bottom: 1px solid #dce2ea; }
h2 { font-size: 30px; margin: 8px 0; }
section p:not(.sopratitolo) { line-height: 1.7; color: #657187; }
section .pulsante { color: white; }
footer { padding: 25px; text-align: center; color: #78859a; font-size: 13px; }`,
      js: `// Qui dodasz interakcje strony.
document.querySelectorAll('nav a').forEach((link) => {
  link.addEventListener('click', () => {
    console.log('Przechodzę do:', link.getAttribute('href'));
  });
});`
    };
  }
  return {
    html: `<!doctype html>
<html lang="pl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${project ? project.name : "Mój projekt"}</title>
</head>
<body>
  <main>
    <h1>Witaj w moim projekcie! 🐧</h1>
    <p>Edytuj ten plik HTML, zmień wygląd w style.css i dodaj działanie w script.js.</p>
    <button id="hello-button">Kliknij mnie</button>
    <p id="message"></p>
  </main>
</body>
</html>`,
    css: `body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #eef3fb; color: #1d2b45; font-family: Arial, sans-serif; }
main { max-width: 620px; padding: 40px; text-align: center; }
h1 { color: #5b48b7; }
button { padding: 12px 18px; border: 0; border-radius: 8px; background: #7258d6; color: white; cursor: pointer; }`,
    js: `document.querySelector("#hello-button").addEventListener("click", () => {
  document.querySelector("#message").textContent = "Działa! Twój JavaScript jest uruchomiony. 🐧";
});`
  };
}

function loadWorkspace(project) {
  activeProject = project || projects[0] || {id:"workspace",name:"Mój projekt"};
  try {
    const saved = localStorage.getItem(workspacePrefix + activeProject.id);
    workspace = saved ? JSON.parse(saved) : createStarterWorkspace(activeProject);
  } catch {
    workspace = createStarterWorkspace(activeProject);
  }
  if (!workspace || typeof workspace.html !== "string") workspace = createStarterWorkspace(activeProject);
  workspace.css = typeof workspace.css === "string" ? workspace.css : "";
  workspace.js = typeof workspace.js === "string" ? workspace.js : "";
  selectFile("html");
  updateSaveIndicator("Zapis lokalny");
  runPreview();
}

function saveWorkspace() {
  if (!activeProject || !workspace) return;
  try {
    localStorage.setItem(workspacePrefix + activeProject.id, JSON.stringify(workspace));
    updateSaveIndicator("Zapisano lokalnie");
  } catch {
    updateSaveIndicator("Brak miejsca na zapis");
  }
}

function updateSaveIndicator(message, unsaved = false) {
  saveIndicator.textContent = "● " + message;
  saveIndicator.classList.toggle("unsaved", unsaved);
}

function selectFile(file) {
  activeFile = file;
  codeEditor.value = workspace[file] || "";
  document.querySelector("#active-file-label").textContent = fileNames[file];
  document.querySelectorAll(".file-tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.file === file);
    tab.setAttribute("aria-selected", String(tab.dataset.file === file));
  });
}

function runPreview() {
  if (!workspace) return;
  const html = workspace.html || "<!doctype html><html><body></body></html>";
  const css = (workspace.css || "").replace(/<\/style/gi, "<\\/style");
  const js = (workspace.js || "").replace(/<\/script/gi, "<\\/script");
  const styleTag = "<style>\n" + css + "\n</style>";
  const scriptTag = "<script>\n" + js + "\n</scr" + "ipt>";
  let output = html;
  if (/<\/head>/i.test(output)) {
    output = output.replace(/<\/head>/i, styleTag + "\n</head>");
  } else {
    output = styleTag + output;
  }
  if (/<\/body>/i.test(output)) {
    output = output.replace(/<\/body>/i, scriptTag + "\n</body>");
  } else {
    output += scriptTag;
  }
  previewFrame.srcdoc = output;
}

function openEditor(project) {
  loadWorkspace(project || activeProject || projects[0]);
  showView("editor");
}

function renderProjects() {
  projectCount.textContent = projects.length;
  projectGrid.innerHTML = "";
  if (!projects.length) {
    projectGrid.innerHTML = '<div class="empty-state">Nie masz jeszcze projektów. Kliknij „Nowy projekt”, aby utworzyć pierwszy. 🐧</div>';
    return;
  }
  projects.forEach((project) => {
    const card = document.createElement("article");
    card.className = "project-card";
    const top = document.createElement("div");
    top.className = "project-top";
    const emoji = document.createElement("span");
    emoji.className = "project-emoji";
    emoji.textContent = project.icon || "📁";
    const tag = document.createElement("span");
    tag.className = "project-tag";
    tag.textContent = project.type || "Własny projekt";
    top.append(emoji, tag);
    const title = document.createElement("h3");
    title.textContent = project.name;
    const description = document.createElement("p");
    description.textContent = project.description || "Brak opisu projektu.";
    const open = document.createElement("button");
    open.className = "project-open";
    open.type = "button";
    open.textContent = "Otwórz w edytorze →";
    open.addEventListener("click", () => openEditor(project));
    card.append(top, title, description, open);
    projectGrid.append(card);
  });
}

const pageNames = {home:"Pulpit",projects:"Projekty",editor:"Edytor kodu",files:"Pliki",settings:"Ustawienia"};

function showView(view) {
  document.querySelectorAll(".nav-item[data-view]").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === view);
  });
  document.querySelector("#page-name").textContent = pageNames[view] || "Pulpit";
  const welcome = document.querySelector(".welcome-row");
  const projectsSection = document.querySelector("#projects-section");
  const stats = document.querySelector(".stats-grid");
  const bottom = document.querySelector("#home-bottom");
  const editor = document.querySelector("#editor-section");
  let placeholder = document.querySelector("#view-placeholder");

  welcome.hidden = view === "editor";
  editor.hidden = view !== "editor";
  if (view === "home" || view === "projects") {
    projectsSection.hidden = false;
    stats.hidden = view === "projects";
    bottom.hidden = view === "projects";
    if (placeholder) placeholder.hidden = true;
    document.querySelector("#welcome-title").textContent = view === "home" ? "Witaj w bazie, Pingwinie." : "Twoje projekty.";
    document.querySelector(".subheading").textContent = view === "home" ? "Wszystkie pomysły, projekty i narzędzia — w jednym miejscu." : "Tutaj zbierają się wszystkie Twoje pomysły.";
    projectsSection.querySelector(".eyebrow").textContent = view === "home" ? "TWOJA PRACA" : "WSZYSTKIE PRZESTRZENIE";
    projectsSection.querySelector("h2").textContent = view === "home" ? "Ostatnie projekty" : "Lista projektów";
    return;
  }
  if (view === "editor") {
    projectsSection.hidden = true;
    stats.hidden = true;
    bottom.hidden = true;
    if (placeholder) placeholder.hidden = true;
    if (!workspace) loadWorkspace(activeProject || projects[0]);
    return;
  }

  projectsSection.hidden = true;
  stats.hidden = true;
  bottom.hidden = true;
  if (!placeholder) {
    placeholder = document.createElement("section");
    placeholder.id = "view-placeholder";
    placeholder.className = "panel";
    placeholder.style.marginTop = "30px";
    document.querySelector(".content").insertBefore(placeholder, document.querySelector("footer"));
  }
  const messages = {
    files:["📁","Przestrzeń na pliki","Na razie edytor zapisuje pliki projektu w pamięci tej przeglądarki. W następnym etapie dodamy menedżer plików i eksport."],
    settings:["⚙️","Ustawienia Operatora","W kolejnych etapach dodamy motyw, ustawienia przestrzeni roboczej i połączenia z usługami."]
  };
  const [icon,title,description] = messages[view] || messages.files;
  placeholder.innerHTML = "";
  const symbol = document.createElement("div");
  symbol.style.fontSize = "34px";
  symbol.textContent = icon;
  const heading = document.createElement("h2");
  heading.textContent = title;
  heading.style.fontFamily = "'Space Grotesk', sans-serif";
  const text = document.createElement("p");
  text.textContent = description;
  text.style.cssText = "color:#9aa8be;font-size:13px;line-height:1.8;max-width:620px";
  const label = document.createElement("span");
  label.className = "project-tag";
  label.textContent = "MODUŁ W PRZYGOTOWANIU";
  placeholder.append(symbol,heading,text,label);
  placeholder.hidden = false;
  document.querySelector("#welcome-title").textContent = title + ".";
  document.querySelector(".subheading").textContent = "Ten moduł będziemy budować krok po kroku.";
}

document.querySelectorAll("[data-view]").forEach((button) => {
  button.addEventListener("click", () => {
    if (button.dataset.view === "editor" && !workspace) loadWorkspace(projects[0]);
    showView(button.dataset.view);
  });
});

document.querySelector("#new-project").addEventListener("click", () => {
  form.reset();
  dialog.showModal();
  document.querySelector("#project-name").focus();
});
document.querySelector("#close-dialog").addEventListener("click", () => dialog.close());
document.querySelector("#cancel-dialog").addEventListener("click", () => dialog.close());

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const name = String(data.get("name") || "").trim();
  const description = String(data.get("description") || "").trim();
  const icon = String(data.get("icon") || "🚀");
  if (!name) return;
  const project = {id:"project-" + Date.now(),name,description:description || "Nowy projekt w Operatorze Pingwina.",icon,type:"Własny projekt"};
  projects.unshift(project);
  saveProjects();
  renderProjects();
  dialog.close();
  openEditor(project);
});

document.querySelectorAll(".file-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    if (!workspace) return;
    workspace[activeFile] = codeEditor.value;
    selectFile(tab.dataset.file);
  });
});

codeEditor.addEventListener("input", () => {
  if (!workspace) return;
  workspace[activeFile] = codeEditor.value;
  saveWorkspace();
  updateSaveIndicator("Zapisano lokalnie", false);
});

document.querySelector("#run-code").addEventListener("click", () => {
  if (!workspace) return;
  workspace[activeFile] = codeEditor.value;
  saveWorkspace();
  runPreview();
});
document.querySelector("#refresh-preview").addEventListener("click", () => {
  if (!workspace) return;
  workspace[activeFile] = codeEditor.value;
  saveWorkspace();
  runPreview();
});
document.querySelector("#reset-code").addEventListener("click", () => {
  if (!activeProject) return;
  const confirmed = window.confirm("Przywrócić przykładowy kod? Obecny kod tego projektu zostanie zastąpiony.");
  if (!confirmed) return;
  workspace = createStarterWorkspace(activeProject);
  saveWorkspace();
  selectFile("html");
  runPreview();
});

codeEditor.addEventListener("keydown", (event) => {
  if (event.key === "Tab") {
    event.preventDefault();
    const start = codeEditor.selectionStart;
    const end = codeEditor.selectionEnd;
    codeEditor.setRangeText("  ",start,end,"end");
    codeEditor.dispatchEvent(new Event("input",{bubbles:true}));
  }
});

dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

renderProjects();
