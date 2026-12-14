const starterProjects = [
  {id:"italian-site",name:"Strona włoska",description:"Witryna poświęcona działalności i informacjom po włosku.",icon:"🇮🇹",type:"Strona internetowa"},
  {id:"pingwinblok",name:"PingwinBlok",description:"Własny edytor programowania inspirowany Scratch.",icon:"🐧",type:"Aplikacja"},
  {id:"pingwin-adventure",name:"Pingwin Adventure",description:"Przygoda w lodowym świecie budowanym z bloków.",icon:"🎮",type:"Gra"}
];

const storageKey = "operator-pingwina-projects-v1";
const projectGrid = document.querySelector("#project-grid");
const projectCount = document.querySelector("#project-count");
const dialog = document.querySelector("#project-dialog");
const form = document.querySelector("#project-form");
let projects = loadProjects();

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
    open.textContent = "Szczegóły projektu →";
    open.addEventListener("click", () => {
      window.alert(project.name + "\n\n" + (project.description || "Brak opisu.") + "\n\nTo na razie karta projektu. W kolejnych etapach dodamy otwieranie jego plików i edytora.");
    });

    card.append(top, title, description, open);
    projectGrid.append(card);
  });
}

const pageNames = {
  home: "Pulpit",
  projects: "Projekty",
  files: "Pliki",
  ai: "Pingwin AI",
  settings: "Ustawienia"
};

function showView(view) {
  document.querySelectorAll(".nav-item[data-view]").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === view);
  });
  document.querySelector("#page-name").textContent = pageNames[view] || "Pulpit";

  const welcomeTitle = document.querySelector("#welcome-title");
  const subheading = document.querySelector(".subheading");
  const projectsSection = document.querySelector("#projects-section");
  const stats = document.querySelector(".stats-grid");
  const bottom = document.querySelector(".bottom-grid");
  let placeholder = document.querySelector("#view-placeholder");

  if (view === "home" || view === "projects") {
    welcomeTitle.textContent = view === "home" ? "Witaj w bazie, Pingwinie." : "Twoje projekty.";
    subheading.textContent = view === "home" ? "Wszystkie pomysły, projekty i narzędzia — w jednym miejscu." : "Tutaj zbierają się wszystkie Twoje pomysły.";
    projectsSection.hidden = false;
    stats.hidden = view === "projects";
    bottom.hidden = view === "projects";
    if (placeholder) placeholder.hidden = true;
    projectsSection.querySelector(".eyebrow").textContent = view === "home" ? "TWOJA PRACA" : "WSZYSTKIE PRZESTRZENIE";
    projectsSection.querySelector("h2").textContent = view === "home" ? "Ostatnie projekty" : "Lista projektów";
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
    files: ["📁", "Przestrzeń na pliki", "Tutaj dodamy przeglądanie plików projektów, foldery i podgląd kodu. Na razie ten moduł jest przygotowany do rozbudowy."],
    ai: ["✳️", "Pingwin AI", "Tutaj podłączymy prawdziwego asystenta AI, który pomoże planować, pisać kod i pracować nad Twoimi projektami. Sam interfejs nie udaje jeszcze połączenia z AI."],
    settings: ["⚙️", "Ustawienia Operatora", "W kolejnych etapach dodamy motyw, ustawienia przestrzeni roboczej i połączenia z usługami."]
  };
  const [icon, title, description] = messages[view] || messages.files;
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
  placeholder.append(symbol, heading, text, label);
  placeholder.hidden = false;
  welcomeTitle.textContent = title + ".";
  subheading.textContent = "Ten moduł będziemy budować krok po kroku.";
}

document.querySelectorAll("[data-view]").forEach((button) => {
  button.addEventListener("click", () => showView(button.dataset.view));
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

  projects.unshift({
    id: "project-" + Date.now(),
    name,
    description: description || "Nowy projekt w Operatorze Pingwina.",
    icon,
    type: "Własny projekt"
  });
  saveProjects();
  renderProjects();
  dialog.close();
  showView("projects");
});

dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

renderProjects();
