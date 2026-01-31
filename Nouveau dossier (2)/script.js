
// ====== PROMOTION (ON / OFF) ======
const PROMO_ENABLED = true;
const PROMO_FORCE_SHOW = true;       // true = toujours afficher (utile en local). Mettre false en prod. // mettre false pour désactiver
const PROMO_DELAY_MS = 0; // délai avant affichage (ms)

const PROMO_CONTENT = {
  title: "🎉 Offre spéciale",
  text: "-10% sur le remplacement d’écran jusqu’à samedi",
  actionLabel: "J’en profite",
  actionLink: "https://wa.me/33743150365"
};

// ====== CONFIG ======
const WHATSAPP_NUMBER = "33743150365"; // format international sans +
const PHONE_NUMBER_E164 = "+33743150365"; // bouton appel (tel:)
const SHOP_LABEL = "Aller en boutique";
const SHOP_MAP_URL = "https://www.google.com/maps?q=9+Pl.+de+la+Mairie,+50450+Gavray-sur-Sienne";
const WHATSAPP_INTRO = "Bonjour, je souhaite une réparation :";

// Horaires (affichage)
const OPENING_HOURS = [
  "Lundi : Fermé",
  "Mardi : 10h - 12h30 / 14h30 - 18h00",
  "Mercredi : 9h - 12h30 / 14h30 - 18h00",
  "Jeudi : 10h - 12h30 / 14h30 - 18h00",
  "Vendredi : 10h - 12h30 / 14h30 - 18h00",
  "Samedi : 9h00 - 12h30",
  "Dimanche : Fermé"
];

// Horaires (machine, minutes depuis minuit). 0=Dim..6=Sam
const OPENING_SCHEDULE = {
  0: [],
  1: [],
  2: [[10*60, 12*60+30], [14*60+30, 18*60]],
  3: [[9*60, 12*60+30],  [14*60+30, 18*60]],
  4: [[10*60, 12*60+30], [14*60+30, 18*60]],
  5: [[10*60, 12*60+30], [14*60+30, 18*60]],
  6: [[9*60, 12*60+30]]
};

// Logos marques (remplacez les fichiers dans assets/logos/)
const BRAND_LOGOS = {
  "Apple": "assets/logos/apple.svg",
  "Samsung": "assets/logos/samsung.svg"
};

// Réparations smartphone (liste complète)
const REPAIR_CATALOG_SMARTPHONE = [
  "Ecrans","Batterie","Caméra avant","Caméra Arrière","Bouton volume","Connecteur de charge",
  "Ecouteur","Haut Parleur","Lentille Caméra","NFC","Tiroir carte SIM","Autres pannes"
];

// Icônes (génériques)
const REPAIR_ICONS = {
  "Ecrans": "screen",
  "Batterie": "battery",
  "Caméra avant": "cameraFront",
  "Caméra Arrière": "cameraRear",
  "Bouton volume": "volume",
  "Connecteur de charge": "charge",
  "Ecouteur": "earpiece",
  "Haut Parleur": "speaker",
  "Lentille Caméra": "lens",
  "NFC": "nfc",
  "Tiroir carte SIM": "sim",
  "Autres pannes": "tools"
};

// ====== DONNÉES (EXEMPLE) ======
// Samsung: Samsung -> Samsung S / Samsung A -> Modèles -> Réparations
const DATA = {
  "Smartphone": {
    "Apple": {
      "iPhone 13": {
        "Ecrans": { "prix": 129, "duree": "30 min" },
        "Batterie": { "prix": 79, "duree": "20 min" },
        "Connecteur de charge": { "prix": 89, "duree": "40 min" },
        "Haut Parleur": { "prix": 69, "duree": "30 min" }
      },
      "iPhone 12": {
        "Ecrans": { "prix": 119, "duree": "30 min" },
        "Batterie": { "prix": 75, "duree": "25 min" }
      }
    },
    "Samsung": {
      "Samsung S": {
        "Galaxy S22": {
          "Ecrans": { "prix": 109, "duree": "40 min" },
          "Batterie": { "prix": 89, "duree": "30 min" }
        }
      },
      "Samsung A": {
        "Galaxy A54": {
          "Ecrans": { "prix": 99, "duree": "45 min" }
        }
      }
    }
  },
  "Tablette": {
    "Apple": {
      "iPad 9": { "Ecrans": { "prix": 149, "duree": "1h" } }
    }
  }
};

// ====== DOM ======
const slider = document.getElementById("slider");
const resultEl = document.getElementById("result");
const backBtn = document.getElementById("backBtn");
const restartBtn = document.getElementById("restartBtn");
const progressBar = document.getElementById("progressBar");
const progressSteps = document.getElementById("progressSteps");
const summaryEl = document.getElementById("summary");
const breadcrumbEl = document.getElementById("breadcrumb");



const STEP_ICONS = {
  appareil: "📱",
  marque: "🏷️",
  gamme: "🗂️",
  modele: "📦",
  reparation: "🛠️"
};

const STEP_LABELS = {
  appareil: "Appareil",
  marque: "Marque",
  gamme: "Gamme",
  modele: "Modèle",
  reparation: "Réparation"
};

// ====== STATE ======
let selection = { appareil: null, marque: null, gamme: null, modele: null, reparation: null };
let currentStepIndex = 0;

// ====== UTILS ======
function escapeHtml(str){
  return String(str)
    .replaceAll("&","&amp;")
    .replaceAll("<","&lt;")
    .replaceAll(">","&gt;")
    .replaceAll('"',"&quot;")
    .replaceAll("'","&#039;");
}
function pad2(n){ return String(n).padStart(2,"0"); }
function minutesNow(d){ return d.getHours()*60 + d.getMinutes(); }
function displayTime(mins){
  const h = Math.floor(mins/60);
  const m = mins%60;
  return m === 0 ? `${h}h` : `${h}h${pad2(m)}`;
}
function formatInterval([s,e]){ return `${displayTime(s)}–${displayTime(e)}`; }
function todayHoursText(d=new Date()){
  const intervals = OPENING_SCHEDULE[d.getDay()] || [];
  return intervals.length ? `Ouvert aujourd’hui : ${intervals.map(formatInterval).join(" / ")}` : "Fermé aujourd’hui";
}
function findNextOpening(d){
  for (let off=0; off<8; off++){
    const day = (d.getDay()+off)%7;
    const intervals = OPENING_SCHEDULE[day] || [];
    if (!intervals.length) continue;
    if (off===0){
      const now = minutesNow(d);
      const later = intervals.find(([s,_]) => s > now);
      if (later) return { dayOffset: 0, startMins: later[0] };
    } else {
      return { dayOffset: off, startMins: intervals[0][0] };
    }
  }
  return null;
}

// ====== BADGE ======
function updateOpenBadge(){
  const badge = document.getElementById("openBadge");
  const todayEl = document.getElementById("todayHours");
  const d = new Date();
  const now = minutesNow(d);

  if (todayEl) todayEl.textContent = todayHoursText(d);
  if (!badge) return;

  badge.classList.remove("is-open","is-closed","is-soon");

  const intervals = OPENING_SCHEDULE[d.getDay()] || [];

  // open now?
  for (const [s,e] of intervals){
    if (now >= s && now < e){
      badge.classList.add("is-open");
      badge.textContent = `Ouvert maintenant • ferme à ${displayTime(e)}`;
      return;
    }
  }

  // soon open today?
  const nextToday = intervals.find(([s,_]) => s > now);
  if (nextToday){
    const minsToOpen = nextToday[0] - now;
    if (minsToOpen <= 30){
      badge.classList.add("is-soon");
      badge.textContent = `Bientôt ouvert • ouvre à ${displayTime(nextToday[0])}`;
    } else {
      badge.classList.add("is-closed");
      badge.textContent = `Fermé • ouvre à ${displayTime(nextToday[0])}`;
    }
    return;
  }

  // next day
  const next = findNextOpening(d);
  badge.classList.add("is-closed");
  if (!next){
    badge.textContent = "Fermé • voir horaires";
    return;
  }
  const dayNames = ["dim.","lun.","mar.","mer.","jeu.","ven.","sam."];
  const targetDay = (d.getDay()+next.dayOffset)%7;
  badge.textContent = `Fermé • ouvre ${dayNames[targetDay]} à ${displayTime(next.startMins)}`;
}

// ====== STEPS ======
function computeSteps(){
  const steps = [
    { key: "appareil", title: "1) Type d'appareil" },
    { key: "marque", title: "2) Marque" }
  ];
  const needsGamme = (selection.marque === "Samsung");
  if (needsGamme) steps.push({ key: "gamme", title: "3) Gamme" });
  steps.push({ key: "modele", title: needsGamme ? "4) Modèle" : "3) Modèle" });
  steps.push({ key: "reparation", title: needsGamme ? "5) Type de réparation" : "4) Type de réparation" });
  return steps;
}
function resetAfter(key){
  const order = ["appareil","marque","gamme","modele","reparation"];
  const idx = order.indexOf(key);
  for (let i=idx+1;i<order.length;i++) selection[order[i]] = null;
}
function stepEnabled(stepKey){
  if (stepKey==="appareil") return true;
  if (stepKey==="marque") return !!selection.appareil;
  if (stepKey==="gamme") return !!selection.appareil && selection.marque==="Samsung";
  if (stepKey==="modele"){
    if (!selection.appareil || !selection.marque) return false;
    return selection.marque==="Samsung" ? !!selection.gamme : true;
  }
  if (stepKey==="reparation"){
    if (!selection.appareil || !selection.marque) return false;
    return selection.marque==="Samsung" ? (!!selection.gamme && !!selection.modele) : !!selection.modele;
  }
  return false;
}
function nextStepIndex(){
  const steps = computeSteps();
  for (let i=0;i<steps.length;i++){
    const k = steps[i].key;
    if (!stepEnabled(k)) return i;
    if (!selection[k]) return i;
  }
  return null;
}

// ====== ICONS ======
function iconSvg(name){
  switch (name){
    case "screen": return `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="6" width="16" height="12" rx="2"></rect><line x1="9" y1="20" x2="15" y2="20"></line></svg>`;
    case "battery": return `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="8" width="16" height="8" rx="2"></rect><line x1="21" y1="10" x2="21" y2="14"></line><line x1="8" y1="10" x2="8" y2="14"></line><line x1="11" y1="10" x2="11" y2="14"></line><line x1="14" y1="10" x2="14" y2="14"></line></svg>`;
    case "cameraFront": return `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="7" width="16" height="12" rx="2"></rect><circle cx="12" cy="13" r="3"></circle><circle cx="9" cy="10" r="0.7"></circle></svg>`;
    case "cameraRear": return `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="7" width="16" height="12" rx="2"></rect><circle cx="10" cy="13" r="2.5"></circle><circle cx="15.5" cy="11" r="1.5"></circle></svg>`;
    case "volume": return `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="16" rx="2"></rect><line x1="18" y1="10" x2="21" y2="10"></line><line x1="18" y1="14" x2="21" y2="14"></line></svg>`;
    case "charge": return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3v7H6l9 11v-7h3z"></path></svg>`;
    case "earpiece": return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10c0-3 2-5 5-5s5 2 5 5"></path><path d="M9 10v4c0 1-1 2-2 2"></path><path d="M15 10v4c0 1 1 2 2 2"></path></svg>`;
    case "speaker": return `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="5" width="10" height="14" rx="2"></rect><circle cx="12" cy="14" r="2.5"></circle><circle cx="12" cy="9" r="0.8"></circle></svg>`;
    case "lens": return `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5"></circle><circle cx="12" cy="12" r="1.5"></circle><rect x="4" y="6" width="16" height="12" rx="2"></rect></svg>`;
    case "nfc": return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 7c4 0 8 4 8 8"></path><path d="M8 11c2 0 4 2 4 4"></path><rect x="5" y="5" width="14" height="14" rx="3"></rect></svg>`;
    case "sim": return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3h7l3 3v15a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3z"></path><rect x="9" y="9" width="6" height="8" rx="1.5"></rect></svg>`;
    case "tools": return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 7l3 3"></path><path d="M10 14l7-7"></path><path d="M7 17l3-3"></path><path d="M6 12l6 6"></path><circle cx="6" cy="12" r="1"></circle><circle cx="18" cy="6" r="1"></circle></svg>`;
    default: return "";
  }
}

// ====== OPTIONS ======
function optionsForStep(stepKey){
  if (stepKey==="appareil") return Object.keys(DATA);
  if (stepKey==="marque"){
    if (!selection.appareil) return [];
    return Object.keys(DATA[selection.appareil] || {});
  }
  if (stepKey==="gamme"){
    if (!selection.appareil || selection.marque!=="Samsung") return [];
    return Object.keys((DATA[selection.appareil]||{})["Samsung"] || {});
  }
  if (stepKey==="modele"){
    if (!selection.appareil || !selection.marque) return [];
    const brandNode = (DATA[selection.appareil]||{})[selection.marque];
    if (!brandNode) return [];
    if (selection.marque==="Samsung"){
      if (!selection.gamme) return [];
      return Object.keys(brandNode[selection.gamme]||{});
    }
    return Object.keys(brandNode);
  }
  if (stepKey==="reparation"){
    if (!selection.appareil || !selection.marque || !selection.modele) return [];
    if (selection.appareil==="Smartphone") return REPAIR_CATALOG_SMARTPHONE.slice();
    // tablette: uniquement ce qui existe
    const brandNode = (DATA[selection.appareil]||{})[selection.marque] || {};
    const modelNode = brandNode[selection.modele] || {};
    return Object.keys(modelNode);
  }
  return [];
}

// ====== UI BUILD ======
function createOption(label, key, {withLogo=false, withIcon=false}={}){
  const div = document.createElement("div");
  div.className = "option" + (selection[key]===label ? " active" : "");
  div.setAttribute("role","button");
  div.setAttribute("tabindex","0");

  if (withLogo){
    const img = document.createElement("img");
    img.className = "logo";
    img.alt = "";
    img.loading = "lazy";
    img.src = BRAND_LOGOS[label] || "";
    img.onerror = () => { img.style.display = "none"; };
    if (!img.src) img.style.display = "none";
    div.appendChild(img);
  }

  if (withIcon){
    const iconName = REPAIR_ICONS[label] || "";
    const wrap = document.createElement("span");
    wrap.className = "icon";
    wrap.innerHTML = iconSvg(iconName) || "";
    if (!wrap.innerHTML) wrap.style.display = "none";
    div.appendChild(wrap);
  }

  const span = document.createElement("div");
  span.className = "label";
  span.textContent = label;
  div.appendChild(span);

  const activate = () => {
    selection[key] = label;
    if (key==="marque" && label!=="Samsung") selection.gamme = null;
    resetAfter(key);
    renderPanels();
    const next = nextStepIndex();
    if (next!==null) setCurrentStep(next);
    else renderResult();
  };

  div.addEventListener("click", activate);
  div.addEventListener("keydown", (e)=>{ if (e.key==="Enter"||e.key===" "){ e.preventDefault(); activate(); }});
  return div;
}

function createPanel(title, options, key, flags){
  const panel = document.createElement("div");
  panel.className = "panel";
  const t = document.createElement("div");
  t.className = "panelTitle";
  t.textContent = title;
  panel.appendChild(t);

  const opts = document.createElement("div");
  opts.className = "options";
  options.forEach(o => opts.appendChild(createOption(o, key, flags)));
  panel.appendChild(opts);

  slider.appendChild(panel);
}

function renderPanels(){
  slider.innerHTML = "";
  const steps = computeSteps();
  steps.forEach(s => {
    if (s.key==="appareil") createPanel(s.title, optionsForStep("appareil"), "appareil", {});
    if (s.key==="marque") createPanel(s.title, optionsForStep("marque"), "marque", {withLogo:true});
    if (s.key==="gamme") createPanel(s.title, optionsForStep("gamme"), "gamme", {});
    if (s.key==="modele") createPanel(s.title, optionsForStep("modele"), "modele", {});
    if (s.key==="reparation") createPanel(s.title, optionsForStep("reparation"), "reparation", {withIcon:true});
  });

  const idx = nextStepIndex();
  if (idx!==null) setCurrentStep(idx); else setCurrentStep(steps.length-1);
  updateSummary();
  updateBreadcrumb();
}

function setCurrentStep(idx){
  const steps = computeSteps();
  currentStepIndex = Math.max(0, Math.min(idx, steps.length-1));
  slider.style.transform = `translateX(-${currentStepIndex*100}%)`;
  [...slider.querySelectorAll(".panel")].forEach((p,i)=>p.classList.toggle("is-active", i===currentStepIndex));
  backBtn.disabled = currentStepIndex===0;
  updateProgress();
  updateSummary();
  updateBreadcrumb();
}

function updateProgress(){
  const steps = computeSteps();
  const pct = (currentStepIndex)/(steps.length-1)*100;
  progressBar.style.width = `${isFinite(pct)?pct:0}%`;
  progressSteps.innerHTML = "";
  steps.forEach((s,i)=>{
    const sp = document.createElement("span");
    sp.textContent = s.title.replace(/^\d\)\s*/,"");
    if (i===currentStepIndex) sp.classList.add("active");
    progressSteps.appendChild(sp);
  });
}

function updateSummary(){
  const steps = computeSteps();

  // Breadcrumb
  if (breadcrumbEl){
    breadcrumbEl.innerHTML = "";
    let first = true;
    steps.forEach((s, idx) => {
      const val = selection[s.key];
      if (!val) return;

      if (!first){
        const sep = document.createElement("span");
        sep.className = "sep";
        sep.textContent = "›";
        breadcrumbEl.appendChild(sep);
      }
      first = false;

      const crumb = document.createElement("span");
      crumb.className = "crumb";
      const icon = STEP_ICONS[s.key] || "";
      crumb.innerHTML = `${icon ? `<span aria-hidden="true">${icon}</span>` : ""}<span>${escapeHtml(val)}</span>`;

      crumb.addEventListener("click", () => {
        resultEl.style.display = "none";
        setCurrentStep(idx);
        window.scrollTo({ top: 0, behavior: "smooth" });
      });

      breadcrumbEl.appendChild(crumb);
    });
  }

  // Cards recap (progressive reveal)
  if (!summaryEl) return;
  summaryEl.innerHTML = "";

  let shown = 0;
  steps.forEach((s, idx) => {
    const val = selection[s.key];
    if (!val) return;

    const chip = document.createElement("div");
    chip.className = "chip";
    chip.style.animationDelay = `${shown * 70}ms`; // progressive
    shown++;

    chip.innerHTML = `<span class="k">${STEP_LABELS[s.key] || s.key}</span><span class="v">${escapeHtml(val)}</span>`;
    chip.addEventListener("click", () => {
      resultEl.style.display = "none";
      setCurrentStep(idx);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    summaryEl.appendChild(chip);
  });
}


function updateBreadcrumb(){
  if (!breadcrumbEl) return;
  const steps = computeSteps();
  breadcrumbEl.innerHTML = "";

  steps.forEach((s, idx) => {
    const val = selection[s.key];
    if (!val) return;

    const c = document.createElement("div");
    c.className = "crumb";
    c.innerHTML = `<span>${val}</span>`;
    c.onclick = () => {
      resultEl.style.display = "none";
      setCurrentStep(idx);
      window.scrollTo({top:0, behavior:"smooth"});
    };
    breadcrumbEl.appendChild(c);

    if (idx < steps.length-1 && selection[steps[idx+1].key]){
      const sep = document.createElement("span");
      sep.className = "sep";
      sep.textContent = "›";
      breadcrumbEl.appendChild(sep);
    }
  });
}

// ====== RESULT ======
function renderHours(){
  return `
    <div class="hours">
      <strong>Horaires d'ouverture</strong>
      <ul>${OPENING_HOURS.map(h=>`<li>${h}</li>`).join("")}</ul>
    </div>
  `;
}

function buildWhatsAppLink(){
  const parts=[selection.appareil, selection.marque, selection.gamme, selection.modele, selection.reparation].filter(Boolean);
  const msg = `${WHATSAPP_INTRO} ${parts.join(" / ")}.`;
  return `https://wa.me/${encodeURIComponent(WHATSAPP_NUMBER)}?text=${encodeURIComponent(msg)}`;
}
function callLink(){ return `tel:${PHONE_NUMBER_E164}`; }

function getRepairObjectOrNull(){
  const brandNode = (DATA[selection.appareil]||{})[selection.marque];
  if (!brandNode) return null;
  if (selection.marque==="Samsung"){
    const modelNode = ((brandNode[selection.gamme]||{})[selection.modele]) || null;
    return modelNode ? (modelNode[selection.reparation]||null) : null;
  }
  const modelNode = brandNode[selection.modele] || null;
  return modelNode ? (modelNode[selection.reparation]||null) : null;
}

function renderContactOnly(){
  resultEl.style.display = "block";
  const crumbs = `
    <div class="pills">
      <span class="pill">${escapeHtml(selection.appareil)}</span>
      <span class="pill">${escapeHtml(selection.marque)}</span>
      ${selection.gamme ? `<span class="pill">${escapeHtml(selection.gamme)}</span>` : ``}
      <span class="pill">${escapeHtml(selection.modele)}</span>
      <span class="pill">${escapeHtml(selection.reparation)}</span>
    </div>
  `;
  resultEl.innerHTML = `
    ${crumbs}
    <p class="price">Sur devis</p>
    <p class="notice">Pour cette panne, contactez-nous par téléphone ou passez directement en boutique.</p>

    <div class="actions">
      <a class="btn btn-call" href="${callLink()}">Appeler</a>
      <a class="btn btn-primary" href="${buildWhatsAppLink()}" target="_blank" rel="noopener">WhatsApp</a>
      <a class="btn btn-map" href="${SHOP_MAP_URL}" target="_blank" rel="noopener">${SHOP_LABEL}</a>
      <button class="btn btn-secondary" type="button" id="editBtn">Modifier</button>
    </div>
    ${renderHours()}
  `;
  const editBtn = document.getElementById("editBtn");
  if (editBtn){
    editBtn.onclick = () => {
      resultEl.style.display = "none";
      const steps = computeSteps();
      const repIdx = steps.findIndex(s=>s.key==="reparation");
      setCurrentStep(repIdx>=0 ? repIdx : steps.length-1);
    };
  }
}

function renderResult(){
  const steps = computeSteps();
  const done = steps.every(s=>selection[s.key]);
  if (!done){ resultEl.style.display="none"; return; }

  if (selection.reparation==="Autres pannes"){ renderContactOnly(); return; }

  const rep = getRepairObjectOrNull();
  if (!rep){ renderContactOnly(); return; }

  resultEl.style.display = "block";
  const crumbs = `
    <div class="pills">
      <span class="pill">${escapeHtml(selection.appareil)}</span>
      <span class="pill">${escapeHtml(selection.marque)}</span>
      ${selection.gamme ? `<span class="pill">${escapeHtml(selection.gamme)}</span>` : ``}
      <span class="pill">${escapeHtml(selection.modele)}</span>
      <span class="pill">${escapeHtml(selection.reparation)}</span>
    </div>
  `;
  resultEl.innerHTML = `
    ${crumbs}
    <p class="price">${escapeHtml(rep.prix)} €</p>
    <div class="meta"><span>Durée : ${escapeHtml(rep.duree)}</span></div>

    <div class="actions">
      <a class="btn btn-primary" href="${buildWhatsAppLink()}" target="_blank" rel="noopener">WhatsApp</a>
      <a class="btn btn-call" href="${callLink()}">Appeler</a>
      <button class="btn btn-secondary" type="button" id="editBtn">Modifier</button>
    </div>
  `;
  const editBtn = document.getElementById("editBtn");
  if (editBtn){
    editBtn.onclick = () => {
      resultEl.style.display = "none";
      const stepsNow = computeSteps();
      const repIdx = stepsNow.findIndex(s=>s.key==="reparation");
      setCurrentStep(repIdx>=0 ? repIdx : stepsNow.length-1);
      window.scrollTo({top:0, behavior:"smooth"});
    };
  }
}

// ====== NAV ======
backBtn.addEventListener("click", ()=>{
  resultEl.style.display="none";
  setCurrentStep(currentStepIndex-1);
});
restartBtn.addEventListener("click", ()=>{
  selection = { appareil:null, marque:null, gamme:null, modele:null, reparation:null };
  resultEl.style.display="none";
  renderPanels();
  setCurrentStep(0);
});


function initPromo(){
  if (!PROMO_ENABLED) return;

  const modal = document.getElementById("promoModal");
  const closeBtn = document.getElementById("promoClose");
  const backdrop = document.getElementById("promoBackdrop");

  if (!modal) return;

  // fill content
  document.getElementById("promoTitle").textContent = PROMO_CONTENT.title;
  document.getElementById("promoText").textContent = PROMO_CONTENT.text;
  const action = document.getElementById("promoAction");
  action.textContent = PROMO_CONTENT.actionLabel;
  action.href = PROMO_CONTENT.actionLink;

  // show once per session
  if (sessionStorage.getItem("promoSeen")) return;

  setTimeout(() => {
    modal.classList.add("active");
    modal.setAttribute("aria-hidden","false");
    sessionStorage.setItem("promoSeen","1");
  }, PROMO_DELAY_MS);

  const close = () => {
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden","true");
  };

  closeBtn.addEventListener("click", close);
  backdrop.addEventListener("click", close);
}


// ====== PROMO MODAL LOGIC ======
function initPromoModal(){
  if (!PROMO_ENABLED) return;

  const modal = document.getElementById("promoModal");
  const badge = document.getElementById("promoBadge");
  const title = document.getElementById("promoTitle");
  const text  = document.getElementById("promoText");
  const cta   = document.getElementById("promoCta");
  const img   = document.getElementById("promoImg");
  const dont  = document.getElementById("promoDontShow");

  if (!modal || !title || !text || !cta) return;

  const keySeen = `promo_seen_${PROMO_ID}`;
  const keyDont = `promo_dont_${PROMO_ID}`;

  const canStorage = (() => {
    try { localStorage.setItem("__t","1"); localStorage.removeItem("__t"); return true; }
    catch(e){ return false; }
  })();

  if (!PROMO_FORCE_SHOW && canStorage){
    if (localStorage.getItem(keyDont) === "1") return;
    if (sessionStorage.getItem(keySeen) === "1") return;
  }

  if (badge) badge.textContent = PROMO_BADGE;
  title.textContent = PROMO_TITLE;
  text.textContent  = PROMO_TEXT;
  cta.textContent   = PROMO_CTA_LABEL;
  cta.href          = PROMO_CTA_URL;

  if (img){
    if (PROMO_IMAGE_URL && PROMO_IMAGE_URL.trim().length){
      img.src = PROMO_IMAGE_URL;
      img.classList.add("is-on");
    } else {
      img.classList.remove("is-on");
    }
  }

  function open(){
    modal.classList.add("is-open");
    modal.style.display = "block"; // force au cas où
    modal.setAttribute("aria-hidden","false");
    document.body.style.overflow = "hidden";
  }

  function close(){
    modal.classList.remove("is-open");
    modal.style.display = "none";
    modal.setAttribute("aria-hidden","true");
    document.body.style.overflow = "";
    if (canStorage){
      sessionStorage.setItem(keySeen, "1");
      if (dont && dont.checked) localStorage.setItem(keyDont, "1");
    }
  }

  setTimeout(open, PROMO_DELAY_MS);

  modal.querySelectorAll("[data-close='1']").forEach(el => el.addEventListener("click", close));
  document.addEventListener("keydown", (e)=>{ if (e.key === "Escape" && modal.classList.contains("is-open")) close(); });
}

// ====== INIT ======

renderPanels();
setCurrentStep(0);
updateOpenBadge();
initPromo();
setInterval(updateOpenBadge, 60*1000);
initPromoModal();

// auto show/hide result when complete
const observer = new MutationObserver(()=>{
  const steps = computeSteps();
  const done = steps.every(s=>selection[s.key]);
  if (done) renderResult(); else resultEl.style.display="none";
});
observer.observe(slider, { childList:true, subtree:true });
