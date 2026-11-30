/**
 * RuangRumus - Pengendali Tampilan & Interaktivitas UI/UX
 * Menghubungkan State, FormulaEngine, Komponen Grid, Bedah Rumus, Cek Sinkron, dan Aksesibilitas
 */

const RuangRumusUI = (() => {
  // Web Audio Context Synthesizer (Zero asset dependency)
  let audioCtx = null;
  function getAudioContext() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioCtx;
  }

  function playTone(freq, type = 'sine', duration = 0.15, gainVal = 0.1) {
    if (!RuangRumusState.getSettings().soundEnabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(gainVal, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      // Audio fallback fail safe
    }
  }

  function playSuccessSound() {
    playTone(523.25, 'sine', 0.1, 0.08); // C5
    setTimeout(() => playTone(659.25, 'sine', 0.15, 0.09), 90); // E5
    setTimeout(() => playTone(783.99, 'sine', 0.25, 0.1), 180); // G5
  }

  function playErrorPromptSound() {
    playTone(329.63, 'triangle', 0.15, 0.08); // E4
    setTimeout(() => playTone(293.66, 'triangle', 0.2, 0.08), 120); // D4
  }

  function playBadgeFanfare() {
    playTone(523.25, 'sine', 0.12, 0.1);
    setTimeout(() => playTone(659.25, 'sine', 0.12, 0.1), 100);
    setTimeout(() => playTone(783.99, 'sine', 0.12, 0.1), 200);
    setTimeout(() => playTone(1046.50, 'sine', 0.35, 0.12), 300); // C6
  }

  // Active State Local to UI
  let activeView = 'view-beranda';
  let activeModuleId = null;
  let activeSegment = 'spark'; // spark, observe, imitate, modify, exitTicket, resultCard
  let currentQuestionIndex = 0;
  let currentAttempts = 0;
  let currentHintLevel = 0;
  let currentErrorsInSession = {};
  let consecutiveFirstTryCorrect = 0;
  let exitTicketAnswers = {};
  let exitTicketConfidence = 4;

  // Selected cell on active spreadsheet grid
  let selectedCellId = null;

  // ==========================================
  // NAVIGATION ROUTING
  // ==========================================

  function switchView(viewId, payload = {}) {
    // Sembunyikan semua view
    document.querySelectorAll('.app-view').forEach(el => el.classList.add('hidden'));

    const targetEl = document.getElementById(viewId);
    if (!targetEl) return;
    targetEl.classList.remove('hidden');
    activeView = viewId;

    // Scroll ke atas
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Render konten sesuai view
    if (viewId === 'view-peta-misi') {
      renderMissionMap();
    } else if (viewId === 'view-beranda') {
      renderHome();
    } else if (viewId === 'view-progres') {
      renderProgressPage();
    } else if (viewId === 'view-rekap-guru') {
      renderTeacherDashboard();
    } else if (viewId === 'view-cek-awal') {
      renderDiagnosticTest();
    } else if (viewId === 'view-modul' && payload.moduleId) {
      loadModule(payload.moduleId);
    }

    updateNavHeader();
  }

  function updateNavHeader() {
    const user = RuangRumusState.getCurrentUser();
    const userStatusEl = document.getElementById('nav-user-status');
    const classBadgeEl = document.getElementById('nav-class-badge');
    const teacherLinkEl = document.getElementById('nav-link-teacher');

    if (userStatusEl) {
      if (user) {
        userStatusEl.innerHTML = `
          <div class="flex items-center gap-2 cursor-pointer" onclick="RuangRumusUI.openProfileModal()">
            <span class="w-8 h-8 rounded-full bg-purple-900/80 text-amber-300 font-bold flex items-center justify-center text-sm border border-purple-600/50">
              ${(user.nickname || user.username || 'S')[0].toUpperCase()}
            </span>
            <div class="hidden sm:block text-left text-xs">
              <p class="font-semibold text-white leading-tight">${user.nickname || user.username}</p>
              <p class="text-purple-300/80">${user.role === 'guru' ? 'Guru Pendamping' : `Absen ${user.absen || '01'}`}</p>
            </div>
          </div>
        `;
      } else {
        userStatusEl.innerHTML = `
          <button onclick="RuangRumusUI.openAuthModal()" class="btn-pill-yellow text-xs px-4 py-1.5 font-bold shadow-xs">
            Masuk / Daftar
          </button>
        `;
      }
    }

    if (classBadgeEl) {
      const activeClass = RuangRumusState.getCurrentClassCode();
      classBadgeEl.innerHTML = `
        <button onclick="RuangRumusUI.openClassModal()" class="px-3 py-1.5 text-xs font-medium rounded-full bg-purple-900/60 text-purple-200 border border-purple-700/60 hover:border-amber-400 hover:text-white flex items-center gap-1.5 transition">
          <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>Kelas ${activeClass}</span>
          <svg class="w-3 h-3 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
        </button>
      `;
    }

    if (teacherLinkEl) {
      if (user && user.role === 'guru') {
        teacherLinkEl.classList.remove('hidden');
      } else {
        teacherLinkEl.classList.add('hidden');
      }
    }

    // Update offline indicator
    const offlineIndicator = document.getElementById('nav-offline-pill');
    if (offlineIndicator) {
      if (navigator.onLine) {
        offlineIndicator.className = 'px-2 py-0.5 text-xs rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1';
        offlineIndicator.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Daring';
      } else {
        offlineIndicator.className = 'px-2 py-0.5 text-xs rounded-full bg-amber-50 text-amber-700 border border-amber-300 flex items-center gap-1 font-semibold';
        offlineIndicator.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping"></span> Luring (PWA)';
      }
    }
  }

  // ==========================================
  // VIEW RENDERERS
  // ==========================================

  function renderHome() {
    const user = RuangRumusState.getCurrentUser();
    const guestCard = document.getElementById('home-guest-card');
    const resumeCard = document.getElementById('home-resume-card');

    if (user) {
      if (guestCard) guestCard.classList.add('hidden');
      if (resumeCard) {
        resumeCard.classList.remove('hidden');
        document.getElementById('home-user-name').textContent = user.nickname || user.fullName;
        document.getElementById('home-user-class').textContent = user.classCode;
      }
    } else {
      if (guestCard) guestCard.classList.remove('hidden');
      if (resumeCard) resumeCard.classList.add('hidden');
    }
  }

  function renderMissionMap() {
    const container = document.getElementById('mission-map-cards');
    if (!container) return;

    const userXP = RuangRumusState.getXP();
    const userLevel = RuangRumusState.getLevel();
    const xpBar = document.getElementById('map-xp-bar');
    const xpText = document.getElementById('map-xp-text');
    const levelBadge = document.getElementById('map-level-badge');

    if (xpBar) xpBar.style.width = `${Math.min(100, (userXP % 100))}%`;
    if (xpText) xpText.textContent = `${userXP} XP (Level ${userLevel})`;
    if (levelBadge) levelBadge.textContent = `Lv. ${userLevel}`;

    const submissions = RuangRumusState.getSubmissions();
    const earnedBadges = RuangRumusState.getEarnedBadges();

    container.innerHTML = RuangRumusData.modules.map(mod => {
      const isCompleted = submissions.some(s => s.module === 'M' + mod.num && s.score >= 70);
      const isBonus = mod.isBonus;
      // Bonus mission opens after Modul 1 & 2 are completed
      const mod1Done = submissions.some(s => s.module === 'M1');
      const mod2Done = submissions.some(s => s.module === 'M2');
      const isLocked = isBonus && !(mod1Done && mod2Done);

      let statusBadge = `<span class="px-3 py-1 text-xs font-bold rounded-full bg-purple-900/60 text-purple-200 border border-purple-700/50">Belum Mulai</span>`;
      if (isLocked) {
        statusBadge = `<span class="px-3 py-1 text-xs font-semibold rounded-full bg-purple-950/80 text-purple-400 border border-purple-800/60">🔒 Terkunci (Selesaikan Modul 1 & 2)</span>`;
      } else if (isCompleted) {
        statusBadge = `<span class="px-3 py-1 text-xs font-bold rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">✓ Tuntas</span>`;
      }

      return `
        <div class="group glass-card-purple rounded-3xl border ${isBonus ? 'border-amber-400/80 bg-gradient-to-br from-[#190e38] via-[#221045] to-[#2a1352]' : 'border-purple-800/60 bg-[#150c2a]/90'} p-6 sm:p-7 shadow-2xl hover:border-amber-400 hover:scale-[1.02] transition-all duration-300 text-white">
          <div class="flex items-start justify-between gap-4 mb-3">
            <div>
              <span class="text-xs font-bold tracking-wider uppercase ${isBonus ? 'text-amber-300' : 'text-amber-400'} flex items-center gap-1.5">
                <span>${isBonus ? '🌟' : '📘'}</span>
                <span>${isBonus ? 'Proyek Cipta Adiwiyata' : `Modul ${mod.num}`}</span>
              </span>
              <h3 class="text-xl sm:text-2xl font-extrabold text-white mt-1 group-hover:text-amber-300 transition-colors">${mod.title}</h3>
              <p class="text-xs font-medium text-purple-200/80 mt-1">${mod.target}</p>
            </div>
            ${statusBadge}
          </div>

          <p class="text-xs text-purple-200/90 mb-4 line-clamp-2 leading-relaxed">${mod.spark.story}</p>

          <!-- Hover Revealed Competency Badges -->
          <div class="flex flex-wrap gap-1.5 mb-4 opacity-90 group-hover:opacity-100 transition-opacity">
            <span class="px-2.5 py-1 text-[10px] font-bold rounded-lg bg-purple-950/80 text-purple-200 border border-purple-800/60">
              ⚡ Alur: Amati-Tiru-Ubah
            </span>
            <span class="px-2.5 py-1 text-[10px] font-bold rounded-lg bg-amber-950/80 text-amber-300 border border-amber-600/50">
              🎫 Tiket Keluar
            </span>
            <span class="px-2.5 py-1 text-[10px] font-bold rounded-lg bg-orange-950/80 text-orange-300 border border-orange-600/50">
              ✓ Umpan Balik E1-E6
            </span>
          </div>

          <div class="flex items-center justify-between pt-4 border-t border-purple-900/50">
            <span class="text-xs text-purple-300/80 flex items-center gap-1 font-medium">
              ⏱️ ${mod.duration}
            </span>
            <button
              ${isLocked ? 'disabled' : ''}
              onclick="RuangRumusUI.startModule('${mod.id}')"
              class="px-5 py-2.5 text-xs font-extrabold rounded-full ${isLocked ? 'bg-purple-950 text-purple-500 cursor-not-allowed border border-purple-900' : 'btn-pill-yellow'} transition-all duration-200 shadow-lg flex items-center gap-1.5 transform hover:scale-105 active:scale-95">
              <span>${isCompleted ? 'Ulangi Modul' : 'Mulai Belajar'}</span>
              <span>→</span>
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  // ==========================================
  // MODULE FLOW: AMATI -> TIRU -> UBAH -> TIKET KELUAR
  // ==========================================

  function startModule(moduleId) {
    activeModuleId = moduleId;
    activeSegment = 'spark';
    currentQuestionIndex = 0;
    currentAttempts = 0;
    currentHintLevel = 0;
    currentErrorsInSession = {};
    exitTicketAnswers = {};
    switchView('view-modul', { moduleId });
  }

  function loadModule(moduleId) {
    const mod = RuangRumusData.modules.find(m => m.id === moduleId);
    if (!mod) return;

    document.getElementById('module-title-header').textContent = `Modul ${mod.num}: ${mod.title}`;
    document.getElementById('module-target-sub').textContent = mod.target;

    renderModuleSegment();
  }

  function setModuleSegment(segment) {
    activeSegment = segment;
    renderModuleSegment();
  }

  function renderModuleSegment() {
    const mod = RuangRumusData.modules.find(m => m.id === activeModuleId);
    if (!mod) return;

    // Update segment tabs
    const segments = ['spark', 'observe', 'imitate', 'modify', 'exitTicket', 'resultCard'];
    segments.forEach(seg => {
      const tabEl = document.getElementById(`seg-tab-${seg}`);
      if (tabEl) {
        if (seg === activeSegment) {
          tabEl.className = 'px-3.5 py-1.5 text-xs font-bold rounded-xl bg-amber-400 text-slate-950 shadow-md';
        } else {
          tabEl.className = 'px-3.5 py-1.5 text-xs font-semibold rounded-xl text-purple-300 hover:text-white hover:bg-purple-900/50 transition-all';
        }
      }
    });

    const contentContainer = document.getElementById('module-content-area');
    if (!contentContainer) return;

    switch (activeSegment) {
      case 'spark':
        renderSparkSegment(mod, contentContainer);
        break;
      case 'observe':
        renderObserveSegment(mod, contentContainer);
        break;
      case 'imitate':
        renderImitateSegment(mod, contentContainer);
        break;
      case 'modify':
        renderModifySegment(mod, contentContainer);
        break;
      case 'exitTicket':
        renderExitTicketSegment(mod, contentContainer);
        break;
      case 'resultCard':
        renderResultCardSegment(mod, contentContainer);
        break;
    }
  }

  // 1. PEMANTIK (2 Menit)
  function renderSparkSegment(mod, container) {
    container.innerHTML = `
      <div class="glass-card-purple rounded-3xl border border-purple-800/60 p-6 md:p-8 shadow-2xl text-white">
        <div class="flex items-center gap-3.5 mb-4">
          <span class="w-12 h-12 rounded-2xl bg-orange-500/20 text-orange-400 border border-orange-500/40 flex items-center justify-center text-2xl shadow-sm">💡</span>
          <div>
            <span class="text-xs font-bold uppercase tracking-wider text-amber-400">Langkah 1 • Pemantik Masalah Nyata (2 Menit)</span>
            <h2 class="text-xl md:text-2xl font-black text-white">${mod.spark.title}</h2>
          </div>
        </div>

        <div class="bg-gradient-to-r from-amber-950/70 via-purple-950/70 to-orange-950/70 rounded-2xl border border-amber-500/40 p-5 sm:p-6 mb-6 text-purple-100 text-sm md:text-base leading-relaxed shadow-inner">
          <p class="mb-3">${mod.spark.story}</p>
          <div class="flex items-center gap-2 font-semibold text-amber-300 text-xs md:text-sm">
            <span>🌱</span>
            <em>"${mod.spark.quote}"</em>
          </div>
        </div>

        <div class="flex items-center justify-between pt-4 border-t border-purple-900/50">
          <button onclick="RuangRumusUI.switchView('view-peta-misi')" class="px-4 py-2 text-xs font-bold text-purple-300 hover:text-white rounded-xl transition">
            ← Kembali ke Peta Misi
          </button>
          <button onclick="RuangRumusUI.setModuleSegment('observe')" class="btn-pill-yellow px-6 py-3 text-xs sm:text-sm font-extrabold shadow-lg flex items-center gap-2">
            <span>Lanjut ke Amati (Contoh Terselesaikan)</span>
            <span>→</span>
          </button>
        </div>
      </div>
    `;
  }

  // 2. AMATI (4 Menit - Bedah Rumus)
  function renderObserveSegment(mod, container) {
    const obs = mod.observe;
    container.innerHTML = `
      <div class="glass-card-purple rounded-3xl border border-purple-800/60 p-6 md:p-8 shadow-2xl text-white">
        <div class="flex items-center gap-3.5 mb-4">
          <span class="w-12 h-12 rounded-2xl bg-purple-600/30 text-amber-300 border border-purple-500/50 flex items-center justify-center text-2xl shadow-sm">🔍</span>
          <div>
            <span class="text-xs font-bold uppercase tracking-wider text-amber-400">Langkah 2 • Amati (4 Menit)</span>
            <h2 class="text-xl md:text-2xl font-black text-white">${obs.title}</h2>
          </div>
        </div>

        <p class="text-sm text-purple-200/90 mb-5 leading-relaxed">${obs.summary}</p>

        ${obs.formulaExamined ? `
          <div class="bg-[#0e071c] rounded-2xl p-5 mb-6 border border-purple-800/60 shadow-inner">
            <span class="text-xs text-amber-400 block mb-2 uppercase tracking-wider font-mono font-bold">Bedah Rumus Interaktif:</span>
            <div class="text-xl md:text-2xl font-mono tracking-wide p-3.5 bg-[#160d2e] rounded-xl border border-purple-700/60 mb-3 overflow-x-auto flex items-center gap-1 text-white">
              ${renderColoredFormulaTokens(obs.formulaExamined)}
            </div>
            <p class="text-xs text-purple-300/80">Arahkan kursor atau ketuk komponen rumus di bawah untuk memahami fungsinya:</p>
          </div>
        ` : ''}

        <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5 mb-6">
          ${obs.anatomy.map(a => `
            <div class="p-4 rounded-2xl border border-purple-800/60 bg-purple-950/60 hover:border-amber-400 hover:scale-[1.02] transition-all flex items-start gap-3 shadow-md">
              <span class="px-2.5 py-1 text-xs font-mono font-black rounded-lg bg-amber-400 text-slate-950 shrink-0">${a.token}</span>
              <p class="text-xs text-purple-200/90 leading-relaxed">${a.desc}</p>
            </div>
          `).join('')}
        </div>

        <div class="flex items-center justify-between pt-4 border-t border-purple-900/50">
          <button onclick="RuangRumusUI.setModuleSegment('spark')" class="px-4 py-2 text-xs font-bold text-purple-300 hover:text-white rounded-xl transition">
            ← Kembali ke Pemantik
          </button>
          <button onclick="RuangRumusUI.setModuleSegment('imitate')" class="btn-pill-yellow px-6 py-3 text-xs sm:text-sm font-extrabold shadow-lg flex items-center gap-2">
            <span>Coba Sendiri di Lab Rumus (Tiru)</span>
            <span>→</span>
          </button>
        </div>
      </div>
    `;
  }

  function renderColoredFormulaTokens(formulaStr) {
    const tokens = FormulaEngine.tokenize(formulaStr);
    return tokens.map(t => {
      let colorStyle = 'text-white';
      if (t.type === 'EQUALS') colorStyle = 'text-indigo-400 font-bold';
      else if (t.type === 'FUNCTION') colorStyle = 'text-purple-400 font-bold';
      else if (t.type === 'RANGE') colorStyle = 'text-orange-400 font-bold underline';
      else if (t.type === 'CELL') colorStyle = 'text-amber-400 font-bold';
      else if (t.type === 'STRING') colorStyle = 'text-emerald-400';
      else if (t.type === 'OPERATOR') colorStyle = 'text-cyan-400 font-bold';
      else if (t.type === 'SEPARATOR') colorStyle = 'text-slate-400 font-bold';

      return `<span class="${colorStyle} px-0.5" title="${t.type}: ${t.value}">${t.raw || t.value}</span>`;
    }).join('');
  }

  // 3. TIRU (Lab Rumus - Simulator Latihan Terbimbing)
  function renderImitateSegment(mod, container) {
    const q = mod.imitate.questions[currentQuestionIndex];
    if (!q) {
      setModuleSegment('modify');
      return;
    }

    container.innerHTML = `
      <div class="glass-card-purple rounded-3xl border border-purple-800/60 p-5 md:p-7 shadow-2xl text-white">
        <div class="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-purple-800/50">
          <div>
            <span class="text-xs font-bold uppercase tracking-wider text-amber-400">
              Langkah 3 • Lab Rumus (Tiru) • Soal ${currentQuestionIndex + 1} dari ${mod.imitate.questions.length}
            </span>
            <h2 class="text-lg md:text-xl font-black text-white mt-0.5">${q.prompt}</h2>
          </div>
          <div class="flex items-center gap-2">
            <span class="px-3 py-1 text-xs rounded-full bg-purple-900/70 border border-purple-700/50 text-purple-200 font-semibold">Percobaan: ${currentAttempts}x</span>
            <button onclick="RuangRumusUI.openCheatSheetModal()" class="px-3 py-1.5 text-xs rounded-full border border-purple-700/60 bg-purple-900/40 text-purple-200 hover:text-white transition flex items-center gap-1 font-semibold">
              📖 Pengingat Rumus
            </button>
          </div>
        </div>

        <!-- Simulator Spreadsheet Grid -->
        <div class="mb-5">
          ${mod.id === 'modul-4' ? `
            <div class="mb-4 p-5 rounded-2xl border border-purple-700/60 bg-[#160d33] text-purple-200 shadow-md">
              <div class="flex items-center justify-between mb-2">
                <span class="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                  <span>🔬</span> Uji Coba: Bahaya Sort 1 Kolom vs Sort Sinkron (Cek Sinkron)
                </span>
                <span class="text-[10px] text-purple-300 font-medium">Proposal Subbab 2.2 & 4.6</span>
              </div>
              <p class="text-xs text-purple-200/90 mb-3">Lihat apa yang terjadi ketika seseorang mengurutkan hanya kolom angka vs mengurutkan seluruh tabel:</p>
              <div class="flex flex-wrap gap-2 mb-3">
                <button type="button" onclick="RuangRumusUI.testSingleColSort()" class="px-3.5 py-1.5 text-xs font-bold rounded-xl bg-red-900/60 text-red-200 border border-red-500/50 hover:bg-red-800/70 transition">
                  ⚠️ Simulasi: Sort 1 Kolom Saja (Data Tertukar!)
                </button>
                <button type="button" onclick="RuangRumusUI.testFullRangeSort()" class="px-3.5 py-1.5 text-xs font-bold rounded-xl bg-emerald-900/60 text-emerald-200 border border-emerald-500/50 hover:bg-emerald-800/70 transition">
                  ✓ Simulasi: Sort Rentang Penuh (Sinkron Aman)
                </button>
                <button type="button" onclick="RuangRumusUI.resetSortDemo()" class="px-3 py-1.5 text-xs font-medium rounded-xl border border-purple-700/60 bg-purple-900/40 text-purple-300 hover:text-white transition">
                  🔄 Reset Tabel
                </button>
              </div>
              <div id="sync-demo-explanation" class="text-xs p-3 rounded-xl bg-[#0e071c] border border-purple-800/60 text-purple-100 leading-relaxed">
                👉 Klik tombol merah untuk melihat bahaya data terlepas, atau tombol hijau untuk melihat cara yang benar.
              </div>
            </div>
          ` : ''}

          <p class="text-xs font-semibold text-purple-200/80 mb-2">Tabel Data Bank Sampah Adiwiyata (Klik sel untuk memasukkan alamatnya ke rumus):</p>
          <div id="imitate-grid-wrapper" class="sheet-container">
            ${renderSpreadsheetGridHTML(mod.imitate.tableData, q.targetCell)}
          </div>
        </div>

        <!-- Formula Bar Input -->
        <div class="mb-4">
          <label class="block text-xs font-semibold text-purple-200 mb-1.5">Bilah Rumus (Ketikkan rumusmu di sini):</label>
          <div class="formula-bar-container">
            <span class="formula-symbol">fx</span>
            <input
              type="text"
              id="formula-bar-input"
              class="formula-input"
              placeholder="${q.type === 'cell_pick' ? 'Contoh: C2' : (q.type === 'data_type' ? 'Ketik Teks atau Angka' : 'Contoh: =SUM(B2:E2)')}"
              autocomplete="off"
              spellcheck="false"
              onkeydown="if(event.key==='Enter') RuangRumusUI.checkCurrentFormula()"
              oninput="RuangRumusUI.onFormulaInputChange(this.value)"
            />
          </div>
        </div>

        <!-- Umpan Balik Per Jenis Kesalahan (E1 - E6) Card -->
        <div id="formula-feedback-card" class="hidden mb-4 p-4 rounded-2xl border text-sm transition-all shadow-lg"></div>

        <!-- Petunjuk 3 Tingkat / Worked Solution -->
        <div id="formula-hint-box" class="${currentHintLevel > 0 ? '' : 'hidden'} mb-4 p-4 rounded-2xl bg-amber-950/70 border border-amber-500/60 text-xs text-amber-200 shadow-inner">
          <span class="font-bold flex items-center gap-1.5 mb-1.5 text-amber-300">💡 Bantuan Petunjuk Bertahap:</span>
          <p id="formula-hint-text" class="leading-relaxed"></p>
        </div>

        <!-- Tombol Aksi -->
        <div class="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-purple-900/50">
          <div class="flex items-center gap-2">
            <button onclick="RuangRumusUI.triggerGradualHint()" class="px-4 py-2 text-xs font-bold rounded-full border border-amber-500/50 bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 transition">
              💡 Buka Petunjuk (${currentHintLevel}/3)
            </button>
            <button onclick="RuangRumusUI.resetCurrentQuestion()" class="px-4 py-2 text-xs font-bold rounded-full border border-purple-700/60 bg-purple-900/40 text-purple-300 hover:text-white transition">
              🔄 Ulangi
            </button>
          </div>

          <div class="flex items-center gap-2">
            <button onclick="RuangRumusUI.checkCurrentFormula()" class="btn-pill-yellow px-6 py-2.5 text-xs font-black shadow-lg">
              ✓ Periksa Jawaban
            </button>
          </div>
        </div>
      </div>
    `;

    // Auto-focus on formula input
    setTimeout(() => {
      const input = document.getElementById('formula-bar-input');
      if (input) input.focus();
    }, 100);
  }

  function renderSpreadsheetGridHTML(tableData, targetCell = null) {
    if (!tableData) return '';
    const headers = tableData.headers || [];
    const rows = tableData.rows || [];

    let html = `<table class="sheet-table"><thead><tr>`;
    headers.forEach((h, idx) => {
      html += `<th class="${idx === 0 ? 'sheet-header-row' : 'sheet-header-col'}">${h}</th>`;
    });
    html += `</tr></thead><tbody>`;

    rows.forEach((r, rIdx) => {
      html += `<tr>`;
      r.forEach((cellVal, cIdx) => {
        if (cIdx === 0) {
          html += `<td class="sheet-header-row">${cellVal}</td>`;
        } else {
          const colLetter = headers[cIdx];
          const rowNum = r[0];
          const cellId = `${colLetter}${rowNum}`;
          const isTarget = targetCell === cellId;
          const colName = colLetter === 'A' ? 'Jenis Sampah' : (colLetter === 'B' ? 'Senin / Nilai' : (colLetter === 'C' ? 'Selasa' : (colLetter === 'D' ? 'Rabu' : (colLetter === 'E' ? 'Kamis' : 'Total/Status'))));
          const desc = `Sel ${cellId} • ${colName} (Baris ${rowNum}) • Nilai: ${cellVal}`;
          html += `
            <td
              id="grid-cell-${cellId}"
              data-cell-id="${cellId}"
              data-cell-desc="${desc}"
              onclick="RuangRumusUI.onCellClick('${cellId}')"
              class="sheet-cell text-center ${isTarget ? 'is-target' : ''}">
              ${cellVal}
            </td>
          `;
        }
      });
      html += `</tr>`;
    });
    html += `</tbody></table>`;
    return html;
  }

  function onCellClick(cellId) {
    selectedCellId = cellId;
    // Highlight active cell outline
    document.querySelectorAll('.sheet-cell').forEach(el => el.classList.remove('is-selected'));
    const cellEl = document.getElementById(`grid-cell-${cellId}`);
    if (cellEl) cellEl.classList.add('is-selected');

    // Jika bilah rumus sedang aktif, klik sel dapat menyisipkan alamat sel
    const input = document.getElementById('formula-bar-input');
    if (input) {
      if (input.value.endsWith('(') || input.value.endsWith(':') || input.value.endsWith(';') || input.value.endsWith(',')) {
        input.value += cellId;
      } else if (input.value === '' || input.value === '=') {
        input.value = '=' + cellId;
      }
      onFormulaInputChange(input.value);
    }
  }

  function onFormulaInputChange(val) {
    // Realtime highlight range pada grid jika formatnya B2:E2
    document.querySelectorAll('.sheet-cell').forEach(el => el.classList.remove('is-highlighted'));
    const match = val.toUpperCase().match(/([A-Z]+[0-9]+):([A-Z]+[0-9]+)/);
    if (match) {
      const cells = FormulaEngine.expandRange(match[0]);
      cells.forEach(c => {
        const el = document.getElementById(`grid-cell-${c}`);
        if (el) el.classList.add('is-highlighted');
      });
    }
  }

  // Check Current Formula Logic
  function checkCurrentFormula() {
    const input = document.getElementById('formula-bar-input');
    if (!input) return;
    const studentInput = input.value;

    const mod = RuangRumusData.modules.find(m => m.id === activeModuleId);
    if (!mod) return;
    const q = mod.imitate.questions[currentQuestionIndex];
    if (!q) return;

    currentAttempts++;

    // Lakukan Klasifikasi Error menggunakan FormulaEngine
    const result = FormulaEngine.classifyError(studentInput, q.expectedFormula, {
      tableData: mod.imitate.tableData,
      targetCell: q.targetCell,
      currentAttempt: currentAttempts
    });

    const card = document.getElementById('formula-feedback-card');
    card.classList.remove('hidden');

    if (result.isCorrect) {
      playSuccessSound();
      card.className = 'mb-4 p-4 rounded-2xl border border-emerald-500/50 bg-emerald-950/70 text-emerald-100 shadow-xl';
      card.innerHTML = `
        <div class="flex items-start gap-3">
          <span class="text-2xl">🎉</span>
          <div>
            <h4 class="font-extrabold text-emerald-300 text-sm">${result.title}</h4>
            <p class="text-xs text-emerald-200/90 mt-1">${result.message}</p>
          </div>
        </div>
      `;

      // Cek lencana "Berani Salah" (jika benar setelah minimal 1x salah)
      if (currentAttempts > 1) {
        RuangRumusState.earnBadge('berani-salah');
        RuangRumusState.progressQuest('q-try-error', 1);
      } else {
        consecutiveFirstTryCorrect++;
        if (consecutiveFirstTryCorrect >= 3) {
          RuangRumusState.earnBadge('teliti');
        }
      }

      // Update isi sel di grid
      if (q.targetCell) {
        const cellEl = document.getElementById(`grid-cell-${q.targetCell}`);
        if (cellEl) {
          cellEl.textContent = result.evaluatedValue || q.expectedValue || '✓';
          cellEl.classList.add('font-black', 'text-amber-300', 'bg-purple-900/50');
        }
      }

      // Tombol lanjut ke soal berikutnya
      setTimeout(() => {
        if (currentQuestionIndex + 1 < mod.imitate.questions.length) {
          currentQuestionIndex++;
          currentAttempts = 0;
          currentHintLevel = 0;
          renderImitateSegment(mod, document.getElementById('module-content-area'));
        } else {
          // Selesai seluruh soal Tiru -> lanjut Ubah
          setModuleSegment('modify');
        }
      }, 1400);

    } else {
      playErrorPromptSound();
      consecutiveFirstTryCorrect = 0;

      // Catat kode error untuk rekap guru
      const errCode = result.errorCode || 'E6';
      currentErrorsInSession[errCode] = (currentErrorsInSession[errCode] || 0) + 1;

      card.className = 'mb-4 p-4 rounded-2xl border border-amber-500/50 bg-amber-950/70 text-amber-100 shadow-xl';
      card.innerHTML = `
        <div class="flex items-start gap-3">
          <span class="text-2xl">💡</span>
          <div>
            <div class="flex items-center gap-2">
              <span class="px-2.5 py-0.5 text-xs font-black rounded-lg bg-amber-400 text-slate-950">${result.errorCode || 'KOREKSI'}</span>
              <h4 class="font-extrabold text-amber-300 text-sm">${result.title}</h4>
            </div>
            <p class="text-xs text-amber-100/90 mt-1 leading-relaxed">${result.message}</p>
            ${result.detail ? `<p class="text-xs text-amber-300 mt-2 font-mono bg-[#0c071e]/70 p-2 rounded-lg border border-amber-500/30">${result.detail}</p>` : ''}
          </div>
        </div>
      `;

      // Jika sudah 3x salah, otomatis berikan solusi terpandu
      if (currentAttempts >= 3) {
        triggerGradualHint(true);
      }
    }
  }

  function triggerGradualHint(forceWorkedSolution = false) {
    const mod = RuangRumusData.modules.find(m => m.id === activeModuleId);
    if (!mod) return;
    const q = mod.imitate.questions[currentQuestionIndex];
    if (!q) return;

    if (forceWorkedSolution || currentHintLevel >= 3) {
      currentHintLevel = 3;
      showHintText(`Kunci Jawaban Solusi Terpandu: Ketik persis "${q.expectedFormula}". Coba amati bagaimana rumus ini bekerja!`);
      return;
    }

    currentHintLevel++;
    const hintProp = `hint${currentHintLevel}`;
    const hintMsg = q[hintProp] || q.hint1 || 'Perhatikan alamat sel dan nama fungsi.';
    showHintText(hintMsg);
  }

  function showHintText(msg) {
    const box = document.getElementById('formula-hint-box');
    const textEl = document.getElementById('formula-hint-text');
    if (box && textEl) {
      box.classList.remove('hidden');
      textEl.textContent = msg;
    }
  }

  function resetCurrentQuestion() {
    const input = document.getElementById('formula-bar-input');
    if (input) input.value = '';
    const card = document.getElementById('formula-feedback-card');
    if (card) card.classList.add('hidden');
    const box = document.getElementById('formula-hint-box');
    if (box) box.classList.add('hidden');
    currentHintLevel = 0;
  }

  // 4. UBAH (6 Menit - Latihan Mandiri Dinamis)
  function renderModifySegment(mod, container) {
    container.innerHTML = `
      <div class="glass-card-purple rounded-3xl border border-purple-800/60 p-6 md:p-8 shadow-2xl text-white">
        <div class="flex items-center gap-3.5 mb-4">
          <span class="w-12 h-12 rounded-2xl bg-purple-600/30 text-amber-300 border border-purple-500/50 flex items-center justify-center text-2xl shadow-sm">⚡</span>
          <div>
            <span class="text-xs font-bold uppercase tracking-wider text-amber-400">Langkah 4 • Ubah (6 Menit - Latihan Mandiri)</span>
            <h2 class="text-xl md:text-2xl font-black text-white">${mod.modify.title}</h2>
          </div>
        </div>

        <p class="text-sm text-purple-200/90 mb-5 leading-relaxed">${mod.modify.description}</p>

        <!-- Interactive Simulation Box -->
        <div class="bg-[#0e071c] rounded-2xl border border-purple-800/60 p-5 sm:p-6 mb-6 shadow-inner">
          <h3 class="text-sm font-bold text-white mb-3">Simulasi Ubah Data Reaktif Real-Time:</h3>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
            <div class="bg-[#160d2e] p-4 rounded-xl border border-purple-700/60 text-white shadow-sm">
              <span class="text-xs text-purple-300/80 block mb-1">Sel B2 (Setoran Senin)</span>
              <input type="number" id="modify-b2-val" value="12" class="w-full text-xl font-black text-amber-300 font-mono bg-[#0e071c] border border-purple-600/60 rounded-xl p-2 outline-none focus:border-amber-400" />
            </div>
            <div class="bg-[#160d2e] p-4 rounded-xl border border-purple-700/60 text-white shadow-sm">
              <span class="text-xs text-purple-300/80 block mb-1">Sel C2 (Setoran Selasa)</span>
              <input type="number" id="modify-c2-val" value="9" class="w-full text-xl font-black text-amber-300 font-mono bg-[#0e071c] border border-purple-600/60 rounded-xl p-2 outline-none focus:border-amber-400" />
            </div>
            <div class="bg-[#160d2e] p-4 rounded-xl border border-purple-700/60 text-white shadow-sm">
              <span class="text-xs text-purple-300/80 block mb-1">Sel F2 Total (=SUM(B2:E2))</span>
              <div id="modify-f2-result" class="text-2xl font-black text-emerald-400 font-mono p-1">47</div>
            </div>
          </div>

          <button onclick="RuangRumusUI.simulateModifyRecalculation()" class="btn-pill-yellow px-5 py-2.5 text-xs font-extrabold shadow-lg">
            🔄 Jalankan Kalkulasi Otomatis
          </button>
        </div>

        <div class="flex items-center justify-between pt-4 border-t border-purple-900/50">
          <button onclick="RuangRumusUI.setModuleSegment('imitate')" class="px-4 py-2 text-xs font-bold text-purple-300 hover:text-white rounded-xl transition">
            ← Kembali ke Lab Rumus
          </button>
          <button onclick="RuangRumusUI.setModuleSegment('exitTicket')" class="btn-pill-yellow px-6 py-3 text-xs sm:text-sm font-extrabold shadow-lg flex items-center gap-2">
            <span>Lanjut ke Tiket Keluar (3 Soal Evaluasi)</span>
            <span>→</span>
          </button>
        </div>
      </div>
    `;
  }

  function simulateModifyRecalculation() {
    const b2 = parseFloat(document.getElementById('modify-b2-val').value) || 0;
    const c2 = parseFloat(document.getElementById('modify-c2-val').value) || 0;
    const d2 = 15;
    const e2 = 11;
    const total = b2 + c2 + d2 + e2;

    const resEl = document.getElementById('modify-f2-result');
    if (resEl) {
      resEl.textContent = total;
      playSuccessSound();
      resEl.classList.add('scale-110', 'text-amber-300');
      setTimeout(() => resEl.classList.remove('scale-110', 'text-amber-300'), 300);
    }
  }

  // 5. TIKET KELUAR (2 Menit - 3 Soal + Skala Keyakinan 1-5)
  function renderExitTicketSegment(mod, container) {
    const questions = mod.exitTicket || [];
    container.innerHTML = `
      <div class="glass-card-purple rounded-3xl border border-purple-800/60 p-6 md:p-8 shadow-2xl text-white">
        <div class="flex items-center gap-3.5 mb-4">
          <span class="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center text-2xl shadow-sm">🎫</span>
          <div>
            <span class="text-xs font-bold uppercase tracking-wider text-amber-400">Langkah 5 • Tiket Keluar (2 Menit)</span>
            <h2 class="text-xl md:text-2xl font-black text-white">3 Pertanyaan Reflektif Penutup Sesi</h2>
          </div>
        </div>

        <p class="text-xs text-purple-200/80 mb-6">Jawab 3 pertanyaan berikut dan pilih tingkat keyakinanmu untuk mendapatkan Kartu Hasil.</p>

        <div class="space-y-6 mb-8">
          ${questions.map((q, idx) => `
            <div class="p-5 rounded-2xl border border-purple-800/60 bg-[#140b2a]/90 text-white shadow-md">
              <h3 class="text-sm font-bold text-white mb-3">${idx + 1}. ${q.question}</h3>
              <div class="space-y-2">
                ${q.options.map((opt, oIdx) => `
                  <label class="flex items-center gap-3 p-3 rounded-xl bg-[#0e071c] border border-purple-800/60 hover:border-amber-400 cursor-pointer text-xs text-purple-100 transition hover:scale-[1.01]">
                    <input type="radio" name="et-q-${q.id}" value="${oIdx}" onchange="RuangRumusUI.onExitTicketSelect('${q.id}', ${oIdx})" class="text-amber-400 focus:ring-amber-400" />
                    <span>${opt}</span>
                  </label>
                `).join('')}
              </div>
            </div>
          `).join('')}

          <!-- Skala Keyakinan 1-5 -->
          <div class="p-5 rounded-2xl border border-purple-800/60 bg-gradient-to-r from-purple-950/80 via-amber-950/30 to-purple-950/80 shadow-inner">
            <h3 class="text-sm font-bold text-amber-300 mb-1">Tingkat Keyakinan Pemahamanmu:</h3>
            <p class="text-xs text-purple-200/90 mb-3">Seberapa yakin kamu dengan materi pengolahan spreadsheet pada modul ini? (1 = Sangat Ragu, 5 = Sangat Yakin)</p>
            <div class="flex items-center justify-between gap-2 max-w-sm">
              ${[1, 2, 3, 4, 5].map(star => `
                <button
                  type="button"
                  id="star-btn-${star}"
                  onclick="RuangRumusUI.setConfidenceLevel(${star})"
                  class="flex-1 py-2 text-sm font-extrabold rounded-xl border ${star === exitTicketConfidence ? 'bg-amber-400 text-slate-950 border-amber-400 shadow-md' : 'bg-[#0e071c] text-purple-200 border-purple-800/60 hover:border-amber-400'} transition hover:scale-105">
                  ${star} ⭐
                </button>
              `).join('')}
            </div>
          </div>
        </div>

        <div class="flex items-center justify-between pt-4 border-t border-purple-900/50">
          <button onclick="RuangRumusUI.setModuleSegment('modify')" class="px-4 py-2 text-xs font-bold text-purple-300 hover:text-white rounded-xl transition">
            ← Kembali ke Ubah
          </button>
          <button onclick="RuangRumusUI.submitExitTicket()" class="btn-pill-yellow px-6 py-3 text-xs sm:text-sm font-extrabold shadow-lg flex items-center gap-2">
            <span>Terbitkan Kartu Hasil & Kirim ke Guru</span>
            <span>→</span>
          </button>
        </div>
      </div>
    `;
  }

  function onExitTicketSelect(qId, optionIdx) {
    exitTicketAnswers[qId] = optionIdx;
  }

  function setConfidenceLevel(val) {
    exitTicketConfidence = val;
    for (let i = 1; i <= 5; i++) {
      const btn = document.getElementById(`star-btn-${i}`);
      if (btn) {
        if (i === val) {
          btn.className = 'flex-1 py-2 text-sm font-extrabold rounded-xl border bg-amber-400 text-slate-950 border-amber-400 shadow-md transition hover:scale-105';
        } else {
          btn.className = 'flex-1 py-2 text-sm font-bold rounded-xl border bg-[#0e071c] text-purple-200 border-purple-800/60 hover:border-amber-400 transition';
        }
      }
    }
  }

  function submitExitTicket() {
    const mod = RuangRumusData.modules.find(m => m.id === activeModuleId);
    if (!mod) return;

    let correctCount = 0;
    (mod.exitTicket || []).forEach(q => {
      if (exitTicketAnswers[q.id] === q.correct) {
        correctCount++;
      }
    });

    // Simpan ke State (0.6x Ubah + 0.4x Tiket Keluar)
    const sub = RuangRumusState.submitResultCard({
      moduleNum: mod.num,
      moduleName: mod.title,
      modifyScore: 90, // Nilai praktik Ubah
      exitTicketScore: correctCount,
      attempts: currentAttempts || 4,
      errorCounts: currentErrorsInSession,
      confidence: exitTicketConfidence
    });

    playBadgeFanfare();
    setModuleSegment('resultCard');
  }

  // 6. KARTU HASIL (Result Card)
  function renderResultCardSegment(mod, container) {
    const user = RuangRumusState.getCurrentUser();
    const submissions = RuangRumusState.getSubmissions();
    const latestSub = submissions[0] || {
      score: 88,
      exitTicketScore: 3,
      attempts: 4,
      dominantError: 'E1',
      confidence: 4
    };

    container.innerHTML = `
      <div class="printable-card glass-card-purple rounded-3xl border-2 border-amber-400/60 p-6 md:p-8 shadow-2xl text-white">
        <div class="text-center pb-6 border-b border-purple-900/50 mb-6">
          <span class="inline-block px-3.5 py-1 text-xs font-extrabold rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 mb-2">
            ✓ Modul Berhasil Dituntaskan
          </span>
          <h2 class="text-2xl md:text-3xl font-black text-white">Kartu Hasil Belajar RuangRumus</h2>
          <p class="text-xs text-amber-300/80 mt-1">Informatika Fase D • SMP Negeri 4 Surakarta</p>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <div class="bg-[#0e071c] p-4 rounded-2xl border border-purple-800/60 text-white shadow-md hover:border-amber-400/50 hover:scale-[1.02] transition-all">
            <span class="text-xs text-purple-300/80 block font-medium">Nama / Kode</span>
            <span class="text-sm font-bold text-white mt-1 block">${user?.nickname || 'Siswa'} (${user?.absen || '07'})</span>
          </div>
          <div class="bg-[#0e071c] p-4 rounded-2xl border border-purple-800/60 text-white shadow-md hover:border-amber-400/50 hover:scale-[1.02] transition-all">
            <span class="text-xs text-purple-300/80 block font-medium">Kelas</span>
            <span class="text-sm font-bold text-white mt-1 block">${user?.classCode || '9A-ADW'}</span>
          </div>
          <div class="bg-[#0e071c] p-4 rounded-2xl border border-purple-800/60 text-white shadow-md hover:border-amber-400/50 hover:scale-[1.02] transition-all">
            <span class="text-xs text-purple-300/80 block font-medium">Skor Akhir Modul</span>
            <span class="text-2xl font-black text-amber-400 mt-1 block">${latestSub.score} / 100</span>
          </div>
          <div class="bg-[#0e071c] p-4 rounded-2xl border border-purple-800/60 text-white shadow-md hover:border-amber-400/50 hover:scale-[1.02] transition-all">
            <span class="text-xs text-purple-300/80 block font-medium">Status Kelulusan</span>
            <span class="text-sm font-extrabold mt-1 block ${latestSub.score >= 70 ? 'text-emerald-400' : 'text-amber-400'}">
              ${latestSub.score >= 70 ? '✓ TUNTAS' : 'Perlu Penguatan'}
            </span>
          </div>
        </div>

        <div class="bg-gradient-to-r from-purple-950/90 via-[#1d0e3a] to-purple-950/90 rounded-2xl border border-purple-700/60 p-5 mb-6 text-xs text-purple-100 leading-relaxed shadow-inner">
          <h4 class="font-bold text-amber-300 mb-1 text-sm">Kesimpulan Pembelajaran Otomatis:</h4>
          <p>
            Kamu berhasil menyelesaikan latihan dengan ${latestSub.attempts}x percobaan.
            Tingkat keyakinanmu berada di level ${latestSub.confidence}/5.
            ${latestSub.score >= 70
              ? 'Pemahamanmu terhadap penulisan rumus dan struktur tabel sudah sangat baik. Pertahankan ketelitianmu!'
              : 'Perhatikan kembali pengingat rumus pada materi Amati untuk memperkuat pemahaman sintaks.'}
          </p>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-purple-900/50 no-print">
          <div class="flex items-center gap-2">
            <button onclick="window.print()" class="px-4 py-2.5 text-xs font-bold rounded-xl border border-purple-700/60 bg-purple-900/40 text-purple-200 hover:text-white transition flex items-center gap-1.5">
              🖨️ Cetak / Simpan PDF
            </button>
            <button onclick="RuangRumusUI.openSecretQuestionModal()" class="px-4 py-2.5 text-xs font-bold rounded-xl border border-purple-700/60 bg-purple-900/40 text-purple-200 hover:text-white transition flex items-center gap-1.5">
              💌 Tanya Diam-diam ke Guru
            </button>
          </div>
          <button onclick="RuangRumusUI.switchView('view-peta-misi')" class="btn-pill-yellow px-6 py-2.5 text-xs font-extrabold shadow-lg">
            Kembali ke Peta Misi →
          </button>
        </div>
      </div>
    `;
      </div>
    `;
  }

  // ==========================================
  // PROGRESS PAGE & OBJECTIVE QUESTS
  // ==========================================

  function renderProgressPage() {
    const quests = RuangRumusState.getQuests();
    const badges = RuangRumusData.badges;
    const earned = RuangRumusState.getEarnedBadges();

    const questListEl = document.getElementById('quests-list-container');
    if (questListEl) {
      questListEl.innerHTML = quests.map(q => {
        return `
          <div class="glass-card-purple rounded-2xl border border-purple-800/60 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl hover:border-amber-400/60 hover:scale-[1.01] transition-all text-white">
            <div>
              <div class="flex items-center gap-2 mb-1.5">
                <span class="px-2.5 py-0.5 text-xs font-bold rounded-lg bg-purple-950/80 text-purple-200 border border-purple-700/60">${q.category}</span>
                <span class="text-xs text-amber-300 font-extrabold">+${q.xp} XP</span>
              </div>
              <h4 class="text-base font-bold text-white">${q.title}</h4>
              <p class="text-xs text-purple-200/80 mt-0.5 leading-relaxed">${q.description}</p>
            </div>
            <div class="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
              <div class="text-right text-xs">
                <span class="font-bold text-amber-300 font-mono text-sm">${q.current} / ${q.target}</span>
              </div>
              ${q.isCompleted
                ? (q.claimed
                    ? `<span class="px-3 py-1.5 text-xs font-bold rounded-xl bg-purple-950/80 text-purple-400 border border-purple-800/60">Terklaim ✓</span>`
                    : `<button onclick="RuangRumusUI.claimQuest('${q.id}')" class="btn-pill-yellow px-4 py-2 text-xs font-black shadow-lg animate-bounce">Klaim Hadiah</button>`)
                : `<span class="px-3 py-1.5 text-xs font-semibold rounded-xl bg-purple-950/70 text-purple-400 border border-purple-800/50">Sedang Berjalan</span>`
              }
            </div>
          </div>
        `;
      }).join('');
    }

    const badgeListEl = document.getElementById('badges-grid-container');
    if (badgeListEl) {
      badgeListEl.innerHTML = badges.map(b => {
        const isEarned = earned.some(e => e.id === b.id);
        return `
          <div class="badge-card ${isEarned ? '' : 'unearned opacity-60 grayscale hover:grayscale-0 hover:opacity-100'} glass-card-purple rounded-2xl border ${isEarned ? 'border-amber-400/70 shadow-amber-500/10' : 'border-purple-800/50'} p-5 text-center shadow-xl hover:border-amber-400 hover:scale-105 transition-all text-white">
            <div class="w-14 h-14 mx-auto mb-3 rounded-2xl bg-gradient-to-tr ${b.color} flex items-center justify-center text-3xl shadow-md border border-white/20">
              ${b.icon}
            </div>
            <h5 class="text-sm font-bold text-white mb-1">${b.name}</h5>
            <p class="text-xs text-purple-200/80 line-clamp-2 leading-relaxed">${b.description}</p>
            <span class="mt-2.5 inline-block text-xs font-bold ${isEarned ? 'text-amber-400' : 'text-purple-400/60'}">
              ${isEarned ? '✓ Terbuka' : '🔒 Belum Diraih'}
            </span>
          </div>
        `;
      }).join('');
    }
  }

  function claimQuest(questId) {
    const res = RuangRumusState.claimQuestReward(questId);
    if (res.success) {
      playBadgeFanfare();
      renderProgressPage();
      updateNavHeader();
    }
  }

  // ==========================================
  // TEACHER DASHBOARD (REKAP GURU)
  // ==========================================

  function renderTeacherDashboard() {
    const user = RuangRumusState.getCurrentUser();
    const classFilter = RuangRumusState.getCurrentClassCode();
    const submissions = RuangRumusState.getSubmissions(classFilter);
    const questions = RuangRumusState.getQuestions(classFilter);

    document.getElementById('teacher-active-class-title').textContent = `Dashboard Kelas ${classFilter}`;

    // KPI stats
    const totalSubs = submissions.length;
    const passedCount = submissions.filter(s => s.score >= 70).length;
    const passRate = totalSubs > 0 ? Math.round((passedCount / totalSubs) * 100) : 0;
    const avgScore = totalSubs > 0 ? Math.round(submissions.reduce((a, b) => a + b.score, 0) / totalSubs) : 0;

    document.getElementById('kpi-total-subs').textContent = totalSubs;
    document.getElementById('kpi-pass-rate').textContent = `${passRate}%`;
    document.getElementById('kpi-avg-score').textContent = avgScore;

    // Submissions table
    const tbody = document.getElementById('teacher-submissions-tbody');
    if (tbody) {
      if (submissions.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="text-center py-8 text-purple-300/70 text-xs">Belum ada pengiriman dari siswa untuk kelas ini.</td></tr>`;
      } else {
        tbody.innerHTML = submissions.map(s => `
          <tr class="border-b border-purple-900/40 hover:bg-purple-900/30 transition-colors text-xs text-purple-100">
            <td class="py-3 px-3 font-mono font-bold text-amber-400">${s.absen}</td>
            <td class="py-3 px-3 font-semibold text-white">${s.nickname}</td>
            <td class="py-3 px-3 text-purple-200">${s.moduleName || s.module}</td>
            <td class="py-3 px-3 font-extrabold ${s.score >= 70 ? 'text-emerald-400' : 'text-amber-400'}">${s.score}</td>
            <td class="py-3 px-3"><span class="px-2.5 py-0.5 rounded-lg bg-orange-500/20 text-orange-300 border border-orange-500/40 font-mono font-bold">${s.dominantError || 'E1'}</span></td>
            <td class="py-3 px-3 text-amber-300 font-bold">${s.confidence || 4} ⭐</td>
            <td class="py-3 px-3 text-purple-300/70">${new Date(s.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
          </tr>
        `).join('');
      }
    }

    // Questions list
    const qListEl = document.getElementById('teacher-questions-list');
    if (qListEl) {
      if (questions.length === 0) {
        qListEl.innerHTML = `<p class="text-xs text-purple-300/70 italic py-4 text-center">Belum ada pertanyaan siswa yang masuk.</p>`;
      } else {
        qListEl.innerHTML = questions.map(q => `
          <div class="p-4 rounded-2xl border border-purple-800/60 bg-[#120924] mb-3 text-xs shadow-md">
            <div class="flex items-center justify-between text-purple-400 mb-1.5 text-[11px]">
              <span class="font-semibold">Anonim (Siswa ${q.classCode})</span>
              <span>${new Date(q.timestamp).toLocaleDateString()}</span>
            </div>
            <p class="font-semibold text-white mb-2.5 leading-relaxed">"${q.question}"</p>
            ${q.answered
              ? `<div class="p-3 rounded-xl bg-purple-950/80 text-emerald-300 border border-emerald-500/40 leading-relaxed"><span class="font-bold text-amber-300 block mb-0.5">Jawaban Guru:</span> ${q.answer}</div>`
              : `<div class="flex gap-2">
                  <input type="text" id="ans-input-${q.id}" placeholder="Ketik jawaban penjelasan..." class="flex-1 px-3 py-1.5 text-xs bg-[#0c071e] border border-purple-700/60 rounded-xl outline-none focus:border-amber-400 text-white placeholder-purple-400/50" />
                  <button onclick="RuangRumusUI.submitTeacherAnswer('${q.id}')" class="btn-pill-yellow px-4 py-1.5 text-xs font-bold shadow-md">Kirim</button>
                </div>`
            }
          </div>
        `).join('');
      }
    }
  }

  function submitTeacherAnswer(qId) {
    const input = document.getElementById(`ans-input-${qId}`);
    if (!input || !input.value.trim()) return;
    RuangRumusState.answerQuestion(qId, input.value.trim());
    renderTeacherDashboard();
  }

  function exportSubmissionsCSV() {
    const classFilter = RuangRumusState.getCurrentClassCode();
    const subs = RuangRumusState.getSubmissions(classFilter);
    let csv = 'No Absen,Nama,Kelas,Modul,Skor,Error Dominan,Keyakinan,Waktu\n';
    subs.forEach(s => {
      csv += `"${s.absen}","${s.nickname}","${s.classCode}","${s.module}","${s.score}","${s.dominantError}","${s.confidence}","${s.timestamp}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Rekap_RuangRumus_${classFilter}_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  }

  // ==========================================
  // DIAGNOSTIC TEST (CEK AWAL 5 MENIT)
  // ==========================================

  let diagAnswers = {};
  function renderDiagnosticTest() {
    diagAnswers = {};
    const container = document.getElementById('diagnostic-container');
    if (!container) return;

    container.innerHTML = `
      <div class="glass-card-purple rounded-3xl border border-purple-800/60 p-6 md:p-8 shadow-2xl max-w-2xl mx-auto text-white">
        <div class="flex items-center gap-3.5 mb-4">
          <span class="w-12 h-12 rounded-2xl bg-purple-600/30 text-amber-300 border border-purple-500/50 flex items-center justify-center text-2xl shadow-sm">📝</span>
          <div>
            <span class="text-xs font-bold uppercase tracking-wider text-amber-400">Cek Awal (5 Menit)</span>
            <h2 class="text-xl md:text-2xl font-black text-white">Ukur Pemahaman Awal Spreadsheet-mu</h2>
          </div>
        </div>

        <p class="text-xs text-purple-200/80 mb-6 leading-relaxed">Tes diagnostik ini tidak mempengaruhi nilai raport. Cobalah jawab sejujurnya agar sistem dapat menyesuaikan petunjuk untukmu.</p>

        <div class="space-y-6 mb-8">
          ${RuangRumusData.diagnosticTest.map((item, idx) => `
            <div class="p-5 rounded-2xl border border-purple-800/60 bg-[#140b2a]/90 text-white shadow-md">
              <span class="px-2.5 py-0.5 text-xs font-bold rounded-lg bg-purple-950/80 text-amber-300 border border-purple-700/60 mb-2.5 inline-block">${item.tp}</span>
              <h4 class="text-sm font-bold text-white mb-3">${idx + 1}. ${item.question}</h4>
              <div class="space-y-2">
                ${item.options.map((opt, oIdx) => `
                  <label class="flex items-center gap-3 p-3 rounded-xl bg-[#0e071c] border border-purple-800/60 hover:border-amber-400 cursor-pointer text-xs text-purple-100 transition hover:scale-[1.01]">
                    <input type="radio" name="diag-q-${item.id}" value="${oIdx}" onchange="RuangRumusUI.onDiagSelect('${item.id}', ${oIdx})" class="text-amber-400 focus:ring-amber-400" />
                    <span>${opt}</span>
                  </label>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>

        <div class="flex items-center justify-between pt-4 border-t border-purple-900/50">
          <button onclick="RuangRumusUI.switchView('view-beranda')" class="px-4 py-2 text-xs font-bold text-purple-300 hover:text-white rounded-xl transition">
            ← Batal
          </button>
          <button onclick="RuangRumusUI.submitDiagnostic()" class="btn-pill-yellow px-6 py-2.5 text-xs font-extrabold shadow-lg">
            Kirim Hasil Cek Awal →
          </button>
        </div>
      </div>
    `;
  }

  function onDiagSelect(id, optIdx) {
    diagAnswers[id] = optIdx;
  }

  function submitDiagnostic() {
    let score = 0;
    RuangRumusData.diagnosticTest.forEach(item => {
      if (diagAnswers[item.id] === item.correct) {
        score++;
      }
    });

    RuangRumusState.progressQuest('q-diagnostic', 1);
    RuangRumusState.addXP(100);

    alert(`Hasil Cek Awalmu: ${score} dari 5 benar. Bagus sekali! Kamu sekarang siap memulai misi.`);
    switchView('view-peta-misi');
  }

  // ==========================================
  // MODALS HANDLER
  // ==========================================

  function openAuthModal() {
    const modal = document.getElementById('modal-auth');
    if (modal) modal.classList.remove('hidden');
  }

  function closeAuthModal() {
    const modal = document.getElementById('modal-auth');
    if (modal) modal.classList.add('hidden');
  }

  function openClassModal() {
    const modal = document.getElementById('modal-class');
    if (modal) {
      modal.classList.remove('hidden');
      renderClassListModal();
    }
  }

  function closeClassModal() {
    const modal = document.getElementById('modal-class');
    if (modal) modal.classList.add('hidden');
  }

  function renderClassListModal() {
    const container = document.getElementById('class-list-container');
    if (!container) return;

    const classes = RuangRumusState.getAllClasses();
    const activeCode = RuangRumusState.getCurrentClassCode();

    container.innerHTML = classes.map(c => `
      <div class="p-3.5 rounded-2xl border ${c.code === activeCode ? 'border-amber-400 bg-purple-900/40 shadow-md' : 'border-purple-800/60 bg-[#0e071c]'} flex items-center justify-between text-white transition hover:border-amber-400/80">
        <div>
          <div class="flex items-center gap-2">
            <span class="font-bold text-xs text-amber-300 font-mono">${c.code}</span>
            <h5 class="font-bold text-xs text-white">${c.name}</h5>
          </div>
          <p class="text-xs text-purple-300/80 mt-0.5">Guru: ${c.teacher} • Misi: ${c.activeMission}</p>
        </div>
        <button
          onclick="RuangRumusUI.selectClass('${c.code}')"
          class="px-3.5 py-1.5 text-xs font-extrabold rounded-xl ${c.code === activeCode ? 'bg-amber-400 text-slate-950 shadow-md' : 'border border-purple-700/60 text-purple-200 hover:text-white hover:bg-purple-900/50'}">
          ${c.code === activeCode ? 'Aktif' : 'Pilih'}
        </button>
      </div>
    `).join('');
  }

  function selectClass(code) {
    RuangRumusState.switchActiveClass(code);
    closeClassModal();
    updateNavHeader();
    if (activeView === 'view-rekap-guru') {
      renderTeacherDashboard();
    }
  }

  function joinClassByCode() {
    const input = document.getElementById('join-class-input');
    if (!input || !input.value.trim()) return;
    const res = RuangRumusState.joinClass(input.value.trim());
    if (res.success) {
      alert(`Berhasil bergabung ke kelas ${res.class.name}!`);
      input.value = '';
      renderClassListModal();
      updateNavHeader();
    } else {
      alert(res.message);
    }
  }

  function openSecretQuestionModal() {
    const modal = document.getElementById('modal-secret-question');
    if (modal) modal.classList.remove('hidden');
  }

  function closeSecretQuestionModal() {
    const modal = document.getElementById('modal-secret-question');
    if (modal) modal.classList.add('hidden');
  }

  function sendSecretQuestion() {
    const input = document.getElementById('secret-question-input');
    if (!input || !input.value.trim()) return;
    const res = RuangRumusState.sendAnonymousQuestion(input.value.trim());
    if (res.success) {
      input.value = '';
      closeSecretQuestionModal();
      alert('Pertanyaanmu telah dikirim secara anonim kepada guru. Terima kasih sudah berani bertanya!');
    }
  }

  function openCheatSheetModal() {
    const modal = document.getElementById('modal-cheat-sheet');
    if (modal) {
      modal.classList.remove('hidden');
      const listEl = document.getElementById('cheat-sheet-list');
      if (listEl) {
        listEl.innerHTML = RuangRumusData.cheatSheet.map(item => `
          <div class="p-3.5 rounded-2xl border border-purple-800/60 bg-[#0e071c] text-white">
            <h5 class="text-xs font-bold text-amber-300">${item.title}</h5>
            <div class="font-mono text-xs text-amber-300 font-bold bg-[#160d2e] p-2.5 rounded-xl border border-purple-700/60 my-1.5 flex items-center justify-between">
              <span>${item.formula}</span>
              <button onclick="navigator.clipboard.writeText('${item.example}')" class="text-purple-300 hover:text-white text-xs px-2.5 py-1 rounded-lg bg-purple-900/60 hover:bg-purple-800 transition">Salin</button>
            </div>
            <p class="text-xs text-purple-200/80 leading-relaxed">${item.meaning}</p>
          </div>
        `).join('');
      }
    }
  }

  function closeCheatSheetModal() {
    const modal = document.getElementById('modal-cheat-sheet');
    if (modal) modal.classList.add('hidden');
  }

  function openAccessibilityModal() {
    const modal = document.getElementById('modal-accessibility');
    if (modal) modal.classList.remove('hidden');
  }

  function closeAccessibilityModal() {
    const modal = document.getElementById('modal-accessibility');
    if (modal) modal.classList.add('hidden');
  }

  function setFontSize(size) {
    RuangRumusState.updateSettings({ fontSize: size });
  }

  function toggleHighContrast(enabled) {
    RuangRumusState.updateSettings({ contrast: enabled ? 'high' : 'standard' });
  }

  function toggleSound(enabled) {
    RuangRumusState.updateSettings({ soundEnabled: enabled });
  }

  function testSingleColSort() {
    playErrorPromptSound();
    const cellB2 = document.getElementById('grid-cell-B2');
    const cellB3 = document.getElementById('grid-cell-B3');
    const cellB4 = document.getElementById('grid-cell-B4');
    if (cellB2 && cellB3 && cellB4) {
      // Hanya kolom B yang diurutkan (45, 32, 18)
      cellB2.textContent = '45';
      cellB3.textContent = '32';
      cellB4.textContent = '18';

      cellB3.classList.add('bg-red-100', 'text-red-700', 'font-bold');
      cellB4.classList.add('bg-red-100', 'text-red-700', 'font-bold');
    }

    const exp = document.getElementById('sync-demo-explanation');
    if (exp) {
      exp.className = 'text-xs p-2.5 rounded-lg bg-red-50 border border-red-300 text-red-950 font-medium leading-relaxed';
      exp.innerHTML = `
        <span class="font-bold text-red-800">⚠️ BENCANA DATA TERLEPAS:</span><br/>
        Kolom Setoran berubah, tetapi Kolom Jenis dan Koordinator tidak ikut berpindah!<br/>
        Sekarang <em>Botol Plastik</em> tertukar menjadi 32 kg dan <em>Minyak Jelantah</em> turun jadi 18 kg. Data menjadi tidak valid dan merugikan pemilik data aslinya!
      `;
    }
  }

  function testFullRangeSort() {
    playSuccessSound();
    // Urutkan seluruh baris bersama-sama
    // Baris 2: Kardus 45 Dhani
    // Baris 3: Minyak Jelantah 32 Rumi
    // Baris 4: Botol Plastik 18 Ansari
    const cells = {
      A2: 'Kardus', B2: '45', C2: 'Dhani',
      A3: 'Minyak Jelantah', B3: '32', C3: 'Rumi',
      A4: 'Botol Plastik', B4: '18', C4: 'Ansari'
    };

    for (const [id, val] of Object.entries(cells)) {
      const el = document.getElementById(`grid-cell-${id}`);
      if (el) {
        el.textContent = val;
        el.className = 'sheet-cell text-center bg-emerald-50 text-emerald-900 font-bold border-emerald-300';
      }
    }

    const exp = document.getElementById('sync-demo-explanation');
    if (exp) {
      exp.className = 'text-xs p-2.5 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-950 font-medium leading-relaxed';
      exp.innerHTML = `
        <span class="font-bold text-emerald-800">✓ SINKRON SEMPURNA (CARA YANG BENAR):</span><br/>
        Seluruh baris dipindahkan bersama-sama. Nilai 18 kg tetap melekat pada Botol Plastik milik Ansari, dan 32 kg tetap melekat pada Minyak Jelantah milik Rumi. Data tetap akurat dan utuh!
      `;
    }
  }

  function resetSortDemo() {
    const mod = RuangRumusData.modules.find(m => m.id === activeModuleId);
    if (!mod) return;
    renderImitateSegment(mod, document.getElementById('module-content-area'));
  }

  function startFromHeroPill() {
    const input = document.getElementById('hero-quick-nickname');
    const nickname = input && input.value.trim() ? input.value.trim() : 'Sobat Rumus';

    if (RuangRumusState.isLoggedIn()) {
      switchView('view-peta-misi');
      return;
    }

    const currentClass = RuangRumusState.getCurrentClassCode() || '9A-ADW';
    const res = RuangRumusState.quickLogin({
      nickname: nickname,
      classCode: currentClass,
      absen: '07',
      charterAgreed: true
    });

    if (res.success) {
      updateNavHeader();
      switchView('view-peta-misi');
    } else {
      openAuthModal();
    }
  }

  // Quick Guest Login handler from form
  function handleQuickGuestLogin(event) {
    if (event) event.preventDefault();
    const nickname = document.getElementById('guest-nickname').value;
    const classCode = document.getElementById('guest-class').value;
    const absen = document.getElementById('guest-absen').value;
    const charter = document.getElementById('guest-charter').checked;

    const res = RuangRumusState.quickLogin({ nickname, classCode, absen, charterAgreed: charter });
    if (res.success) {
      updateNavHeader();
      switchView('view-peta-misi');
    } else {
      alert(res.message);
    }
  }

  // Handle Registered Login / Register
  function handleAuthSubmit(mode) {
    if (mode === 'login') {
      const u = document.getElementById('auth-login-user').value;
      const p = document.getElementById('auth-login-pass').value;
      const res = RuangRumusState.loginAccount(u, p);
      if (res.success) {
        closeAuthModal();
        updateNavHeader();
        switchView('view-peta-misi');
      } else {
        alert(res.message);
      }
    } else if (mode === 'register') {
      const username = document.getElementById('auth-reg-user').value;
      const fullName = document.getElementById('auth-reg-name').value;
      const role = document.getElementById('auth-reg-role').value;
      const classCode = document.getElementById('auth-reg-class').value;
      const absen = document.getElementById('auth-reg-absen').value;
      const password = document.getElementById('auth-reg-pass').value;

      const res = RuangRumusState.registerAccount({ username, fullName, role, classCode, absen, password });
      if (res.success) {
        closeAuthModal();
        updateNavHeader();
        switchView('view-peta-misi');
      } else {
        alert(res.message);
      }
    }
  }

  // Initialize UI and DOM bindings
  function init() {
    RuangRumusState.applySettingsToDOM();
    updateNavHeader();
    renderHome();

    // Online / Offline listener
    window.addEventListener('online', () => {
      updateNavHeader();
      RuangRumusState.syncOfflineQueue();
    });
    window.addEventListener('offline', () => {
      updateNavHeader();
    });
  }

  return {
    init,
    switchView,
    startModule,
    setModuleSegment,
    onCellClick,
    onFormulaInputChange,
    checkCurrentFormula,
    triggerGradualHint,
    resetCurrentQuestion,
    simulateModifyRecalculation,
    onExitTicketSelect,
    setConfidenceLevel,
    submitExitTicket,
    claimQuest,
    submitTeacherAnswer,
    exportSubmissionsCSV,
    onDiagSelect,
    submitDiagnostic,
    openAuthModal,
    closeAuthModal,
    openClassModal,
    closeClassModal,
    selectClass,
    joinClassByCode,
    openSecretQuestionModal,
    closeSecretQuestionModal,
    sendSecretQuestion,
    testSingleColSort,
    testFullRangeSort,
    resetSortDemo,
    openCheatSheetModal,
    closeCheatSheetModal,
    openAccessibilityModal,
    closeAccessibilityModal,
    setFontSize,
    toggleHighContrast,
    toggleSound,
    startFromHeroPill,
    handleQuickGuestLogin,
    handleAuthSubmit
  };
})();

// Export untuk browser
if (typeof window !== 'undefined') {
  window.RuangRumusUI = RuangRumusUI;
}
