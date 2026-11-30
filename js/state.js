/**
 * RuangRumus - Manajemen State Terpadu (State Management)
 * Menangani: Autentikasi (Guest/Registered/Guru), Saved Class,
 * Objective Quests, Progres Modul, Skor, Lencana, Offline Sync Queue, dan Aksesibilitas.
 */

const RuangRumusState = (() => {
  const STORAGE_KEYS = {
    SESSION: 'ruangrumus_session',
    USERS: 'ruangrumus_users',
    CLASSES: 'ruangrumus_classes',
    PROGRESS: 'ruangrumus_progress',
    QUESTS: 'ruangrumus_quests',
    BADGES: 'ruangrumus_badges',
    QUESTIONS: 'ruangrumus_questions',
    SUBMISSIONS: 'ruangrumus_submissions',
    OFFLINE_QUEUE: 'ruangrumus_offline_queue',
    SETTINGS: 'ruangrumus_settings'
  };

  // Listeners untuk perubahan state
  const listeners = [];

  // Data Default Pengguna Awal
  const DEFAULT_USERS = [
    {
      id: 'usr-guru-1',
      username: 'guru',
      fullName: 'Bapak M. Ansari Nurahmawan',
      email: 'ansari.guru@smpn4surakarta.sch.id',
      role: 'guru',
      password: 'password123',
      classCodes: ['9A-ADW', '9B-KOMP', '9C-TIK', '9D-RUMUS'],
      createdAt: '2026-09-25T08:00:00Z'
    },
    {
      id: 'usr-siswa-1',
      username: 'dhani',
      fullName: 'Ahmad Dhani Kusuma',
      nickname: 'Dhani',
      role: 'siswa',
      classCode: '9A-ADW',
      absen: '07',
      password: 'siswa123',
      savedClasses: ['9A-ADW', '9B-KOMP'],
      createdAt: '2026-10-01T09:00:00Z'
    }
  ];

  // Inisialisasi awal LocalStorage jika kosong
  function initStorage() {
    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(DEFAULT_USERS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.CLASSES)) {
      localStorage.setItem(STORAGE_KEYS.CLASSES, JSON.stringify(RuangRumusData.defaultClasses));
    }
    if (!localStorage.getItem(STORAGE_KEYS.QUESTS)) {
      localStorage.setItem(STORAGE_KEYS.QUESTS, JSON.stringify(RuangRumusData.initialQuests));
    }
    if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify({
        fontSize: 'normal', // normal, large, xlarge
        contrast: 'standard', // standard, high
        theme: 'light', // light, dark
        soundEnabled: true
      }));
    }
    if (!localStorage.getItem(STORAGE_KEYS.SUBMISSIONS)) {
      // Mock submissions untuk dashboard guru awal
      const sampleSubmissions = [
        {
          id: 'sub-1',
          classCode: '9A-ADW',
          absen: '02',
          nickname: 'Bella',
          module: 'M1',
          moduleName: 'Kenali Tabelmu',
          score: 85,
          exitTicketScore: 3,
          attempts: 5,
          dominantError: 'E1',
          confidence: 4,
          timestamp: '2026-11-28T08:30:00Z'
        },
        {
          id: 'sub-2',
          classCode: '9A-ADW',
          absen: '07',
          nickname: 'Dhani',
          module: 'M2',
          moduleName: 'Rumus Pertamaku',
          score: 92,
          exitTicketScore: 3,
          attempts: 6,
          dominantError: 'E2',
          confidence: 5,
          timestamp: '2026-11-29T09:15:00Z'
        },
        {
          id: 'sub-3',
          classCode: '9B-KOMP',
          absen: '14',
          nickname: 'Farhan',
          module: 'M1',
          moduleName: 'Kenali Tabelmu',
          score: 70,
          exitTicketScore: 2,
          attempts: 8,
          dominantError: 'E4',
          confidence: 3,
          timestamp: '2026-11-28T10:00:00Z'
        }
      ];
      localStorage.setItem(STORAGE_KEYS.SUBMISSIONS, JSON.stringify(sampleSubmissions));
    }
    if (!localStorage.getItem(STORAGE_KEYS.QUESTIONS)) {
      const sampleQuestions = [
        {
          id: 'tanya-1',
          classCode: '9A-ADW',
          question: 'Pak, kenapa rumus IF harus pakai tanda kutip dua untuk kata Tercapai, tapi kalau angka 40 tidak usah?',
          answered: true,
          answer: 'Karena "Tercapai" adalah data TEKS (string) agar komputer membedakannya dengan nama rumus/sel, sedangkan 40 adalah ANGKA numerik yang bisa langsung dibandingkan nilainya.',
          timestamp: '2026-11-28T09:10:00Z'
        },
        {
          id: 'tanya-2',
          classCode: '9A-ADW',
          question: 'Bagaimana cara cepat memblok dari B2 sampai E100 tanpa menarik kursor ke bawah lama-lama?',
          answered: false,
          timestamp: '2026-11-29T11:20:00Z'
        }
      ];
      localStorage.setItem(STORAGE_KEYS.QUESTIONS, JSON.stringify(sampleQuestions));
    }
  }

  initStorage();

  // Load Session
  let currentSession = null;
  try {
    const rawSession = localStorage.getItem(STORAGE_KEYS.SESSION);
    if (rawSession) {
      currentSession = JSON.parse(rawSession);
    }
  } catch (e) {
    currentSession = null;
  }

  // Load Active Class
  let currentClassCode = currentSession?.classCode || '9A-ADW';

  // Load Quests
  let quests = JSON.parse(localStorage.getItem(STORAGE_KEYS.QUESTS) || '[]');

  // Load Settings
  let settings = JSON.parse(localStorage.getItem(STORAGE_KEYS.SETTINGS) || '{}');

  // Load User XP and Badges
  let userBadges = JSON.parse(localStorage.getItem(STORAGE_KEYS.BADGES) || '[]');
  let userXP = parseInt(localStorage.getItem('ruangrumus_xp') || '150', 10);

  // Subscribe state change
  function subscribe(fn) {
    listeners.push(fn);
  }

  function notify(changeType, payload) {
    listeners.forEach(fn => {
      try {
        fn(changeType, payload);
      } catch (e) {
        console.error('State subscriber error:', e);
      }
    });
  }

  // ==========================================
  // AUTHENTICATION & LOGIN/REGISTER METHODS
  // ==========================================

  // Masuk Cepat / Quick Guest Login (Sesuai Proposal Spesifikasi 1.5)
  function quickLogin({ nickname, classCode, absen, charterAgreed }) {
    if (!nickname || !classCode || !absen) {
      return { success: false, message: 'Harap lengkapi nama panggilan, kelas, dan nomor absen.' };
    }
    if (!charterAgreed) {
      return { success: false, message: 'Kamu perlu menyetujui 3 janji pada Piagam Belajar untuk melanjutkan.' };
    }

    const session = {
      id: 'guest-' + Date.now(),
      nickname: nickname.trim(),
      fullName: nickname.trim(),
      role: 'siswa',
      classCode: classCode.trim().toUpperCase(),
      absen: String(absen).padStart(2, '0'),
      isGuest: true,
      charterAgreed: true,
      savedClasses: [classCode.trim().toUpperCase()],
      loggedInAt: new Date().toISOString()
    };

    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
    currentSession = session;
    currentClassCode = session.classCode;

    // Track quest Piagam Belajar
    progressQuest('q-charter', 1);

    notify('AUTH_LOGIN', currentSession);
    return { success: true, user: currentSession };
  }

  // Register Akun Baru (Persistent Account)
  function registerAccount({ username, fullName, nickname, role, classCode, absen, password, email }) {
    const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
    const cleanUser = username.trim().toLowerCase();

    if (users.find(u => u.username.toLowerCase() === cleanUser)) {
      return { success: false, message: 'Nama pengguna (username) sudah terdaftar. Silakan pilih yang lain.' };
    }

    const newUser = {
      id: 'usr-' + Date.now(),
      username: cleanUser,
      fullName: fullName.trim(),
      nickname: (nickname || fullName.split(' ')[0]).trim(),
      role: role || 'siswa',
      classCode: (classCode || '9A-ADW').trim().toUpperCase(),
      absen: absen ? String(absen).padStart(2, '0') : '01',
      password: password,
      email: email || '',
      savedClasses: [classCode ? classCode.trim().toUpperCase() : '9A-ADW'],
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

    // Auto login
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(newUser));
    currentSession = newUser;
    currentClassCode = newUser.classCode;

    notify('AUTH_REGISTER', currentSession);
    return { success: true, user: currentSession };
  }

  // Login Akun Terdaftar
  function loginAccount(usernameOrEmail, password) {
    const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
    const query = usernameOrEmail.trim().toLowerCase();

    const user = users.find(u =>
      (u.username.toLowerCase() === query || (u.email && u.email.toLowerCase() === query)) &&
      u.password === password
    );

    if (!user) {
      return { success: false, message: 'Nama pengguna atau kata sandi tidak cocok.' };
    }

    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(user));
    currentSession = user;
    currentClassCode = user.classCode || (user.classCodes ? user.classCodes[0] : '9A-ADW');

    notify('AUTH_LOGIN', currentSession);
    return { success: true, user: currentSession };
  }

  // Logout
  function logout() {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
    currentSession = null;
    notify('AUTH_LOGOUT', null);
  }

  // ==========================================
  // SAVED CLASSES (MANAJEMEN KELAS TERSIMPAN)
  // ==========================================

  function getAllClasses() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.CLASSES) || '[]');
  }

  function getActiveSavedClasses() {
    if (!currentSession) return getAllClasses().slice(0, 1);
    const classes = getAllClasses();
    const enrolledCodes = currentSession.savedClasses || [currentSession.classCode || '9A-ADW'];
    return classes.filter(c => enrolledCodes.includes(c.code));
  }

  function switchActiveClass(classCode) {
    currentClassCode = classCode;
    if (currentSession) {
      currentSession.classCode = classCode;
      localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(currentSession));
    }
    notify('CLASS_SWITCHED', classCode);
  }

  function joinClass(classCode) {
    const cleanCode = classCode.trim().toUpperCase();
    const classes = getAllClasses();
    const targetClass = classes.find(c => c.code === cleanCode);

    if (!targetClass) {
      return { success: false, message: `Kode kelas "${cleanCode}" tidak ditemukan.` };
    }

    if (currentSession) {
      if (!currentSession.savedClasses) currentSession.savedClasses = [];
      if (!currentSession.savedClasses.includes(cleanCode)) {
        currentSession.savedClasses.push(cleanCode);
        currentSession.classCode = cleanCode;
        localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(currentSession));
      }
    }
    currentClassCode = cleanCode;
    notify('CLASS_JOINED', targetClass);
    return { success: true, class: targetClass };
  }

  function createClass({ code, name, activeMission }) {
    const classes = getAllClasses();
    const cleanCode = code.trim().toUpperCase();
    if (classes.find(c => c.code === cleanCode)) {
      return { success: false, message: `Kode kelas "${cleanCode}" sudah ada.` };
    }

    const newClass = {
      code: cleanCode,
      name: name.trim(),
      school: 'SMP Negeri 4 Surakarta',
      teacher: currentSession?.fullName || 'Bapak M. Ansari Nurahmawan',
      activeMission: activeMission || 'Modul 1: Kenali Tabelmu',
      studentCount: 0
    };

    classes.push(newClass);
    localStorage.setItem(STORAGE_KEYS.CLASSES, JSON.stringify(classes));
    notify('CLASS_CREATED', newClass);
    return { success: true, class: newClass };
  }

  // ==========================================
  // OBJECTIVE QUESTS & REWARDS
  // ==========================================

  function getQuests() {
    return quests;
  }

  function progressQuest(questId, amount = 1) {
    let updated = false;
    quests = quests.map(q => {
      if (q.id === questId && !q.isCompleted) {
        q.current = Math.min(q.target, q.current + amount);
        if (q.current >= q.target) {
          q.isCompleted = true;
          // Auto grant badge if tied
          if (q.badgeReward) {
            earnBadge(q.badgeReward);
          }
        }
        updated = true;
      }
      return q;
    });

    if (updated) {
      localStorage.setItem(STORAGE_KEYS.QUESTS, JSON.stringify(quests));
      notify('QUESTS_UPDATED', quests);
    }
  }

  function claimQuestReward(questId) {
    const quest = quests.find(q => q.id === questId);
    if (!quest || !quest.isCompleted || quest.claimed) {
      return { success: false, message: 'Quest belum selesai atau hadiah sudah diambil.' };
    }

    quest.claimed = true;
    addXP(quest.xp);
    localStorage.setItem(STORAGE_KEYS.QUESTS, JSON.stringify(quests));
    notify('QUEST_CLAIMED', quest);
    return { success: true, xpEarned: quest.xp, quest };
  }

  function addXP(amount) {
    userXP += amount;
    localStorage.setItem('ruangrumus_xp', String(userXP));
    notify('XP_UPDATED', { xp: userXP, level: getLevel() });
  }

  function getXP() {
    return userXP;
  }

  function getLevel() {
    return Math.floor(userXP / 100) + 1;
  }

  // ==========================================
  // BADGES (LENCANA PENGHARGAAN)
  // ==========================================

  function getEarnedBadges() {
    return userBadges;
  }

  function earnBadge(badgeId) {
    const badgeDef = RuangRumusData.badges.find(b => b.id === badgeId);
    if (!badgeDef) return false;

    if (!userBadges.some(b => b.id === badgeId)) {
      const earnedItem = {
        ...badgeDef,
        earnedAt: new Date().toISOString()
      };
      userBadges.push(earnedItem);
      localStorage.setItem(STORAGE_KEYS.BADGES, JSON.stringify(userBadges));
      addXP(50);
      notify('BADGE_EARNED', earnedItem);
      return earnedItem;
    }
    return false;
  }

  // ==========================================
  // TANYA DIAM-DIAM (ANONYMOUS QUESTIONS)
  // ==========================================

  function sendAnonymousQuestion(text) {
    if (!text || text.trim() === '') {
      return { success: false, message: 'Pertanyaan tidak boleh kosong.' };
    }

    const questions = JSON.parse(localStorage.getItem(STORAGE_KEYS.QUESTIONS) || '[]');
    const newQ = {
      id: 'q-' + Date.now(),
      classCode: currentClassCode,
      question: text.trim(),
      answered: false,
      timestamp: new Date().toISOString()
    };

    questions.unshift(newQ);
    localStorage.setItem(STORAGE_KEYS.QUESTIONS, JSON.stringify(questions));

    // Beri lencana "Penanya Santun" dan quest reward
    earnBadge('penanya-santun');
    progressQuest('q-secret-question', 1);

    // Queue for sync if offline
    queueOfflineItem({ type: 'QUESTION', data: newQ });

    notify('QUESTION_SENT', newQ);
    return { success: true, item: newQ };
  }

  function answerQuestion(questionId, answerText) {
    const questions = JSON.parse(localStorage.getItem(STORAGE_KEYS.QUESTIONS) || '[]');
    const q = questions.find(item => item.id === questionId);
    if (q) {
      q.answered = true;
      q.answer = answerText;
      localStorage.setItem(STORAGE_KEYS.QUESTIONS, JSON.stringify(questions));
      notify('QUESTION_ANSWERED', q);
      return { success: true };
    }
    return { success: false, message: 'Pertanyaan tidak ditemukan.' };
  }

  function getQuestions(classCode = null) {
    const list = JSON.parse(localStorage.getItem(STORAGE_KEYS.QUESTIONS) || '[]');
    if (classCode) {
      return list.filter(q => q.classCode === classCode);
    }
    return list;
  }

  // ==========================================
  // SUBMISSIONS & KARTU HASIL (REKAP GURU)
  // ==========================================

  function submitResultCard({ moduleNum, moduleName, modifyScore, exitTicketScore, attempts, errorCounts, confidence }) {
    // Perhitungan Skor Modul (Proposal Bagian 4.6): 0.6 * Ubah + 0.4 * Tiket Keluar
    // Skor maksimum Ubah = 100, Tiket Keluar 3 soal = 100 (33.3 per soal)
    const normalizedExitTicket = Math.round((exitTicketScore / 3) * 100);
    const finalScore = Math.round(0.6 * modifyScore + 0.4 * normalizedExitTicket);

    // Hitung kesalahan paling dominan
    let dominantError = 'E1';
    let maxCount = -1;
    for (const [err, cnt] of Object.entries(errorCounts || {})) {
      if (cnt > maxCount) {
        maxCount = cnt;
        dominantError = err;
      }
    }

    const submission = {
      id: 'sub-' + Date.now(),
      classCode: currentClassCode,
      absen: currentSession?.absen || '99',
      nickname: currentSession?.nickname || 'Siswa',
      module: 'M' + moduleNum,
      moduleName: moduleName,
      score: finalScore,
      exitTicketScore: exitTicketScore,
      attempts: attempts || 1,
      dominantError: dominantError,
      confidence: confidence || 4,
      timestamp: new Date().toISOString(),
      synced: navigator.onLine
    };

    const subs = JSON.parse(localStorage.getItem(STORAGE_KEYS.SUBMISSIONS) || '[]');
    subs.unshift(submission);
    localStorage.setItem(STORAGE_KEYS.SUBMISSIONS, JSON.stringify(subs));

    // Cek kelulusan modul (Ambang >= 70)
    if (finalScore >= 70) {
      earnBadge(`tuntas-${moduleNum}`);
      if (moduleNum === 2) {
        progressQuest('q-modul2-sum', 1);
      }
    }

    // Antrean offline jika koneksi mati
    if (!navigator.onLine) {
      queueOfflineItem({ type: 'SUBMISSION', data: submission });
    }

    notify('RESULT_SUBMITTED', submission);
    return submission;
  }

  function getSubmissions(classCode = null) {
    const list = JSON.parse(localStorage.getItem(STORAGE_KEYS.SUBMISSIONS) || '[]');
    if (classCode) {
      return list.filter(s => s.classCode === classCode);
    }
    return list;
  }

  // ==========================================
  // OFFLINE QUEUE & SYNC (SERVICE WORKER PWA)
  // ==========================================

  function queueOfflineItem(item) {
    const queue = JSON.parse(localStorage.getItem(STORAGE_KEYS.OFFLINE_QUEUE) || '[]');
    queue.push({
      ...item,
      queuedAt: new Date().toISOString()
    });
    localStorage.setItem(STORAGE_KEYS.OFFLINE_QUEUE, JSON.stringify(queue));
    notify('OFFLINE_QUEUE_UPDATED', queue.length);
  }

  function syncOfflineQueue() {
    const isOnline = typeof navigator === 'undefined' || navigator.onLine !== false;
    if (!isOnline) return { synced: 0, remaining: getOfflineQueueCount() };
    const queue = JSON.parse(localStorage.getItem(STORAGE_KEYS.OFFLINE_QUEUE) || '[]');
    const count = queue.length;
    if (count === 0) return { synced: 0, remaining: 0 };

    // Bersihkan antrean lokal setelah tersinkron
    localStorage.setItem(STORAGE_KEYS.OFFLINE_QUEUE, JSON.stringify([]));
    notify('OFFLINE_QUEUE_SYNCED', count);
    return { synced: count, remaining: 0 };
  }

  function getOfflineQueueCount() {
    const queue = JSON.parse(localStorage.getItem(STORAGE_KEYS.OFFLINE_QUEUE) || '[]');
    return queue.length;
  }

  // ==========================================
  // ACCESSIBILITY & SETTINGS
  // ==========================================

  function getSettings() {
    return settings;
  }

  function updateSettings(newSettings) {
    settings = { ...settings, ...newSettings };
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    applySettingsToDOM();
    notify('SETTINGS_UPDATED', settings);
  }

  function applySettingsToDOM() {
    const docEl = document.documentElement;
    // Font scale
    docEl.classList.remove('font-scale-normal', 'font-scale-large', 'font-scale-xlarge');
    docEl.classList.add(`font-scale-${settings.fontSize || 'normal'}`);

    // Contrast
    if (settings.contrast === 'high') {
      docEl.classList.add('high-contrast');
    } else {
      docEl.classList.remove('high-contrast');
    }

    // Dark mode
    if (settings.theme === 'dark') {
      docEl.classList.add('dark');
    } else {
      docEl.classList.remove('dark');
    }
  }

  return {
    // Auth & Session
    getCurrentUser: () => currentSession,
    isLoggedIn: () => Boolean(currentSession),
    isTeacher: () => currentSession?.role === 'guru',
    quickLogin,
    registerAccount,
    loginAccount,
    logout,

    // Saved Classes
    getCurrentClassCode: () => currentClassCode,
    getAllClasses,
    getActiveSavedClasses,
    switchActiveClass,
    joinClass,
    createClass,

    // Quests & Gamification
    getQuests,
    progressQuest,
    claimQuestReward,
    getXP,
    getLevel,
    addXP,
    getEarnedBadges,
    earnBadge,

    // Questions (Tanya Diam-diam)
    sendAnonymousQuestion,
    answerQuestion,
    getQuestions,

    // Submissions
    submitResultCard,
    getSubmissions,

    // Offline & Sync
    syncOfflineQueue,
    getOfflineQueueCount,

    // Accessibility
    getSettings,
    updateSettings,
    applySettingsToDOM,

    // Event Subscription
    subscribe
  };
})();

// Export untuk browser dan testing
if (typeof module !== 'undefined' && module.exports) {
  module.exports = RuangRumusState;
} else if (typeof window !== 'undefined') {
  window.RuangRumusState = RuangRumusState;
}
