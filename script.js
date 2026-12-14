const themeStorageKey = "operator-pingwina-theme-v1";
const themes = ["italy-dark","italy-light","fire-light","fire-dark","ocean-light","ocean-dark","neon"];
function getSavedTheme() {
  try {
    const saved = localStorage.getItem(themeStorageKey);
    return themes.includes(saved) ? saved : "italy-dark";
  } catch { return "italy-dark"; }
}
function applyTheme(theme) {
  const selected = themes.includes(theme) ? theme : "italy-dark";
  document.body.dataset.theme = selected;
  document.documentElement.style.colorScheme = ["italy-dark","fire-dark","ocean-dark","neon"].includes(selected) ? "dark" : "light";
  try { localStorage.setItem(themeStorageKey, selected); } catch {}
  const select = document.querySelector("#operator-theme-select");
  if (select) select.value = selected;
}
applyTheme(getSavedTheme());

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
    <nav><strong>IL NOSTRO SITO</strong><a href="#attivita">Attività</a><a href="#gioco">La tua avventura</a><a href="#contatto">Contatto</a></nav>
    <p class="sopratitolo">BENVENUTI</p>
    <h1>Un posto pieno<br>di possibilità.</h1>
    <p>Scopri il nostro progetto, completa le attività e raccogli premi con il piccolo pinguino.</p>
    <a class="pulsante" href="#attivita">Scopri di più</a>
  </header>
  <main>
    <section id="attivita"><p class="sopratitolo">COSA FACCIAMO</p><h2>Le nostre attività</h2><p>Qui puoi descrivere le attività, aggiungere informazioni e presentare il progetto.</p></section>

    <section id="gioco" class="game-section" data-pinguino-game>
      <p class="sopratitolo">IL TUO PICCOLO GIOCO</p>
      <h2>La tua avventura 🐧</h2>
      <p class="game-intro">Completa le attività, guadagna XP, raccogli pesci e prenditi cura del pinguino.</p>
      <div class="game-stats">
        <article><span>⭐</span><small>Punti XP</small><strong id="xp-value">0</strong></article>
        <article><span>🐟</span><small>Pesci</small><strong id="fish-value">0</strong></article>
        <article><span>🐧</span><small>Il pinguino</small><strong id="fed-status">Affamato</strong></article>
      </div>
      <div class="game-status" id="game-status" aria-live="polite">Benvenuto! Completa la tua prima attività.</div>
      <div class="game-columns">
        <div class="game-card">
          <h3>🎯 Completa un'attività</h3>
          <label for="task-name">Nome dell'attività</label>
          <input id="task-name" maxlength="70" placeholder="Es. Completare il progetto">
          <label class="check-line"><input id="task-perfect" type="checkbox"> Ho completato tutta l'attività perfettamente</label>
          <button class="game-button" id="complete-task">Completa attività</button>
          <p class="game-note">XP per attività: 1 (pinguino affamato) o 2 (pinguino nutrito). Con il bonus ×2: rispettivamente 2 o 4 XP.</p>
          <p class="game-note">Ricompensa: 1 pesce normalmente; 3 pesci per un'attività perfetta con il pinguino nutrito.</p>
        </div>
        <div class="game-card">
          <h3>🛍️ Negozio</h3>
          <div class="shop-item"><div><b>🐟 1 pesce</b><small>Per nutrire il pinguino</small></div><strong>50 XP</strong><button class="game-button secondary" id="buy-fish">Acquista</button></div>
          <div class="shop-item"><div><b>✨ Bonus punti ×2</b><small>Dura 1 ora</small></div><strong>100 XP</strong><button class="game-button secondary" id="buy-bonus">Acquista</button></div>
          <div class="shop-item"><div><b>🐧 Nutri il pinguino</b><small>Consuma 1 pesce · dura 3 ore</small></div><strong>1 pesce</strong><button class="game-button secondary" id="feed-penguin">Nutri</button></div>
          <div class="timers"><p id="fed-timer">Pinguino: non nutrito</p><p id="bonus-timer">Bonus ×2: non attivo</p></div>
        </div>
      </div>
      <div class="game-card history-card">
        <div class="history-heading"><h3>📜 Le tue attività</h3><button class="reset-progress" id="reset-game">Azzera progressi</button></div>
        <ul id="task-history"><li>Ancora nessuna attività completata.</li></ul>
      </div>
      <p class="game-note privacy-note">I tuoi progressi vengono salvati solo in questo browser.</p>
    </section>

    <section id="contatto"><p class="sopratitolo">SCOPRICI</p><h2>Visita anche Boruja</h2><p>Per altre informazioni visita il sito collegato.</p><a class="pulsante" href="https://boruja.org/" target="_blank" rel="noopener">Apri boruja.org ↗</a></section>
  </main>
  <footer>© 2026 Il nostro sito</footer>
</body>
</html>`,
      css: `* { box-sizing: border-box; }
body { margin: 0; font-family: Arial, sans-serif; color: #243047; background: #f5f7fb; }
.hero { min-height: 390px; padding: 28px max(7vw, 24px) 65px; color: white; background: linear-gradient(125deg, #182d4b, #456c83); }
nav { display: flex; align-items: center; gap: 25px; flex-wrap: wrap; }
nav strong { margin-right: auto; letter-spacing: 2px; }
nav a { color: white; text-decoration: none; font-size: 14px; }
.sopratitolo { color: #b87945; font-size: 11px; font-weight: bold; letter-spacing: 3px; }
.hero .sopratitolo { margin-top: 75px; color: #e8bd91; }
h1 { font-size: clamp(42px, 7vw, 76px); line-height: 1.02; margin: 12px 0; }
.hero p:not(.sopratitolo) { color: #e0e8f1; }
.pulsante { display: inline-block; margin-top: 14px; padding: 12px 18px; border-radius: 7px; color: white; background: #b87945; text-decoration: none; }
main { max-width: 1000px; margin: auto; padding: 25px; }
section { padding: 40px 10px; border-bottom: 1px solid #dce2ea; }
h2 { font-size: 30px; margin: 8px 0; }
section p:not(.sopratitolo) { line-height: 1.7; color: #657187; }
section .pulsante { color: white; }
footer { padding: 25px; text-align: center; color: #78859a; font-size: 13px; }
.game-section { scroll-margin-top: 20px; }
.game-intro { max-width: 650px; }
.game-stats { display: grid; grid-template-columns: repeat(3,1fr); gap: 13px; margin: 24px 0 15px; }
.game-stats article { background: white; border: 1px solid #e0e6ef; border-radius: 13px; padding: 17px; box-shadow: 0 7px 22px #20334d0b; }
.game-stats article span { display: block; font-size: 23px; }
.game-stats small,.game-stats strong { display: block; }
.game-stats small { color: #78859a; margin-top: 7px; font-size: 12px; }
.game-stats strong { color: #243047; font-size: 23px; margin-top: 3px; }
.game-status { background: #eaf3f7; border-left: 4px solid #56869a; border-radius: 7px; padding: 12px 15px; color: #315367; font-size: 13px; margin: 15px 0; }
.game-columns { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; align-items: start; }
.game-card { background: white; border: 1px solid #e0e6ef; border-radius: 13px; padding: 19px; margin-top: 14px; }
.game-card h3 { margin: 0 0 16px; font-size: 17px; }
.game-card label { display: block; font-size: 12px; color: #59677d; margin: 12px 0 7px; }
.game-card input:not([type=checkbox]) { width: 100%; padding: 11px 12px; border: 1px solid #d4dce8; border-radius: 8px; font: inherit; }
.check-line { display: flex !important; align-items: center; gap: 9px; }
.check-line input { width: 16px; height: 16px; }
.game-button { border: 0; border-radius: 8px; background: #315c75; color: white; padding: 11px 14px; font-weight: bold; cursor: pointer; }
.game-button:hover { filter: brightness(1.1); }
.game-button:disabled { opacity: .45; cursor: not-allowed; }
.game-card > .game-button { width: 100%; margin-top: 10px; }
.game-note { color: #7a8799 !important; font-size: 11px; line-height: 1.55 !important; }
.shop-item { display: grid; grid-template-columns: 1fr auto; gap: 8px 12px; align-items: center; padding: 13px 0; border-top: 1px solid #edf0f5; }
.shop-item:first-of-type { border-top: 0; }
.shop-item b,.shop-item small { display: block; }
.shop-item b { font-size: 13px; }
.shop-item small { color: #8490a2; font-size: 11px; margin-top: 4px; }
.shop-item strong { font-size: 13px; white-space: nowrap; }
.shop-item .game-button { grid-column: 1 / -1; }
.game-button.secondary { background: #e9eef5; color: #31536a; }
.timers { background: #f4f7fa; border-radius: 8px; padding: 8px 12px; margin-top: 12px; }
.timers p { font-size: 11px; margin: 5px 0; }
.history-card { margin-top: 15px; }
.history-heading { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
.history-heading h3 { margin: 0; }
.reset-progress { border: 0; background: transparent; color: #9a5c51; font-size: 11px; cursor: pointer; }
#task-history { padding-left: 20px; color: #59677d; font-size: 12px; line-height: 1.8; }
.privacy-note { font-size: 10px; }
@media(max-width:700px) { .game-columns { grid-template-columns: 1fr; } .game-stats { grid-template-columns: 1fr; } nav { gap: 13px; } nav strong { width: 100%; } main { padding: 18px; } .history-heading { align-items: flex-start; flex-direction: column; } }`,
      js: `// Meccanica del pinguino: salvataggio locale, negozio, XP e ricompense.
(() => {
  const key = 'sito-italiano-pinguino-v1';
  const oneHour = 60 * 60 * 1000;
  const threeHours = 3 * oneHour;
  const defaults = { xp: 0, fish: 0, fedUntil: 0, bonusUntil: 0, history: [] };
  let state;
  try {
    state = { ...defaults, ...JSON.parse(localStorage.getItem(key) || '{}') };
  } catch {
    state = { ...defaults };
  }

  const el = (id) => document.getElementById(id);
  const save = () => {
    try { localStorage.setItem(key, JSON.stringify(state)); }
    catch { show('Impossibile salvare i progressi in questo browser.'); }
  };
  const remaining = (until) => Math.max(0, until - Date.now());
  const duration = (ms) => {
    const total = Math.ceil(ms / 60000);
    const hours = Math.floor(total / 60);
    const minutes = total % 60;
    return hours ? hours + ' h ' + minutes + ' min' : minutes + ' min';
  };
  const fed = () => remaining(state.fedUntil) > 0;
  const bonus = () => remaining(state.bonusUntil) > 0;
  function show(message) { el('game-status').textContent = message; }
  function render() {
    el('xp-value').textContent = state.xp;
    el('fish-value').textContent = state.fish;
    el('fed-status').textContent = fed() ? 'Nutrito 🐧' : 'Affamato';
    el('fed-timer').textContent = fed() ? 'Pinguino nutrito per ancora: ' + duration(remaining(state.fedUntil)) : 'Pinguino: non nutrito';
    el('bonus-timer').textContent = bonus() ? 'Bonus ×2 attivo per ancora: ' + duration(remaining(state.bonusUntil)) : 'Bonus ×2: non attivo';
    const list = el('task-history');
    list.innerHTML = '';
    if (!state.history.length) {
      const item = document.createElement('li');
      item.textContent = 'Ancora nessuna attività completata.';
      list.append(item);
    } else {
      state.history.slice(0, 8).forEach((entry) => {
        const item = document.createElement('li');
        item.textContent = entry;
        list.append(item);
      });
    }
    el('buy-fish').disabled = state.xp < 50;
    el('buy-bonus').disabled = state.xp < 100;
    el('feed-penguin').disabled = state.fish < 1 || fed();
  }

  el('buy-fish').addEventListener('click', () => {
    if (state.xp < 50) return show('Non hai abbastanza XP: servono 50 XP.');
    state.xp -= 50;
    state.fish += 1;
    save(); render(); show('Hai acquistato 1 pesce! 🐟');
  });
  el('buy-bonus').addEventListener('click', () => {
    if (state.xp < 100) return show('Non hai abbastanza XP: servono 100 XP.');
    state.xp -= 100;
    state.bonusUntil = Math.max(Date.now(), state.bonusUntil) + oneHour;
    save(); render(); show('Bonus punti ×2 attivato per 1 ora! ✨');
  });
  el('feed-penguin').addEventListener('click', () => {
    if (state.fish < 1) return show('Ti serve almeno 1 pesce per nutrire il pinguino.');
    if (fed()) return show('Il pinguino è già nutrito!');
    state.fish -= 1;
    state.fedUntil = Date.now() + threeHours;
    save(); render(); show('Il pinguino è sazio per 3 ore! 🐧');
  });
  el('complete-task').addEventListener('click', () => {
    const name = el('task-name').value.trim();
    if (!name) return show('Scrivi prima il nome dell’attività.');
    const perfect = el('task-perfect').checked;
    const isFed = fed();
    const hasBonus = bonus();
    const gainedXp = (isFed ? 2 : 1) * (hasBonus ? 2 : 1);
    const gainedFish = perfect && isFed ? 3 : 1;
    const extraXp = perfect && isFed && hasBonus ? 10 : 0;
    state.xp += gainedXp + extraXp;
    state.fish += gainedFish;
    const note = name + ': +' + gainedXp + (extraXp ? ' + 10 XP bonus' : '') + ', +' + gainedFish + ' pesce' + (gainedFish === 1 ? '' : 'i') + (perfect && isFed ? ' (perfetta!)' : '');
    state.history.unshift(note);
    state.history = state.history.slice(0, 30);
    el('task-name').value = '';
    el('task-perfect').checked = false;
    save(); render();
    show('Attività completata! ' + note);
  });
  el('reset-game').addEventListener('click', () => {
    if (!window.confirm('Vuoi davvero azzerare XP, pesci e bonus?')) return;
    state = { ...defaults, history: [] };
    save(); render(); show('Progressi azzerati. Puoi ricominciare!');
  });
  render();
  window.setInterval(render, 15000);
})();`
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
    open.textContent = project.id === "italian-site" ? "Otwórz stronę →" : "Otwórz w edytorze →";
    open.addEventListener("click", () => {
      if (project.id === "italian-site") {
        window.location.href = "https://pingwinek-432.github.io/wloski/";
        return;
      }
      openEditor(project);
    });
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
  if (view === "settings") {
    const themeWrap = document.createElement("div");
    themeWrap.className = "theme-settings-card";
    const themeTitle = document.createElement("h3");
    themeTitle.textContent = "🎨 Motyw kolorystyczny";
    const themeDescription = document.createElement("p");
    themeDescription.textContent = "Wybierz wygląd całego Operatora.";
    const themeSelect = document.createElement("select");
    themeSelect.id = "operator-theme-select";
    themeSelect.setAttribute("aria-label", "Wybierz motyw kolorystyczny");
    themeSelect.innerHTML = '<option value="italy-dark">🇮🇹 Włoska flaga (ciemny)</option><option value="italy-light">🇮🇹 Włoska flaga (jasny)</option><option value="fire-light">🔥 Ognisty (jasny)</option><option value="fire-dark">🌋 Ognisty (ciemny)</option><option value="ocean-light">🌊 Ocean (jasny)</option><option value="ocean-dark">🌌 Ciemny ocean</option><option value="neon">💜 Neonowy</option>';
    themeSelect.value = getSavedTheme();
    themeSelect.addEventListener("change", () => applyTheme(themeSelect.value));
    themeWrap.append(themeTitle, themeDescription, themeSelect);
    placeholder.append(themeWrap);
  }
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
