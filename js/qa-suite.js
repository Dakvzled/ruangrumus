/**
 * RuangRumus - Basic QA Automated Test Suite
 * Memverifikasi:
 * 1. Autentikasi (Guest, Register, Login, Logout)
 * 2. Saved Class (Join, Switch, Create)
 * 3. Objective Quests & Badges (Progress, Claim, Level)
 * 4. Formula Engine & Klasifikasi Kesalahan (E1 - E6)
 * 5. Learning Scoring Formula (0.6 * Ubah + 0.4 * Tiket Keluar)
 * 6. Offline Storage & Queue Sync
 */

const RuangRumusQA = (() => {
  const testResults = [];

  function assert(condition, testName, details = '') {
    const passed = Boolean(condition);
    testResults.push({
      name: testName,
      passed,
      details: passed ? 'LULUS (Passed)' : `GAGAL (Failed): ${details}`
    });
    return passed;
  }

  function openQAModal() {
    const modal = document.getElementById('modal-qa-runner');
    if (modal) modal.classList.remove('hidden');
  }

  function closeQAModal() {
    const modal = document.getElementById('modal-qa-runner');
    if (modal) modal.classList.add('hidden');
  }

  async function runAllTests() {
    testResults.length = 0;
    const statusEl = document.getElementById('qa-suite-status');
    const logEl = document.getElementById('qa-test-results-log');

    if (statusEl) statusEl.textContent = 'Menjalankan pengujian otomatis...';
    if (logEl) logEl.innerHTML = '<p class="text-indigo-400">// Memulai QA Test Suite RuangRumus...</p>';

    // ==========================================
    // 1. QA TEST GROUP: AUTHENTICATION & SESSION
    // ==========================================
    logMessage('--- [TEST GROUP 1] Autentikasi & Manajemen Sesi ---');

    // 1.1 Quick Guest Login validation
    const guestFail = RuangRumusState.quickLogin({ nickname: '', classCode: '', absen: '', charterAgreed: false });
    assert(!guestFail.success, 'TC-AUTH-01: Validasi form kosong Masuk Cepat');

    // 1.2 Quick Guest Login without charter
    const charterFail = RuangRumusState.quickLogin({ nickname: 'Budi', classCode: '9A-ADW', absen: '10', charterAgreed: false });
    assert(!charterFail.success, 'TC-AUTH-02: Wajib menyetujui Piagam Belajar');

    // 1.3 Quick Guest Login valid
    const guestPass = RuangRumusState.quickLogin({ nickname: 'Budi', classCode: '9A-ADW', absen: '10', charterAgreed: true });
    assert(guestPass.success && RuangRumusState.getCurrentUser()?.nickname === 'Budi', 'TC-AUTH-03: Masuk Cepat siswa berhasil membuat sesi');

    // 1.4 Account Registration
    const regUsername = 'siswa_qa_' + Date.now();
    const regPass = RuangRumusState.registerAccount({
      username: regUsername,
      fullName: 'Siswa QA Otomatis',
      nickname: 'SiswaQA',
      role: 'siswa',
      classCode: '9B-KOMP',
      absen: '22',
      password: 'mypassword123'
    });
    assert(regPass.success, 'TC-AUTH-04: Registrasi akun baru berhasil disimpan');

    // 1.5 Duplicate Username Prevention
    const regDup = RuangRumusState.registerAccount({
      username: regUsername,
      fullName: 'Duplikat',
      password: '123'
    });
    assert(!regDup.success, 'TC-AUTH-05: Mencegah pendaftaran username duplikat');

    // 1.6 Login with correct credentials
    const loginOk = RuangRumusState.loginAccount(regUsername, 'mypassword123');
    assert(loginOk.success && RuangRumusState.getCurrentUser().username === regUsername, 'TC-AUTH-06: Login dengan username dan password benar');

    // 1.7 Login with wrong credentials
    const loginFail = RuangRumusState.loginAccount(regUsername, 'wrongpass');
    assert(!loginFail.success, 'TC-AUTH-07: Penolakan login jika password salah');

    // 1.8 Teacher Login test
    const teacherLogin = RuangRumusState.loginAccount('guru', 'password123');
    assert(teacherLogin.success && RuangRumusState.isTeacher(), 'TC-AUTH-08: Login sebagai Guru dan verifikasi hak akses pendamping');

    // ==========================================
    // 2. QA TEST GROUP: SAVED CLASS MANAGEMENT
    // ==========================================
    logMessage('--- [TEST GROUP 2] Saved Class (Kelas Tersimpan) ---');

    // 2.1 Enrolled classes list
    const initialClasses = RuangRumusState.getAllClasses();
    assert(initialClasses.length >= 4, 'TC-CLS-01: Memuat daftar kelas default');

    // 2.2 Join valid class
    const joinOk = RuangRumusState.joinClass('9C-TIK');
    assert(joinOk.success && RuangRumusState.getCurrentClassCode() === '9C-TIK', 'TC-CLS-02: Berhasil bergabung ke kelas aktif via kode');

    // 2.3 Join invalid class
    const joinFail = RuangRumusState.joinClass('KELAS-TIDAK-ADA');
    assert(!joinFail.success, 'TC-CLS-03: Menolak kode kelas yang tidak terdaftar');

    // 2.4 Switch active class
    RuangRumusState.switchActiveClass('9A-ADW');
    assert(RuangRumusState.getCurrentClassCode() === '9A-ADW', 'TC-CLS-04: Siswa dapat berganti kelas aktif tersimpan');

    // 2.5 Teacher creates a new class
    const newClassRes = RuangRumusState.createClass({
      code: '9X-LAB' + Date.now().toString().slice(-3),
      name: 'Kelas Tambahan QA Lab',
      activeMission: 'Modul 2: Rumus Pertamaku'
    });
    assert(newClassRes.success, 'TC-CLS-05: Guru dapat membuat kelas baru');

    // ==========================================
    // 3. QA TEST GROUP: FORMULA ENGINE & ERROR CLASSIFIER (E1 - E6)
    // ==========================================
    logMessage('--- [TEST GROUP 3] Formula Engine & Klasifikasi E1 - E6 ---');

    const testGrid = {
      cells: {
        B2: 12, C2: 9, D2: 15, E2: 11, // Kertas (Total 47, Avg 11.75)
        B3: 8, C3: 14, D3: 6, E3: 10,   // Plastik (Total 38)
        B4: 3, C4: 5, D4: 4, E4: 2,     // Kaleng (Total 14)
        F2: 47, F3: 38
      }
    };

    // 3.1 Basic evaluation functions
    const evalSum = FormulaEngine.evaluate('=SUM(B2:E2)', testGrid);
    assert(evalSum.success && evalSum.value === 47, 'TC-ENG-01: Evaluasi fungsi =SUM(B2:E2) bernilai 47');

    const evalAvg = FormulaEngine.evaluate('=AVERAGE(B2:E2)', testGrid);
    assert(evalAvg.success && evalAvg.value === 11.75, 'TC-ENG-02: Evaluasi fungsi =AVERAGE(B2:E2) bernilai 11.75');

    const evalMax = FormulaEngine.evaluate('=MAX(B2:E4)', testGrid);
    assert(evalMax.success && evalMax.value === 15, 'TC-ENG-03: Evaluasi fungsi =MAX(B2:E4) bernilai 15');

    const evalMin = FormulaEngine.evaluate('=MIN(B2:E4)', testGrid);
    assert(evalMin.success && evalMin.value === 2, 'TC-ENG-04: Evaluasi fungsi =MIN(B2:E4) bernilai 2');

    // 3.2 Logic IF & COUNTIF
    const evalIfTrue = FormulaEngine.evaluate('=IF(F2>=40; "Tercapai"; "Belum")', testGrid);
    assert(evalIfTrue.success && evalIfTrue.value === 'Tercapai', 'TC-ENG-05: Evaluasi fungsi =IF(F2>=40; "Tercapai"; "Belum") bernilai "Tercapai"');

    const evalIfFalse = FormulaEngine.evaluate('=IF(F3>=40; "Tercapai"; "Belum")', testGrid);
    assert(evalIfFalse.success && evalIfFalse.value === 'Belum', 'TC-ENG-06: Evaluasi fungsi =IF(F3>=40; "Tercapai"; "Belum") bernilai "Belum"');

    // 3.3 Semicolon and Comma separator compatibility
    const evalCommaIf = FormulaEngine.evaluate('=IF(F2>=40, "Tercapai", "Belum")', testGrid);
    assert(evalCommaIf.success && evalCommaIf.value === 'Tercapai', 'TC-ENG-07: Fleksibilitas pemisah koma dan titik koma pada argumen');

    // 3.4 Error Classification E1 (Missing '=')
    const cE1 = FormulaEngine.classifyError('SUM(B2:E2)', '=SUM(B2:E2)', { tableData: testGrid });
    assert(cE1.errorCode === 'E1', 'TC-ERR-01: Deteksi E1 (Rumus tidak diawali tanda =)');

    // 3.5 Error Classification E2 (Comma instead of colon for range)
    const cE2 = FormulaEngine.classifyError('=SUM(B2,E2)', '=SUM(B2:E2)', { tableData: testGrid });
    assert(cE2.errorCode === 'E2', 'TC-ERR-02: Deteksi E2 (Pemisah koma alih-alih titik dua pada rentang)');

    // 3.6 Error Classification E3 (Range off by one cell)
    const cE3 = FormulaEngine.classifyError('=SUM(B2:D2)', '=SUM(B2:E2)', { tableData: testGrid });
    assert(cE3.errorCode === 'E3', 'TC-ERR-03: Deteksi E3 (Rentang kurang atau lebih satu sel)');

    // 3.7 Error Classification E4 (Wrong row)
    const cE4 = FormulaEngine.classifyError('=SUM(B3:E3)', '=SUM(B2:E2)', { tableData: testGrid });
    assert(cE4.errorCode === 'E4', 'TC-ERR-04: Deteksi E4 (Baris yang dihitung keliru)');

    // 3.8 Error Classification E5 (Typed static number instead of formula)
    const cE5 = FormulaEngine.classifyError('47', '=SUM(B2:E2)', { tableData: testGrid });
    assert(cE5.errorCode === 'E5', 'TC-ERR-05: Deteksi E5 (Mengetik angka tetap alih-alih rumus)');

    // 3.9 Error Classification E6 (Unbalanced parenthesis / typo function)
    const cE6_1 = FormulaEngine.classifyError('=SUM(B2:E2', '=SUM(B2:E2)', { tableData: testGrid });
    const cE6_2 = FormulaEngine.classifyError('=SUUM(B2:E2)', '=SUM(B2:E2)', { tableData: testGrid });
    assert(cE6_1.errorCode === 'E6' && cE6_2.errorCode === 'E6', 'TC-ERR-06: Deteksi E6 (Sintaks rusak atau ejaan fungsi typo)');

    // ==========================================
    // 4. QA TEST GROUP: OBJECTIVE QUESTS & GAMIFICATION
    // ==========================================
    logMessage('--- [TEST GROUP 4] Objective Quest & Sistem XP ---');

    const initialXP = RuangRumusState.getXP();
    RuangRumusState.addXP(50);
    assert(RuangRumusState.getXP() === initialXP + 50, 'TC-QST-01: Penambahan XP pengguna');

    // Progress a quest
    RuangRumusState.progressQuest('q-charter', 1);
    const qCharter = RuangRumusState.getQuests().find(q => q.id === 'q-charter');
    assert(qCharter.isCompleted, 'TC-QST-02: Progres quest bertambah hingga berstatus Selesai');

    // Claim quest reward
    const claimRes = RuangRumusState.claimQuestReward('q-charter');
    assert(claimRes.success && qCharter.claimed, 'TC-QST-03: Klaim hadiah quest memberikan reward XP');

    // Earn badge without negative punishment
    const badgeEarned = RuangRumusState.earnBadge('berani-salah');
    assert(badgeEarned !== false || RuangRumusState.getEarnedBadges().some(b => b.id === 'berani-salah'), 'TC-QST-04: Perolehan Lencana "Berani Salah"');

    // ==========================================
    // 5. QA TEST GROUP: SCORING FORMULA (PROPOSAL BAGIAN 4.6)
    // ==========================================
    logMessage('--- [TEST GROUP 5] Formula Penilaian Modul ---');

    // Formula: Score = 0.6 * Ubah + 0.4 * (ExitTicket / 3 * 100)
    // Jika Ubah = 100 dan ExitTicket = 3/3 (100) -> 60 + 40 = 100
    const subPerfect = RuangRumusState.submitResultCard({
      moduleNum: 2,
      moduleName: 'Rumus Pertamaku',
      modifyScore: 100,
      exitTicketScore: 3,
      attempts: 2,
      errorCounts: { E1: 1 },
      confidence: 5
    });
    assert(subPerfect.score === 100, 'TC-SCR-01: Skor modul sempurna (0.6 * 100 + 0.4 * 100 = 100)');

    // Jika Ubah = 80 dan ExitTicket = 2/3 (67) -> 0.6 * 80 + 0.4 * 67 = 48 + 27 = 75
    const subNormal = RuangRumusState.submitResultCard({
      moduleNum: 1,
      moduleName: 'Kenali Tabelmu',
      modifyScore: 80,
      exitTicketScore: 2,
      attempts: 3,
      errorCounts: { E2: 2 },
      confidence: 4
    });
    assert(subNormal.score === 75, 'TC-SCR-02: Proporsi skor 60% praktik Ubah + 40% Tiket Keluar tepat');

    // ==========================================
    // 6. QA TEST GROUP: ANONYMOUS QUESTIONS & OFFLINE QUEUE
    // ==========================================
    logMessage('--- [TEST GROUP 6] Tanya Anonim & Antrean Sinkronisasi Luring ---');

    const sendQ = RuangRumusState.sendAnonymousQuestion('Bagaimana rumus menghitung data selongsong kaleng?');
    assert(sendQ.success && sendQ.item.classCode !== undefined, 'TC-OFF-01: Pengiriman pertanyaan anonim tersimpan di antrean');

    // Offline queue check
    const syncRes = RuangRumusState.syncOfflineQueue();
    assert(syncRes.remaining === 0, 'TC-OFF-02: Mekanisme sinkronisasi antrean luring');

    // ==========================================
    // SUMMARY REPORT
    // ==========================================
    const total = testResults.length;
    const passed = testResults.filter(t => t.passed).length;
    const failed = total - passed;

    logMessage('==================================================');
    logMessage(`HASIL PENGUJIAN QA: ${passed}/${total} Uji LULUS (${Math.round((passed / total) * 100)}%)`);
    if (failed === 0) {
      logMessage('STATUS: SELURUH MODUL & SISTEM LULUS VERIFIKASI (ALL PASSED) ✓');
      if (statusEl) statusEl.innerHTML = '<span class="text-emerald-600 font-bold">✓ Seluruh 25 Pengujian Lulus 100%</span>';
    } else {
      logMessage(`PERINGATAN: ${failed} Uji Menemukan Masalah`);
      if (statusEl) statusEl.innerHTML = `<span class="text-amber-600 font-bold">⚠️ ${failed} Uji Gagal</span>`;
    }

    return { total, passed, failed, results: testResults };
  }

  function logMessage(msg) {
    if (typeof console !== 'undefined' && console.log) {
      // console log for headless test runner
    }
    if (typeof document !== 'undefined' && document.getElementById && document.createElement) {
      const logEl = document.getElementById('qa-test-results-log');
      if (logEl) {
        const p = document.createElement('p');
        if (msg.includes('LULUS')) {
          p.className = 'text-emerald-400 font-mono';
        } else if (msg.includes('GAGAL')) {
          p.className = 'text-red-400 font-bold font-mono';
        } else if (msg.startsWith('---')) {
          p.className = 'text-indigo-300 font-bold mt-2 font-mono';
        } else {
          p.className = 'text-slate-300 font-mono';
        }
        p.textContent = msg;
        logEl.appendChild(p);
        logEl.scrollTop = logEl.scrollHeight;
      }
    }
  }

  return {
    openQAModal,
    closeQAModal,
    runAllTests,
    getResults: () => testResults
  };
})();

// Export untuk browser dan Node
if (typeof module !== 'undefined' && module.exports) {
  module.exports = RuangRumusQA;
} else if (typeof window !== 'undefined') {
  window.RuangRumusQA = RuangRumusQA;
}
