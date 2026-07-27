(function () {
  const PAGES = ["home", "properties", "solvent", "hardness", "pollution", "assessment"];
  const stateKey = "chem10_ch6_water_state_v1";
  const defaultState = {
    visited: {},
    quiz: { score: null, total: 0, answers: {}, completedAt: null },
    checklist: {},
    lab: { hardnessMode: "hard", methods: [] }
  };

  const state = loadState();

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(stateKey) || "{}");
      return {
        visited: { ...defaultState.visited, ...(saved.visited || {}) },
        quiz: {
          ...defaultState.quiz,
          ...(saved.quiz || {}),
          answers: { ...defaultState.quiz.answers, ...((saved.quiz && saved.quiz.answers) || {}) }
        },
        checklist: { ...defaultState.checklist, ...(saved.checklist || {}) },
        lab: { ...defaultState.lab, ...(saved.lab || {}) }
      };
    } catch (error) {
      return JSON.parse(JSON.stringify(defaultState));
    }
  }

  function saveState() {
    localStorage.setItem(stateKey, JSON.stringify(state));
  }

  function currentPage() {
    return document.body.dataset.page || "home";
  }

  function markVisited(page) {
    state.visited[page] = true;
    saveState();
  }

  function pageTitle(page) {
    return ({
      home: "Water World",
      properties: "Properties",
      solvent: "Universal Solvent",
      hardness: "Hardness Lab",
      pollution: "Pollutants & Health",
      assessment: "Assessment"
    })[page] || page;
  }

  function updateGlobalUI() {
    const page = currentPage();
    document.querySelectorAll("[data-nav]").forEach((link) => {
      const target = link.dataset.nav;
      link.classList.toggle("active", target === page);
      link.classList.toggle("visited", !!state.visited[target]);
      link.setAttribute("aria-current", target === page ? "page" : "false");
    });

    const visitedCount = PAGES.filter((p) => state.visited[p]).length;
    const percent = Math.round((visitedCount / PAGES.length) * 100);
    document.querySelectorAll("[data-progress-ring]").forEach((ring) => ring.style.setProperty("--progress", `${percent}%`));
    document.querySelectorAll("[data-progress-text]").forEach((el) => (el.textContent = `${percent}%`));
    document.querySelectorAll("[data-progress-detail]").forEach((el) => (el.textContent = `${visitedCount}/${PAGES.length} pages visited`));
    document.querySelectorAll("[data-quiz-score]").forEach((el) => {
      el.textContent = state.quiz.score === null ? "Not attempted" : `${state.quiz.score}/${state.quiz.total}`;
    });
    document.querySelectorAll("[data-page-name]").forEach((el) => (el.textContent = pageTitle(page)));
  }

  function gsapAvailable() {
    return typeof window.gsap !== "undefined";
  }

  function animateOnLoad() {
    if (!gsapAvailable()) return;
    window.gsap.from(".animate-in", {
      y: 18,
      opacity: 0,
      duration: 0.7,
      stagger: 0.08,
      ease: "power2.out"
    });
  }

  function initHome() {
    const dropGrid = document.getElementById("dropGrid");
    if (dropGrid && dropGrid.children.length === 0) {
      for (let i = 1; i <= 100; i += 1) {
        const drop = document.createElement("span");
        drop.className = "water-drop " + (i <= 97 ? "drop-salt" : "drop-fresh");
        if (i === 98) drop.classList.add("drop-access");
        drop.title = i <= 97 ? "Salt water" : i === 98 ? "Accessible fresh water highlight" : "Fresh water";
        dropGrid.appendChild(drop);
      }
    }

    const focusButtons = document.querySelectorAll("[data-focus]");
    const explain = document.getElementById("distributionExplain");
    const content = {
      salt: "97% salt water: mostly oceans and seas, useful for climate balance but not directly drinkable without desalination.",
      fresh: "3% fresh water: found in ice caps, glaciers, underground water, rivers and lakes.",
      access: "Only 1% accessible: the chapter highlights how little water is readily available for human use, so conservation matters."
    };
    focusButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        focusButtons.forEach((b) => b.classList.remove("active", "bg-sky-600", "text-white"));
        btn.classList.add("active", "bg-sky-600", "text-white");
        if (explain) explain.textContent = content[btn.dataset.focus];
      });
    });
  }

  function initTabs(buttonSelector, panelSelector, attrName) {
    const buttons = document.querySelectorAll(buttonSelector);
    const panels = document.querySelectorAll(panelSelector);
    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        const key = button.dataset[attrName];
        buttons.forEach((b) => b.classList.remove("active"));
        button.classList.add("active");
        panels.forEach((panel) => panel.classList.toggle("active", panel.dataset[attrName + "Panel"] === key));
      });
    });
  }

  function initProperties() {
    initTabs("[data-property]", "[data-property-panel]", "property");
    const molecule = document.getElementById("molecule");
    document.getElementById("rotateMolecule")?.addEventListener("click", () => molecule?.classList.toggle("spin"));
    document.getElementById("togglePairs")?.addEventListener("click", () => molecule?.classList.toggle("show-pairs"));
  }

  function initSolvent() {
    const dissolveBtn = document.getElementById("dissolveBtn");
    const resetBtn = document.getElementById("resetDissolve");
    const ions = Array.from(document.querySelectorAll("#solventStage [data-ion]"));
    const waters = Array.from(document.querySelectorAll("#solventStage [data-water]"));
    const status = document.getElementById("solventStatus");
    const targets = [
      [-154, -104], [150, -88], [-126, 88], [132, 104], [0, -158], [0, 155], [-208, 2], [210, 0], [-78, -166]
    ];
    const waterTargets = [
      [-120, -80, 18], [122, -68, -34], [-110, 92, -24], [116, 96, 38], [0, -132, 0], [0, 130, 180], [-172, 0, 90], [172, 0, -90]
    ];

    function setStatus(text) {
      if (status) status.textContent = text;
    }

    function reset() {
      if (gsapAvailable()) {
        window.gsap.to(ions, { x: 0, y: 0, rotation: 0, duration: 0.55, ease: "power2.out" });
        window.gsap.to(waters, { x: 0, y: 0, rotation: 0, duration: 0.55, ease: "power2.out" });
      } else {
        ions.concat(waters).forEach((el) => (el.style.transform = ""));
      }
      setStatus("Ready: water molecules are approaching the NaCl crystal.");
    }

    function dissolve() {
      setStatus("Dissolving: δ− oxygen ends attract Na⁺, while δ+ hydrogen ends attract Cl−. Hydrated ions move into solution.");
      if (gsapAvailable()) {
        window.gsap.timeline({ defaults: { ease: "power2.inOut" } })
          .to(waters, {
            x: (i) => waterTargets[i]?.[0] || 0,
            y: (i) => waterTargets[i]?.[1] || 0,
            rotation: (i) => waterTargets[i]?.[2] || 0,
            duration: 1.05,
            stagger: 0.04
          })
          .to(ions, {
            x: (i) => targets[i]?.[0] || 0,
            y: (i) => targets[i]?.[1] || 0,
            rotation: (i) => (i % 2 === 0 ? -10 : 10),
            duration: 1.15,
            stagger: 0.05
          }, "-=0.55");
      } else {
        ions.forEach((ion, i) => {
          const [x, y] = targets[i] || [0, 0];
          ion.style.transform = `translate(${x}px, ${y}px)`;
        });
        waters.forEach((water, i) => {
          const [x, y, r] = waterTargets[i] || [0, 0, 0];
          water.style.transform = `translate(${x}px, ${y}px) rotate(${r}deg)`;
        });
      }
    }

    dissolveBtn?.addEventListener("click", dissolve);
    resetBtn?.addEventListener("click", reset);
  }

  function initHardness() {
    const modeButtons = document.querySelectorAll("[data-water-mode]");
    const waterFill = document.getElementById("waterFill");
    const soapEffect = document.getElementById("soapEffect");
    const waterLabel = document.getElementById("waterModeLabel");
    const soapText = document.getElementById("soapText");
    let mode = state.lab.hardnessMode || "hard";

    function renderMode() {
      modeButtons.forEach((btn) => {
        const active = btn.dataset.waterMode === mode;
        btn.classList.toggle("bg-sky-600", active);
        btn.classList.toggle("text-white", active);
      });
      waterFill?.classList.toggle("hard", mode === "hard");
      waterFill?.classList.toggle("soft", mode === "soft");
      if (waterLabel) waterLabel.textContent = mode === "hard" ? "Hard water: Ca²⁺ / Mg²⁺ present" : "Soft water: soap lathers easily";
      if (soapText) soapText.textContent = "Click “Add soap” to test lather formation.";
      if (soapEffect) soapEffect.innerHTML = "";
    }

    function addSoap() {
      if (!soapEffect) return;
      soapEffect.innerHTML = "";
      if (mode === "soft") {
        if (soapText) soapText.textContent = "Soft water forms rich lather because soap is not wasted by Ca²⁺ and Mg²⁺ ions.";
        for (let i = 0; i < 26; i += 1) {
          const bubble = document.createElement("span");
          bubble.className = "bubble";
          const size = 12 + Math.random() * 34;
          bubble.style.width = `${size}px`;
          bubble.style.height = `${size}px`;
          bubble.style.left = `${8 + Math.random() * 82}%`;
          bubble.style.top = `${18 + Math.random() * 52}%`;
          bubble.style.animationDelay = `${Math.random() * 1.5}s`;
          soapEffect.appendChild(bubble);
        }
      } else {
        if (soapText) soapText.textContent = "Hard water produces scum: Ca²⁺/Mg²⁺ ions react with soap before lather can form.";
        for (let i = 0; i < 18; i += 1) {
          const scum = document.createElement("span");
          scum.className = "scum";
          scum.style.width = `${28 + Math.random() * 72}px`;
          scum.style.height = `${8 + Math.random() * 16}px`;
          scum.style.left = `${3 + Math.random() * 80}%`;
          scum.style.top = `${43 + Math.random() * 36}%`;
          scum.style.animationDelay = `${Math.random() * 1.5}s`;
          soapEffect.appendChild(scum);
        }
      }
    }

    modeButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        mode = btn.dataset.waterMode;
        state.lab.hardnessMode = mode;
        saveState();
        renderMode();
      });
    });
    document.getElementById("addSoap")?.addEventListener("click", addSoap);
    renderMode();

    const removableIons = { calcium: true, magnesium: true, temporary: true, permanent: true };
    const status = document.getElementById("softeningStatus");
    const badges = document.querySelectorAll("[data-ion-badge]");
    const result = document.getElementById("softeningResult");

    const methodInfo = {
      boiling: {
        title: "Boiling removes temporary hardness",
        removes: ["temporary"],
        equation: "Ca(HCO₃)₂ → CaCO₃↓ + CO₂ + H₂O",
        detail: "Heat decomposes bicarbonates such as Ca(HCO3)2 into insoluble carbonates that settle as scale. Permanent hardness remains."
      },
      clark: {
        title: "Clark's Method: add slaked lime",
        removes: ["temporary"],
        equation: "Ca(HCO₃)₂ + Ca(OH)₂ → 2CaCO₃↓ + 2H₂O",
        detail: "Slaked lime, Ca(OH)₂, converts soluble bicarbonates into insoluble CaCO₃/MgCO₃ precipitates."
      },
      zeolite: {
        title: "Sodium zeolite exchanges ions",
        removes: ["calcium", "magnesium", "permanent"],
        equation: "Ca²⁺ + Na₂Ze → CaZe + 2Na⁺; Mg²⁺ + Na₂Ze → MgZe + 2Na⁺",
        detail: "Sodium zeolite (Na2Ze) swaps Na⁺ for Ca²⁺ and Mg²⁺, removing permanent hardness from water."
      },
      carbonate: {
        title: "Washing soda removes permanent hardness",
        removes: ["calcium", "magnesium", "permanent"],
        equation: "CaCl₂ + Na₂CO₃ → CaCO₃↓ + 2NaCl",
        detail: "Sodium carbonate (Na2CO3) precipitates Ca²⁺/Mg²⁺ as insoluble carbonates."
      }
    };

    function renderSoftening() {
      badges.forEach((badge) => {
        const key = badge.dataset.ionBadge;
        badge.classList.toggle("removed", removableIons[key] === false);
      });
      const stillHard = removableIons.calcium || removableIons.magnesium || removableIons.permanent;
      if (status) status.textContent = stillHard ? "Hardness ions are still present. Choose a softening method." : "Softened: Ca²⁺ and Mg²⁺ have been removed or exchanged.";
    }

    document.querySelectorAll("[data-method]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const method = btn.dataset.method;
        const info = methodInfo[method];
        if (!info) return;
        info.removes.forEach((key) => (removableIons[key] = false));
        if (method === "boiling" || method === "clark") removableIons.temporary = false;
        if (method === "zeolite" || method === "carbonate") {
          removableIons.calcium = false;
          removableIons.magnesium = false;
          removableIons.permanent = false;
        }
        state.lab.methods = Array.from(new Set([...(state.lab.methods || []), method]));
        saveState();
        document.querySelectorAll("[data-method]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        if (result) {
          result.innerHTML = `<h3 class="font-black text-lg text-slate-900">${info.title}</h3><p class="mt-2 text-slate-700">${info.detail}</p><p class="mt-3 rounded-2xl bg-white/80 p-3 font-mono text-sm text-sky-900 border border-sky-100">${info.equation}</p>`;
        }
        renderSoftening();
      });
    });

    document.getElementById("resetSoftening")?.addEventListener("click", () => {
      Object.keys(removableIons).forEach((key) => (removableIons[key] = true));
      if (result) result.innerHTML = "<p class='text-slate-600'>Reset complete. The sample again contains Ca²⁺, Mg²⁺, temporary hardness and permanent hardness.</p>";
      renderSoftening();
    });
    renderSoftening();
  }

  function initPollution() {
    initTabs("[data-waste]", "[data-waste-panel]", "waste");
    document.querySelectorAll(".flip-card").forEach((card) => {
      card.addEventListener("click", () => card.classList.toggle("is-flipped"));
      card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          card.classList.toggle("is-flipped");
        }
      });
    });
  }

  const questions = [
    {
      q: "Permanent hardness of water is mainly caused by dissolved:",
      options: ["Calcium and magnesium chlorides/sulphates", "Sodium chloride only", "Oxygen and nitrogen gases", "Suspended sand particles"],
      answer: 0,
      explain: "Permanent hardness is due to soluble chlorides and sulphates of Ca²⁺ and Mg²⁺."
    },
    {
      q: "Temporary hardness is associated with bicarbonates such as:",
      options: ["Ca(HCO3)2", "Na2CO3", "Na2Ze", "Pb(NO3)2 only"],
      answer: 0,
      explain: "Temporary hardness is caused by bicarbonates of calcium and magnesium, for example Ca(HCO3)2."
    },
    {
      q: "Which reagent is used in Clark's Method?",
      options: ["Slaked lime, Ca(OH)₂", "Sodium chloride, NaCl", "Hydrochloric acid, HCl", "Carbon dioxide, CO₂"],
      answer: 0,
      explain: "Clark's Method uses slaked lime, Ca(OH)₂, to precipitate carbonates."
    },
    {
      q: "Which formula represents sodium zeolite used in water softening?",
      options: ["Na₂Ze", "Ca(HCO₃)₂", "Na₂CO₃", "H₂O₂"],
      answer: 0,
      explain: "Sodium zeolite is represented as Na2Ze; it exchanges Na⁺ for Ca²⁺/Mg²⁺."
    },
    {
      q: "At what temperature does water have maximum density?",
      options: ["0°C", "4°C", "25°C", "100°C"],
      answer: 1,
      explain: "Water has maximum density at 4°C (4∘C)."
    },
    {
      q: "Which waterborne disease is commonly linked with Vibrio cholerae contaminated water?",
      options: ["Cholera", "Typhoid", "Jaundice", "Hepatitis"],
      answer: 0,
      explain: "Cholera spreads through water contaminated by the bacterium Vibrio cholerae."
    },
    {
      q: "Household detergents rich in phosphates can cause:",
      options: ["Eutrophication", "Permanent hardness", "Desalination", "Crystallization of NaCl"],
      answer: 0,
      explain: "Phosphates stimulate algal growth, causing eutrophication and oxygen depletion."
    },
    {
      q: "Which heavy metals are emphasized as industrial water pollutants?",
      options: ["Pb, Hg and Cd", "Na, K and Li", "H, O and N", "Ca, Mg and Na only"],
      answer: 0,
      explain: "Industrial effluents may contain toxic Pb, Hg and Cd."
    }
  ];

  const studyItems = [
    { id: "industrial-source", group: "Describe industrial water pollutants", text: "Mention sources such as chemical, textile, tanneries, electroplating, mining and metal-processing effluents." },
    { id: "industrial-metals", group: "Describe industrial water pollutants", text: "List toxic heavy metals: Pb, Hg and Cd, and connect them with poisoning and organ damage." },
    { id: "industrial-control", group: "Describe industrial water pollutants", text: "Add control points: treat effluents before discharge, neutralize acids/bases, and monitor toxic ions." },
    { id: "permanent-cause", group: "Removal of permanent hardness", text: "Define permanent hardness as hardness due to Ca²⁺/Mg²⁺ chlorides and sulphates." },
    { id: "carbonate-method", group: "Removal of permanent hardness", text: "Explain sodium carbonate method using Na₂CO₃ (plain: Na2CO3) to precipitate CaCO₃/MgCO₃." },
    { id: "zeolite-method", group: "Removal of permanent hardness", text: "Explain sodium zeolite method using Na₂Ze (plain: Na2Ze): Ca²⁺ + Na₂Ze → CaZe + 2Na⁺." },
    { id: "temporary-methods", group: "Temporary hardness", text: "Compare boiling and Clark's Method; include slaked lime, Ca(OH)₂." },
    { id: "health", group: "Waterborne diseases", text: "Prepare causes and symptoms for Cholera, Typhoid, Hepatitis and Jaundice." }
  ];

  function initAssessment() {
    const quizMount = document.getElementById("quizMount");
    const feedback = document.getElementById("quizFeedback");
    const submit = document.getElementById("submitQuiz");
    const retry = document.getElementById("retryQuiz");
    const selected = { ...(state.quiz.answers || {}) };

    function renderQuiz(showAnswers = false) {
      if (!quizMount) return;
      quizMount.innerHTML = questions.map((item, index) => {
        const selectedIndex = selected[index];
        const options = item.options.map((option, optIndex) => {
          let extra = "";
          if (showAnswers) {
            if (optIndex === item.answer) extra = " correct";
            else if (selectedIndex === optIndex) extra = " incorrect";
          } else if (selectedIndex === optIndex) extra = " selected";
          return `<button type="button" class="quiz-option text-left${extra}" data-question="${index}" data-option="${optIndex}"><span class="font-bold mr-2">${String.fromCharCode(65 + optIndex)}.</span>${option}</button>`;
        }).join("");
        return `<article class="glass-card rounded-3xl p-5 animate-in"><h3 class="font-black text-slate-900">Q${index + 1}. ${item.q}</h3><div class="mt-4 grid gap-3 sm:grid-cols-2">${options}</div>${showAnswers ? `<p class="mt-4 text-sm text-slate-700"><strong>Why:</strong> ${item.explain}</p>` : ""}</article>`;
      }).join("");
      quizMount.querySelectorAll("[data-question]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (showAnswers) return;
          selected[btn.dataset.question] = Number(btn.dataset.option);
          state.quiz.answers = selected;
          saveState();
          renderQuiz(false);
        });
      });
    }

    function submitQuiz() {
      const unanswered = questions.filter((_, index) => selected[index] === undefined).length;
      if (unanswered > 0 && feedback) {
        feedback.textContent = `Answer all questions first. Remaining: ${unanswered}.`;
        feedback.className = "rounded-2xl bg-amber-50 p-4 text-amber-800 border border-amber-200";
        return;
      }
      const score = questions.reduce((sum, item, index) => sum + (selected[index] === item.answer ? 1 : 0), 0);
      state.quiz = { score, total: questions.length, answers: selected, completedAt: new Date().toISOString() };
      saveState();
      if (feedback) {
        const mastery = score >= 7 ? "Excellent mastery." : score >= 5 ? "Good attempt — revise the explanations below." : "Revise the chapter sections, then retry.";
        feedback.innerHTML = `<strong>Score:</strong> ${score}/${questions.length}. ${mastery}`;
        feedback.className = "rounded-2xl bg-sky-50 p-4 text-sky-900 border border-sky-200";
      }
      renderQuiz(true);
      updateGlobalUI();
    }

    submit?.addEventListener("click", submitQuiz);
    retry?.addEventListener("click", () => {
      Object.keys(selected).forEach((key) => delete selected[key]);
      state.quiz = { score: null, total: questions.length, answers: {}, completedAt: null };
      saveState();
      if (feedback) {
        feedback.textContent = "Quiz reset. Select one answer for each MCQ.";
        feedback.className = "rounded-2xl bg-white p-4 text-slate-700 border border-slate-200";
      }
      renderQuiz(false);
      updateGlobalUI();
    });

    const checklistMount = document.getElementById("studyChecklist");
    function renderChecklist() {
      if (!checklistMount) return;
      const grouped = studyItems.reduce((acc, item) => {
        acc[item.group] = acc[item.group] || [];
        acc[item.group].push(item);
        return acc;
      }, {});
      checklistMount.innerHTML = Object.entries(grouped).map(([group, items]) => `
        <section class="rounded-3xl border border-sky-100 bg-white/80 p-5">
          <h3 class="font-black text-slate-900">${group}</h3>
          <div class="mt-4 grid gap-3">
            ${items.map((item) => {
              const done = !!state.checklist[item.id];
              return `<label class="check-row flex gap-3 rounded-2xl border border-slate-200 bg-white p-3 text-sm text-slate-700 ${done ? "completed" : ""}">
                <input type="checkbox" class="mt-1 h-4 w-4 accent-sky-600" data-check="${item.id}" ${done ? "checked" : ""}>
                <span>${item.text}</span>
              </label>`;
            }).join("")}
          </div>
        </section>`).join("");
      checklistMount.querySelectorAll("[data-check]").forEach((box) => {
        box.addEventListener("change", () => {
          state.checklist[box.dataset.check] = box.checked;
          saveState();
          box.closest(".check-row")?.classList.toggle("completed", box.checked);
          updateChecklistMeter();
        });
      });
      updateChecklistMeter();
    }

    function updateChecklistMeter() {
      const done = studyItems.filter((item) => state.checklist[item.id]).length;
      document.querySelectorAll("[data-checklist-meter]").forEach((el) => {
        el.textContent = `${done}/${studyItems.length} checklist items completed`;
      });
    }

    document.getElementById("resetAllProgress")?.addEventListener("click", () => {
      localStorage.removeItem(stateKey);
      window.location.reload();
    });

    state.quiz.total = questions.length;
    renderQuiz(state.quiz.score !== null);
    renderChecklist();
  }

  function initHamburger() {
    const btn = document.getElementById("hamburgerBtn");
    const wrapper = document.getElementById("navWrapper");
    if (!btn || !wrapper) return;
    btn.addEventListener("click", () => {
      const open = wrapper.classList.toggle("open");
      btn.classList.toggle("active", open);
      btn.setAttribute("aria-expanded", open);
    });
    wrapper.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        wrapper.classList.remove("open");
        btn.classList.remove("active");
        btn.setAttribute("aria-expanded", "false");
      });
    });
    document.addEventListener("click", (e) => {
      if (wrapper.classList.contains("open") && !wrapper.contains(e.target) && !btn.contains(e.target)) {
        wrapper.classList.remove("open");
        btn.classList.remove("active");
        btn.setAttribute("aria-expanded", "false");
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initHamburger();
    const page = currentPage();
    markVisited(page);
    updateGlobalUI();
    animateOnLoad();
    if (page === "home") initHome();
    if (page === "properties") initProperties();
    if (page === "solvent") initSolvent();
    if (page === "hardness") initHardness();
    if (page === "pollution") initPollution();
    if (page === "assessment") initAssessment();
  });
})();
