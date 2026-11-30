/**
 * RuangRumus - Mini Spreadsheet Formula Engine & Error Classifier
 * Mengacu pada Proposal Penelitian Pengolahan Data Informatika Fase D (Ahmad Dhani Kusuma, 2026)
 * Mendukung: SUM, AVERAGE, MAX, MIN, COUNT, COUNTIF, IF, serta klasifikasi error E1 - E6.
 */

const FormulaEngine = (() => {
  // Helper: Kolom huruf ke indeks (0-based)
  function colToIdx(colStr) {
    let idx = 0;
    const s = colStr.toUpperCase();
    for (let i = 0; i < s.length; i++) {
      idx = idx * 26 + (s.charCodeAt(i) - 64);
    }
    return idx - 1;
  }

  // Helper: Indeks ke kolom huruf
  function idxToCol(idx) {
    let col = '';
    let n = idx + 1;
    while (n > 0) {
      const rem = (n - 1) % 26;
      col = String.fromCharCode(65 + rem) + col;
      n = Math.floor((n - 1) / 26);
    }
    return col;
  }

  // Parse cell id like "B2" or "$B$2"
  function parseCellId(cellStr) {
    const clean = cellStr.replace(/\$/g, '').trim().toUpperCase();
    const match = clean.match(/^([A-Z]+)([0-9]+)$/);
    if (!match) return null;
    return {
      colStr: match[1],
      col: colToIdx(match[1]),
      row: parseInt(match[2], 10) - 1, // 0-based
      rowNum: parseInt(match[2], 10),
      raw: clean
    };
  }

  // Expand range like "B2:E2" into array of cell ids
  function expandRange(rangeStr) {
    const parts = rangeStr.replace(/\$/g, '').toUpperCase().split(':');
    if (parts.length !== 2) return [];
    const start = parseCellId(parts[0]);
    const end = parseCellId(parts[1]);
    if (!start || !end) return [];

    const minCol = Math.min(start.col, end.col);
    const maxCol = Math.max(start.col, end.col);
    const minRow = Math.min(start.row, end.row);
    const maxRow = Math.max(start.row, end.row);

    const cells = [];
    for (let r = minRow; r <= maxRow; r++) {
      for (let c = minCol; c <= maxCol; c++) {
        cells.push(`${idxToCol(c)}${r + 1}`);
      }
    }
    return cells;
  }

  // Tokenizer untuk Pewarnaan Bedah Rumus & Evaluasi
  function tokenize(formulaStr) {
    if (!formulaStr) return [];
    let str = formulaStr.trim();
    const tokens = [];
    let i = 0;

    while (i < str.length) {
      const ch = str[i];

      // Whitespace
      if (/\s/.test(ch)) {
        i++;
        continue;
      }

      // Leading Equals
      if (ch === '=' && i === 0) {
        tokens.push({ type: 'EQUALS', value: '=', colorClass: 'token-equals' });
        i++;
        continue;
      }

      // Separators ; or ,
      if (ch === ';' || ch === ',') {
        tokens.push({ type: 'SEPARATOR', value: ch, colorClass: 'token-sep' });
        i++;
        continue;
      }

      // Parentheses
      if (ch === '(' || ch === ')') {
        tokens.push({ type: 'PAREN', value: ch, colorClass: 'token-paren' });
        i++;
        continue;
      }

      // Comparison / Arithmetic operators: >=, <=, <>, >, <, =, +, -, *, /
      if (str.substr(i, 2) === '>=' || str.substr(i, 2) === '<=' || str.substr(i, 2) === '<>') {
        tokens.push({ type: 'OPERATOR', value: str.substr(i, 2), colorClass: 'token-operator' });
        i += 2;
        continue;
      }
      if (['>', '<', '+', '-', '*', '/', '%', '='].includes(ch)) {
        tokens.push({ type: 'OPERATOR', value: ch, colorClass: 'token-operator' });
        i++;
        continue;
      }

      // String literal "..." or '...'
      if (ch === '"' || ch === "'") {
        const quote = ch;
        let s = '';
        i++;
        while (i < str.length && str[i] !== quote) {
          s += str[i];
          i++;
        }
        if (i < str.length) i++; // close quote
        tokens.push({ type: 'STRING', value: s, raw: `${quote}${s}${quote}`, colorClass: 'token-string' });
        continue;
      }

      // Numbers
      if (/[0-9]/.test(ch)) {
        let numStr = '';
        while (i < str.length && /[0-9.]/.test(str[i])) {
          numStr += str[i];
          i++;
        }
        tokens.push({ type: 'NUMBER', value: parseFloat(numStr), raw: numStr, colorClass: 'token-number' });
        continue;
      }

      // Words (Functions, Cell references, Ranges, or text)
      if (/[A-Za-z$]/.test(ch)) {
        let word = '';
        while (i < str.length && /[A-Za-z0-9_$:.]/.test(str[i])) {
          word += str[i];
          i++;
        }

        const upperWord = word.toUpperCase();

        // Check if Range (e.g. B2:E2)
        if (word.includes(':')) {
          tokens.push({ type: 'RANGE', value: upperWord, colorClass: 'token-range' });
          continue;
        }

        // Check if Function
        const knownFuncs = ['SUM', 'AVERAGE', 'MAX', 'MIN', 'COUNT', 'COUNTA', 'IF', 'COUNTIF'];
        if (knownFuncs.includes(upperWord)) {
          tokens.push({ type: 'FUNCTION', value: upperWord, colorClass: 'token-function' });
          continue;
        }

        // Check if single cell reference (e.g. B2, $F$2)
        if (/^\$?[A-Z]+\$?[0-9]+$/i.test(word)) {
          tokens.push({ type: 'CELL', value: upperWord, colorClass: 'token-cell' });
          continue;
        }

        // General identifier / text
        tokens.push({ type: 'IDENTIFIER', value: word, colorClass: 'token-identifier' });
        continue;
      }

      // Fallback
      tokens.push({ type: 'UNKNOWN', value: ch, colorClass: 'token-unknown' });
      i++;
    }

    return tokens;
  }

  // Get cell value from grid matrix or dictionary
  function getCellValue(tableData, cellId) {
    if (!tableData) return 0;
    const parsed = parseCellId(cellId);
    if (!parsed) return 0;

    // tableData can be object like { 'B2': 12, 'C2': 9 } or 2D array
    if (tableData.cells && tableData.cells[parsed.raw]) {
      return tableData.cells[parsed.raw];
    }
    if (tableData[parsed.raw] !== undefined) {
      return tableData[parsed.raw];
    }

    // If 2D array grid (rows x cols)
    if (Array.isArray(tableData.grid)) {
      const row = tableData.grid[parsed.row];
      if (row && row[parsed.col] !== undefined) {
        return row[parsed.col];
      }
    }

    return 0;
  }

  // Evaluator
  function evaluate(formulaStr, tableData) {
    if (!formulaStr || typeof formulaStr !== 'string') {
      return { success: false, error: 'Rumus kosong', value: null };
    }

    let input = formulaStr.trim();
    if (!input.startsWith('=')) {
      return { success: false, error: 'E1: Tidak diawali =', value: null };
    }

    const expr = input.substring(1).trim();

    // Check known functions
    const funcMatch = expr.match(/^([A-Za-z]+)\s*\((.*)\)$/s);
    if (funcMatch) {
      const funcName = funcMatch[1].toUpperCase();
      const rawArgs = funcMatch[2].trim();

      // Split arguments respecting quotes and parentheses
      const args = splitArgs(rawArgs);

      switch (funcName) {
        case 'SUM': {
          const vals = resolveValues(args, tableData);
          const total = vals.reduce((acc, cur) => acc + (parseFloat(cur) || 0), 0);
          return { success: true, value: total, func: 'SUM', values: vals };
        }
        case 'AVERAGE': {
          const vals = resolveValues(args, tableData).map(v => parseFloat(v) || 0);
          if (vals.length === 0) return { success: true, value: 0 };
          const sum = vals.reduce((a, b) => a + b, 0);
          return { success: true, value: Number((sum / vals.length).toFixed(2)), func: 'AVERAGE', values: vals };
        }
        case 'MAX': {
          const vals = resolveValues(args, tableData).map(v => parseFloat(v) || 0);
          return { success: true, value: vals.length ? Math.max(...vals) : 0, func: 'MAX' };
        }
        case 'MIN': {
          const vals = resolveValues(args, tableData).map(v => parseFloat(v) || 0);
          return { success: true, value: vals.length ? Math.min(...vals) : 0, func: 'MIN' };
        }
        case 'COUNT': {
          const vals = resolveValues(args, tableData);
          const count = vals.filter(v => typeof v === 'number' || (!isNaN(v) && v !== '')).length;
          return { success: true, value: count, func: 'COUNT' };
        }
        case 'COUNTA': {
          const vals = resolveValues(args, tableData);
          const count = vals.filter(v => v !== null && v !== undefined && v !== '').length;
          return { success: true, value: count, func: 'COUNTA' };
        }
        case 'COUNTIF': {
          if (args.length < 2) {
            return { success: false, error: 'COUNTIF butuh 2 argumen: rentang dan kriteria', value: null };
          }
          const vals = resolveValues([args[0]], tableData);
          const rawCrit = args[1].trim();
          const cleanCrit = rawCrit.replace(/^["']|["']$/g, '');
          const count = vals.filter(val => checkCriteria(val, cleanCrit)).length;
          return { success: true, value: count, func: 'COUNTIF' };
        }
        case 'IF': {
          if (args.length < 2) {
            return { success: false, error: 'Fungsi IF butuh minimal 2 argumen: uji_logika, nilai_jika_benar', value: null };
          }
          const condExpr = args[0].trim();
          const trueVal = cleanQuote(args[1].trim());
          const falseVal = args.length >= 3 ? cleanQuote(args[2].trim()) : false;

          const condResult = evaluateCondition(condExpr, tableData);
          return {
            success: true,
            value: condResult ? trueVal : falseVal,
            func: 'IF',
            conditionResult: condResult
          };
        }
        default:
          return { success: false, error: `Fungsi ${funcName} belum didukung`, value: null };
      }
    }

    // Direct arithmetic or cell evaluation (e.g. =B2+C2 or =F2>=40)
    try {
      const evalResult = evaluateSimpleExpr(expr, tableData);
      return { success: true, value: evalResult };
    } catch (e) {
      return { success: false, error: e.message, value: null };
    }
  }

  // Split function arguments by ; or , (ignoring inside quotes/parentheses)
  function splitArgs(argStr) {
    const result = [];
    let cur = '';
    let inQuote = false;
    let quoteChar = '';
    let parenDepth = 0;

    for (let i = 0; i < argStr.length; i++) {
      const ch = argStr[i];
      if ((ch === '"' || ch === "'") && parenDepth === 0) {
        if (!inQuote) {
          inQuote = true;
          quoteChar = ch;
        } else if (quoteChar === ch) {
          inQuote = false;
        }
        cur += ch;
      } else if (ch === '(') {
        parenDepth++;
        cur += ch;
      } else if (ch === ')') {
        parenDepth = Math.max(0, parenDepth - 1);
        cur += ch;
      } else if ((ch === ';' || ch === ',') && !inQuote && parenDepth === 0) {
        result.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    if (cur.trim().length > 0) {
      result.push(cur.trim());
    }
    return result;
  }

  // Resolve values for arguments (ranges, cell refs, constants)
  function resolveValues(args, tableData) {
    const values = [];
    for (const arg of args) {
      const clean = arg.trim();
      if (clean.includes(':')) {
        const cellList = expandRange(clean);
        for (const c of cellList) {
          values.push(getCellValue(tableData, c));
        }
      } else if (/^\$?[A-Z]+\$?[0-9]+$/i.test(clean)) {
        values.push(getCellValue(tableData, clean));
      } else if (!isNaN(clean)) {
        values.push(parseFloat(clean));
      } else {
        // String or other
        values.push(clean.replace(/^["']|["']$/g, ''));
      }
    }
    return values;
  }

  function cleanQuote(str) {
    return str.replace(/^["']|["']$/g, '');
  }

  // Evaluate simple condition like "F2>=40" or "A2='Kertas'"
  function evaluateCondition(condStr, tableData) {
    const ops = ['>=', '<=', '<>', '>', '<', '='];
    for (const op of ops) {
      const idx = condStr.indexOf(op);
      if (idx !== -1) {
        const left = condStr.substring(0, idx).trim();
        const right = condStr.substring(idx + op.length).trim();

        let lVal = resolveSingleVal(left, tableData);
        let rVal = resolveSingleVal(right, tableData);

        // Normalize numeric comparison if possible
        const lNum = parseFloat(lVal);
        const rNum = parseFloat(rVal);
        const bothNum = !isNaN(lNum) && !isNaN(rNum);

        if (bothNum) {
          lVal = lNum;
          rVal = rNum;
        } else {
          lVal = String(lVal).toLowerCase();
          rVal = String(rVal).toLowerCase();
        }

        switch (op) {
          case '>=': return lVal >= rVal;
          case '<=': return lVal <= rVal;
          case '>':  return lVal > rVal;
          case '<':  return lVal < rVal;
          case '=':  return lVal === rVal;
          case '<>': return lVal !== rVal;
        }
      }
    }
    // boolean check
    const single = resolveSingleVal(condStr, tableData);
    return Boolean(single);
  }

  function checkCriteria(val, criteria) {
    const critStr = String(criteria).trim();
    const ops = ['>=', '<=', '<>', '>', '<', '='];
    for (const op of ops) {
      if (critStr.startsWith(op)) {
        const rest = critStr.substring(op.length).trim();
        const targetNum = parseFloat(rest);
        const valNum = parseFloat(val);
        if (!isNaN(targetNum) && !isNaN(valNum)) {
          if (op === '>=') return valNum >= targetNum;
          if (op === '<=') return valNum <= targetNum;
          if (op === '>') return valNum > targetNum;
          if (op === '<') return valNum < targetNum;
          if (op === '=') return valNum === targetNum;
          if (op === '<>') return valNum !== targetNum;
        }
      }
    }
    return String(val).toLowerCase() === critStr.toLowerCase();
  }

  function resolveSingleVal(token, tableData) {
    const t = token.trim();
    if (/^\$?[A-Z]+\$?[0-9]+$/i.test(t)) {
      return getCellValue(tableData, t);
    }
    if (!isNaN(t)) {
      return parseFloat(t);
    }
    return cleanQuote(t);
  }

  function evaluateSimpleExpr(expr, tableData) {
    // Replace cell references with their numeric/string values
    const replaced = expr.replace(/\$?[A-Z]+\$?[0-9]+/gi, match => {
      const v = getCellValue(tableData, match);
      return typeof v === 'number' ? v : `"${v}"`;
    });
    // Safe arithmetic evaluation
    if (/^[0-9+\-*/%().\s]+$/.test(replaced)) {
      return Function(`"use strict"; return (${replaced})`)();
    }
    return replaced;
  }

  // ==========================================
  // KLASIFIKASI KESALAHAN RUMUS (E1 - E6)
  // Sesuai Tabel 4.3 Proposal RuangRumus
  // ==========================================
  const ERROR_DEFINITIONS = {
    E1: {
      code: 'E1',
      title: 'Rumus Belum Diawali Tanda =',
      message: 'Belum tepat. Rumus spreadsheet harus selalu diawali tanda sama dengan (=). Tambahkan = di bagian paling depan.',
      badgeEligible: true,
      hints: [
        'Petunjuk 1: Perhatikan karakter paling awal dalam menulis rumus lembar kerja.',
        'Petunjuk 2: Selalu gunakan simbol "=" agar program tahu ini adalah rumus, bukan teks biasa.',
        'Petunjuk 3: Tambahkan tanda "=" persis di awal, contoh: =SUM(...)'
      ]
    },
    E2: {
      code: 'E2',
      title: 'Pemisah Rentang Keliru (Koma vs Titik Dua)',
      message: 'Belum tepat. Tanda koma (,) hanya memisahkan dua sel tersendiri. Untuk menghitung rentang bersambung dari sel awal ke sel akhir, gunakan tanda titik dua (:).',
      badgeEligible: true,
      hints: [
        'Petunjuk 1: Perhatikan tanda baca pemisah antara sel awal dan sel akhir.',
        'Petunjuk 2: Simbol rentang adalah titik dua (:) yang berarti "dari sel ini sampai sel itu".',
        'Petunjuk 3: Ganti tanda koma (,) menjadi titik dua (:), misalnya B2:E2.'
      ]
    },
    E3: {
      code: 'E3',
      title: 'Rentang Sel Kurang atau Lebih',
      message: 'Rentangmu kurang atau melebihi sel yang diminta. Periksa kembali sel pertama dan sel terakhir pada baris/kolom tabel.',
      badgeEligible: true,
      hints: [
        'Petunjuk 1: Cek kolom pertama data dan kolom terakhir data yang ingin dihitung.',
        'Petunjuk 2: Periksa kembali huruf kolom terakhir (misal apakah sampai D atau E).',
        'Petunjuk 3: Pastikan rentang mencakup semua hari/item dari kolom awal sampai kolom akhir.'
      ]
    },
    E4: {
      code: 'E4',
      title: 'Target Baris atau Kolom Keliru',
      message: 'Baris atau kolom yang kamu hitung belum tepat. Perhatikan label baris atau judul kolom yang diminta pada soal.',
      badgeEligible: true,
      hints: [
        'Petunjuk 1: Cek nomor baris tempat data yang ditanyakan berada.',
        'Petunjuk 2: Jangan sampai menjumlahkan baris lain (misalnya baris Plastik padahal yang diminta Kertas).',
        'Petunjuk 3: Sesuaikan angka baris pada rumus dengan baris data pada tabel.'
      ]
    },
    E5: {
      code: 'E5',
      title: 'Mengetik Angka Tetap (Bukan Rumus)',
      message: 'Angkanya benar, tetapi kamu mengetik nilai langsung secara manual. Gunakan rumus agar jika data di tabel diubah, hasilnya ikut berubah otomatis!',
      badgeEligible: true,
      hints: [
        'Petunjuk 1: Spreadsheet dibuat agar menghitung otomatis, bukan dihitung di luar lalu diketik angkanya.',
        'Petunjuk 2: Tulis fungsi atau rumus yang merujuk ke alamat sel di tabel.',
        'Petunjuk 3: Gunakan fungsi seperti =SUM(...) dengan alamat rentang selnya.'
      ]
    },
    E6: {
      code: 'E6',
      title: 'Sintaks atau Tanda Kurung Tidak Lengkap',
      message: 'Periksa kembali penulisan tanda kurung, pemisah tanda kutip teks, atau ejaan nama fungsimu.',
      badgeEligible: true,
      hints: [
        'Petunjuk 1: Pastikan setiap kurung buka "(" memiliki pasangan kurung tutup ")".',
        'Petunjuk 2: Teks di dalam fungsi IF atau COUNTIF harus diapit tanda petik ganda (").',
        'Petunjuk 3: Cek ejaan nama fungsi seperti SUM, AVERAGE, IF, atau COUNTIF.'
      ]
    }
  };

  /**
   * Mengklasifikasikan kesalahan pengetikan siswa
   * @param {string} studentInput - Input mentah dari siswa
   * @param {string} expectedFormula - Rumus acuan yang diharapkan
   * @param {object} context - { tableData, expectedValue, targetCell, currentAttempt }
   */
  function classifyError(studentInput, expectedFormula, context = {}) {
    if (!studentInput || studentInput.trim() === '') {
      return {
        isCorrect: false,
        errorCode: 'EMPTY',
        title: 'Input Masih Kosong',
        message: 'Ketikkan rumusmu terlebih dahulu sebelum menekan tombol Periksa.',
        hints: ['Mulailah dengan mengetik tanda sama dengan (=)']
      };
    }

    const raw = studentInput.trim();
    const cleanRaw = raw.toUpperCase().replace(/\s+/g, '');
    const cleanExpected = (expectedFormula || '').toUpperCase().replace(/\s+/g, '');

    // Evaluasi rumus siswa & referensi
    const evalStudent = evaluate(raw, context.tableData || {});
    const evalExpected = evaluate(expectedFormula, context.tableData || {});

    // 1. Cek Error Khusus sebelum menganggap benar jika hanya nilai yang kebetulan sama:
    // CEK E1: Lupa diawali tanda "="
    if (!raw.startsWith('=')) {
      // CEK E5: Siswa mengetik angka tetap hasil kalkulasi (bukan rumus)
      const numericInput = parseFloat(raw.replace(/,/g, '.').replace(/[^\d.-]/g, ''));
      if (!isNaN(numericInput) && evalExpected.success && numericInput === parseFloat(evalExpected.value)) {
        return {
          isCorrect: false,
          errorCode: 'E5',
          ...ERROR_DEFINITIONS.E5,
          studentInput: raw
        };
      }

      const startsWithFunc = /^(SUM|AVERAGE|MAX|MIN|COUNT|IF|COUNTIF|[A-Z]+[0-9]+)/i.test(raw);
      if (startsWithFunc) {
        return {
          isCorrect: false,
          errorCode: 'E1',
          ...ERROR_DEFINITIONS.E1,
          studentInput: raw
        };
      }
    }

    // CEK E2: Menggunakan koma alih-alih titik dua untuk rentang
    // Misal: =SUM(B2,E2) padahal seharusnya =SUM(B2:E2)
    const commaRangeMatch = cleanRaw.match(/^=([A-Z]+)\(([A-Z][0-9]+),([A-Z][0-9]+)\)$/i);
    const expectedColonMatch = cleanExpected.match(/^=([A-Z]+)\(([A-Z][0-9]+):([A-Z][0-9]+)\)$/i);
    if (commaRangeMatch && expectedColonMatch) {
      if (commaRangeMatch[2] === expectedColonMatch[2] && commaRangeMatch[3] === expectedColonMatch[3]) {
        return {
          isCorrect: false,
          errorCode: 'E2',
          ...ERROR_DEFINITIONS.E2,
          studentInput: raw
        };
      }
    }

    // CEK E3 & E4: Rentang kurang/lebih atau salah baris
    const studentRangeMatch = cleanRaw.match(/([A-Z]+)([0-9]+):([A-Z]+)([0-9]+)/);
    const expectedRangeMatch = cleanExpected.match(/([A-Z]+)([0-9]+):([A-Z]+)([0-9]+)/);

    if (studentRangeMatch && expectedRangeMatch) {
      const sStartCol = studentRangeMatch[1];
      const sStartRow = studentRangeMatch[2];
      const sEndCol = studentRangeMatch[3];
      const sEndRow = studentRangeMatch[4];

      const eStartCol = expectedRangeMatch[1];
      const eStartRow = expectedRangeMatch[2];
      const eEndCol = expectedRangeMatch[3];
      const eEndRow = expectedRangeMatch[4];

      // Baris salah (E4)
      if (sStartRow !== eStartRow || sEndRow !== eEndRow) {
        return {
          isCorrect: false,
          errorCode: 'E4',
          ...ERROR_DEFINITIONS.E4,
          studentInput: raw,
          detail: `Kamu memilih baris ${sStartRow}, sedangkan data yang ditanyakan berada di baris ${eStartRow}.`
        };
      }

      // Kolom kurang atau lebih satu sel (E3)
      if (sStartCol === eStartCol && sEndCol !== eEndCol) {
        return {
          isCorrect: false,
          errorCode: 'E3',
          ...ERROR_DEFINITIONS.E3,
          studentInput: raw,
          detail: `Rentangmu berakhir di kolom ${sEndCol}, seharusnya sampai kolom ${eEndCol}.`
        };
      }
    }

    // CEK E6: Kurung tidak seimbang atau sintaks rusak
    const openParens = (raw.match(/\(/g) || []).length;
    const closeParens = (raw.match(/\)/g) || []).length;
    if (openParens !== closeParens) {
      return {
        isCorrect: false,
        errorCode: 'E6',
        ...ERROR_DEFINITIONS.E6,
        studentInput: raw,
        detail: `Kurung buka (${openParens}) tidak sama dengan kurung tutup (${closeParens}).`
      };
    }

    // Cek typo nama fungsi
    const funcMatch = cleanRaw.match(/^=([A-Z]+)\(/);
    if (funcMatch) {
      const typedFunc = funcMatch[1];
      const validFuncs = ['SUM', 'AVERAGE', 'MAX', 'MIN', 'COUNT', 'COUNTA', 'IF', 'COUNTIF'];
      if (!validFuncs.includes(typedFunc)) {
        return {
          isCorrect: false,
          errorCode: 'E6',
          ...ERROR_DEFINITIONS.E6,
          studentInput: raw,
          detail: `Fungsi "${typedFunc}" tidak dikenali. Mungkin maksudmu ${findClosestFunc(typedFunc)}?`
        };
      }
    }

    // Cek Kesamaan Tepat (atau ekuivalen argumen yang sah)
    const normalizedExpected = cleanExpected.replace(/;/g, ',');
    const normalizedRaw = cleanRaw.replace(/;/g, ',');

    const isValueMatch = evalStudent.success && evalExpected.success &&
      evalStudent.value !== null && evalExpected.value !== null &&
      (String(evalStudent.value).trim().toLowerCase() === String(evalExpected.value).trim().toLowerCase());

    if (normalizedRaw === normalizedExpected || (isValueMatch && raw.startsWith('=') && !studentRangeMatch)) {
      return {
        isCorrect: true,
        errorCode: null,
        title: 'Hebat, Jawaban Benar!',
        message: 'Rumusmu tepat dan berhasil menghitung data dengan benar.',
        evaluatedValue: evalStudent.value
      };
    }

    // Fallback general error
    return {
      isCorrect: false,
      errorCode: 'GENERAL',
      title: 'Rumus Belum Tepat',
      message: 'Rumus yang kamu masukkan belum menghasilkan nilai yang diharapkan. Perhatikan kembali petunjuk dan tabel data.',
      hints: [
        'Petunjuk 1: Perhatikan tabel dan pertanyaan dengan teliti.',
        'Petunjuk 2: Cocokkan fungsi dan argumen yang kamu gunakan.',
        'Petunjuk 3: Lihat format rumus yang diharapkan pada materi Amati.'
      ],
      studentInput: raw
    };
  }

  function findClosestFunc(typo) {
    const list = ['SUM', 'AVERAGE', 'MAX', 'MIN', 'COUNT', 'IF', 'COUNTIF'];
    let best = list[0];
    let minDiff = 999;
    for (const f of list) {
      const diff = levenshtein(typo, f);
      if (diff < minDiff) {
        minDiff = diff;
        best = f;
      }
    }
    return best;
  }

  function levenshtein(a, b) {
    const matrix = [];
    for (let i = 0; i <= b.length; i++) matrix[i] = [i];
    for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
    for (let i = 1; i <= b.length; i++) {
      for (let j = 1; j <= a.length; j++) {
        if (b.charAt(i - 1) === a.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    return matrix[b.length][a.length];
  }

  return {
    tokenize,
    evaluate,
    classifyError,
    expandRange,
    parseCellId,
    getCellValue,
    colToIdx,
    idxToCol,
    ERROR_DEFINITIONS
  };
})();

// Export untuk browser window dan unit test Node.js
if (typeof module !== 'undefined' && module.exports) {
  module.exports = FormulaEngine;
} else if (typeof window !== 'undefined') {
  window.FormulaEngine = FormulaEngine;
}
