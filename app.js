(() => {
  'use strict';

  // =========================================================================
  // 1. ISOLATED STORAGE NAMESPACE (Safe for multi-app GitHub Pages origin)
  // =========================================================================
  const STORAGE_PREFIX = 'ww_quiz_app_v2_';
  const CACHE_PREFIX = 'ww-quiz-offline-';

  const KEYS = {
    lang: STORAGE_PREFIX + 'lang',
    theme: STORAGE_PREFIX + 'theme',
    sound: STORAGE_PREFIX + 'sound',
    haptics: STORAGE_PREFIX + 'haptics',
    wakeLock: STORAGE_PREFIX + 'wake_lock',
    reloadGuard: STORAGE_PREFIX + 'reload_guard',
    customSets: STORAGE_PREFIX + 'custom_sets',
    usedQuestions: STORAGE_PREFIX + 'used_questions',
    readHistory: STORAGE_PREFIX + 'read_history',
    scoreboard: STORAGE_PREFIX + 'scoreboard',
    savedPlayers: STORAGE_PREFIX + 'saved_players',
    activeGame: STORAGE_PREFIX + 'active_game',
    setupSets: STORAGE_PREFIX + 'setup_sets',
    setupRounds: STORAGE_PREFIX + 'setup_rounds',
    timerMode: STORAGE_PREFIX + 'timer_mode',
    timerDuration: STORAGE_PREFIX + 'timer_duration',
    reinstalledFlag: STORAGE_PREFIX + 'reinstalled_ok',
    migratedFlag: STORAGE_PREFIX + 'migrated_v1'
  };

  function safeGet(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : raw;
    } catch {
      return fallback;
    }
  }

  function safeGetJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return fallback;
      const parsed = JSON.parse(raw);
      return parsed === null ? fallback : parsed;
    } catch {
      return fallback;
    }
  }

  function safeSet(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Storage quota or private mode
    }
  }

  function safeSetJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage quota or private mode
    }
  }

  function safeRemove(key) {
    try {
      localStorage.removeItem(key);
    } catch {
      // ignore
    }
  }

  // Non-destructive one-time migration from legacy v1 keys (never clears other apps!)
  function migrateLegacyKeys() {
    if (safeGet(KEYS.migratedFlag, '') === '1') return;
    const legacyMap = [
      ['wits_wagers_theme', KEYS.theme],
      ['wits_wagers_sound', KEYS.sound],
      ['wits_wagers_custom_sets', KEYS.customSets],
      ['wits_wagers_used_questions', KEYS.usedQuestions],
      ['wits_wagers_read_history', KEYS.readHistory],
      ['wits_wagers_scoreboard', KEYS.scoreboard],
      ['wits_wagers_active_game', KEYS.activeGame],
      ['wits_wagers_setup_sets', KEYS.setupSets],
      ['wits_wagers_setup_rounds', KEYS.setupRounds],
      ['wits_wagers_timer_mode', KEYS.timerMode],
      ['wits_wagers_timer_duration', KEYS.timerDuration]
    ];
    legacyMap.forEach(([oldKey, newKey]) => {
      if (safeGet(newKey, null) === null) {
        const oldVal = safeGet(oldKey, null);
        if (oldVal !== null) safeSet(newKey, oldVal);
      }
    });
    safeSet(KEYS.migratedFlag, '1');
  }
  migrateLegacyKeys();

  // =========================================================================
  // 2. BILINGUAL I18N (RU / EN)
  // =========================================================================
  const I18N = {
    ru: {
      homeSubtitle: 'Викторина чисел и ставок для компании — работает полностью оффлайн',
      savedGameBadge: 'Незавершённая партия',
      btnContinue: 'Продолжить',
      btnNewShort: 'Новая',
      btnStartGame: 'Начать игру',
      navDecks: 'Колоды',
      navScores: 'Счёт',
      navRules: 'Правила',
      step1Of2: 'Шаг 1 из 2',
      step2Of2: 'Шаг 2 из 2',
      chooseDecksTitle: 'Выберите колоды',
      setupParamsTitle: 'Раунды и таймер',
      btnLibrary: 'Библиотека',
      btnNext: 'Далее',
      btnPrev: 'Назад',
      roundsLabel: 'Количество раундов',
      roundsFast: 'Быстрая',
      roundsClassic: 'Классика',
      roundsLong: 'Марафон',
      timerDefaultLabel: 'Таймер раунда',
      btnPlayers: 'Игроки',
      btnLaunchGame: 'Начать партию',
      modeThink: 'Догадка',
      modeBet: 'Ставки',
      btnTimerStart: 'Старт',
      btnTimerPause: 'Пауза',
      correctAnswerLabel: 'Правильный ответ',
      btnReveal: 'Показать ответ',
      btnPoints: 'Очки',
      btnNextRound: 'Следующий раунд',
      btnFinishGame: 'Подвести итоги',
      resultsTitle: 'Партия завершена!',
      resultsSub: 'Итоговое положение игроков',
      btnToHome: 'На главную',
      btnPlayAgain: 'Новая партия',
      exitModalTitle: 'Главное меню',
      btnGoHome: 'На главную',
      btnDeleteActiveGame: 'Удалить текущую партию',
      btnStay: 'Остаться',
      settingsTitle: 'Настройки',
      setWakeLockTitle: 'Не выключать экран',
      setWakeLockDesc: 'Держать экран всегда включённым во время игры',
      wakeLockActive: 'Экран не погаснет, пока открыто приложение',
      wakeLockUnsupported: 'Браузер не поддерживает блокировку сна экрана',
      setReloadGuardTitle: 'Защита от перезагрузки',
      setReloadGuardDesc: 'Предупреждать при закрытии и сохранять каждый шаг',
      appPageTitle: 'Wits & Wagers — Оффлайн Викторина',
      setSoundTitle: 'Звуковые эффекты',
      setSoundDesc: 'Таймер, нажатия и открытие ответа',
      setHapticsTitle: 'Тактильная отдача',
      setHapticsDesc: 'Виброотклик при нажатиях, таймере и ответах',
      hapticsIosDesc: 'Taptic Engine при нажатиях и ответах (iPhone)',
      hapticsUnsupported: 'Виброотклик работает на мобильных устройствах',
      setThemeTitle: 'Тема оформления',
      setThemeDesc: 'Тёмная или светлая палитра',
      themeDark: 'Тёмная',
      themeLight: 'Светлая',
      pwaInstallTitle: 'Установка на устройство (Оффлайн)',
      pwaInstallDesc: 'Работает без интернета как отдельное приложение',
      pwaInstalledDesc: 'Приложение установлено и работает автономно без интернета',
      btnInstallApp: 'Установить на устройство',
      btnIosGuide: 'Как установить на iPhone / Safari',
      iosGuideHtml:
        '<strong>На iPhone / iPad (Safari):</strong><br>1. Нажмите кнопку <strong>«Поделиться»</strong> (квадрат со стрелкой вверх) внизу экрана.<br>2. Выберите <strong>«На экран „Домой“»</strong> и нажмите <strong>«Добавить»</strong>.<br>3. После первого открытия игра работает полностью без интернета.',
      genericInstallGuideHtml:
        '<strong>Установка в браузере:</strong><br>Откройте меню браузера и выберите <strong>«Установить приложение»</strong> или <strong>«Добавить на главный экран»</strong>.',
      reinstallTitle: 'Переустановить приложение',
      reinstallDesc: 'Обновляет оффлайн-кэш только этой игры. Статус партии, очки, колоды и другие ваши приложения на GitHub Pages не пострадают.',
      btnReinstallApp: 'Переустановить с сохранением игры',
      scoreboardTitle: 'Табло счёта',
      btnReset: 'Сброс',
      playerPlaceholder: 'Имя игрока или команды...',
      btnAdd: 'Добавить',
      savedPlayersLabel: 'Сохранённые игроки (нажмите, чтобы добавить):',
      toastPlayerExists: 'Этот игрок уже на табло',
      decksModalTitle: 'Библиотека колод',
      tabDecks: 'Колоды',
      tabHistory: 'Пройденные',
      tabImport: 'Импорт',
      btnResetHistory: 'Сбросить историю',
      searchPlaceholder: 'Поиск по вопросам и ответам...',
      deckNamePlaceholder: 'Название колоды...',
      deckDataPlaceholder: 'Вставьте JSON или текст колоды...',
      btnTemplate: 'Шаблон',
      btnImportDeck: 'Импортировать',
      rulesTitle: 'Правила игры',
      timerTuneTitle: 'Длительность таймера',
      btnCancel: 'Отмена',
      btnDelete: 'Удалить',
      btnConfirm: 'Подтвердить',
      secUnit: 'с',
      defaultDeckName: 'Базовая колода',
      customDeckFallback: 'Своя колода',
      builtinLabel: 'Встроенная',
      roundOf: (cur, tot) => `Раунд ${cur} из ${tot}`,
      questionCardMeta: (qNum, cardId) => `Вопрос ${qNum} · Карта #${cardId}`,
      sourcePrefix: 'Источник: ',
      remainingInDeck: (rem, tot) => `Новых в колоде: ${rem} из ${tot}`,
      savedMicro: 'Сохранено',
      timerLimitHint: (sec) => `Лимит: ${sec}с · изменить`,
      homeStatsText: (read, total) => `Пройдено <strong>${read}</strong> из ${total} вопросов`,
      poolSummary: (cards) => `${cards} карт`,
      setupReadyTitle: (decks, questions) => `Колод: ${decks} · Вопросов: ${questions}`,
      setupReadyPlayers: (n) => `Игроков на табло: ${n}`,
      deckMetaLine: (cards, rem, tot) => `${cards} карт · осталось ${rem} из ${tot}`,
      globalReadStat: (read, tot) => `Пройдено: ${read} из ${tot}`,
      noPlayersMsg: 'Игроков пока нет. Добавьте первого участника выше.',
      noResultsPlayersMsg: 'Игроки не добавлены. Вы можете открыть «Счёт» в любой момент.',
      noHistoryMsg: 'Пока нет пройденных вопросов. Сыгранные вопросы сохраняются здесь автоматически.',
      noSearchMsg: 'По запросу ничего не найдено.',
      exitGameMsg: 'Текущая партия автоматически сохранена — вы сможете продолжить с этого же раунда.',
      exitSetupMsg: 'Вернуться на главный экран?',
      exitHomeMsg: 'Вы на главном экране. Все сохранения и пройденные вопросы надёжно хранятся на устройстве.',
      confirmDeleteGameTitle: 'Удалить текущую партию?',
      confirmDeleteGameText: 'Прогресс незавершённой партии будет удалён. Пройденные вопросы и очки игроков сохранятся.',
      confirmResetScoresTitle: 'Сбросить очки?',
      confirmResetScoresText: 'Счёт всех игроков станет равен 0.',
      confirmClearHistoryTitle: 'Сбросить пройденные вопросы?',
      confirmClearHistoryText: 'Все вопросы во всех колодах снова смогут выпадать в партиях.',
      confirmDeleteDeckTitle: 'Удалить колоду?',
      confirmDeleteDeckText: 'Эта пользовательская колода будет удалена с устройства.',
      confirmReinstallTitle: 'Переустановить приложение?',
      confirmReinstallText: 'Кэш приложения обновится, а текущая партия, очки, колоды и пройденные вопросы останутся в сохранности.',
      toastNeedDeck: 'Нужно выбрать хотя бы одну колоду',
      toastGameDeleted: 'Незавершённая партия удалена',
      toastCardRedrawn: 'Выпал другой вопрос',
      toastDeckReshuffled: 'Колода полностью пройдена — перемешано заново!',
      toastHistoryCleared: 'История вопросов очищена',
      toastDeckImported: 'Колода импортирована!',
      toastDeckDeleted: 'Колода удалена',
      toastImportEmpty: 'Вставьте JSON или текст колоды',
      toastImportJsonErr: 'Ошибка формата JSON',
      toastImportNoCards: 'Не удалось распознать карточки',
      toastReinstalled: 'Приложение обновлено, все сохранения на месте!',
      toastInstalled: 'Приложение установлено на устройство!',
      toastWakeLockOn: 'Экран не будет выключаться',
      toastWakeLockOff: 'Блокировка выключения экрана снята',
      toastSoundOn: 'Звук включён',
      toastSoundOff: 'Звук выключен',
      toastHapticsOn: 'Тактильная отдача включена',
      toastHapticsOff: 'Тактильная отдача выключена',
      rulesSteps: [
        {
          title: '1. Вопрос и догадка (30 секунд)',
          text: 'Ведущий зачитывает вопрос. Все ответы — это числа! Каждый игрок тайно записывает свою догадку и кладёт карточку рубашкой вверх.',
          bullets: []
        },
        {
          title: '2. Раскладка и ставки (30 секунд)',
          text: 'Все догадки выкладываются по возрастанию слева направо. Игроки ставят фишки на числа, которые, по их мнению, ближе всего к истине, не превышая её:',
          bullets: [
            'Меньше минимального ответа — выплата 2 к 1',
            'Крайние ответы — 3 к 1, 4 к 1 или 5 к 1',
            'Средние (медианные) ответы — 2 к 1 или 1 к 1'
          ]
        },
        {
          title: '3. Открытие ответа («Блэкджек»)',
          text: 'Ведущий нажимает «Показать ответ». Побеждает самая близкая догадка, которая НЕ превышает правильный ответ.',
          bullets: [
            'Автор лучшей догадки получает бонусный чип',
            'Все ставки на победный сектор умножаются по коэффициенту'
          ]
        },
        {
          title: '4. Финальный раунд (All-In)',
          text: 'В последнем раунде можно поставить абсолютно все накопленные фишки! Побеждает игрок или команда с наибольшим счётом.',
          bullets: []
        }
      ]
    },
    en: {
      homeSubtitle: 'Offline numeric trivia & wagering party game for friends',
      savedGameBadge: 'Active Game Saved',
      btnContinue: 'Continue',
      btnNewShort: 'New',
      btnStartGame: 'Start Game',
      navDecks: 'Decks',
      navScores: 'Scores',
      navRules: 'Rules',
      step1Of2: 'Step 1 of 2',
      step2Of2: 'Step 2 of 2',
      chooseDecksTitle: 'Select Decks',
      setupParamsTitle: 'Rounds & Timer',
      btnLibrary: 'Library',
      btnNext: 'Next',
      btnPrev: 'Back',
      roundsLabel: 'Number of Rounds',
      roundsFast: 'Quick',
      roundsClassic: 'Classic',
      roundsLong: 'Long',
      timerDefaultLabel: 'Round Timer',
      btnPlayers: 'Players',
      btnLaunchGame: 'Start Match',
      modeThink: 'Guess',
      modeBet: 'Wager',
      btnTimerStart: 'Start',
      btnTimerPause: 'Pause',
      correctAnswerLabel: 'Correct Answer',
      btnReveal: 'Reveal Answer',
      btnPoints: 'Scores',
      btnNextRound: 'Next Round',
      btnFinishGame: 'Finish Match',
      resultsTitle: 'Match Complete!',
      resultsSub: 'Final Standings',
      btnToHome: 'Home',
      btnPlayAgain: 'Play Again',
      exitModalTitle: 'Main Menu',
      btnGoHome: 'Go to Home',
      btnDeleteActiveGame: 'Delete Current Game',
      btnStay: 'Stay Here',
      settingsTitle: 'Settings',
      setWakeLockTitle: 'Keep Screen Always On',
      setWakeLockDesc: 'Prevent display sleep while hosting a game',
      wakeLockActive: 'Screen will stay awake while app is open',
      wakeLockUnsupported: 'Screen Wake Lock is not supported in this browser',
      setReloadGuardTitle: 'Accidental Reload Guard',
      setReloadGuardDesc: 'Warn before leaving & auto-save every step',
      appPageTitle: 'Wits & Wagers — Offline Trivia',
      setSoundTitle: 'Sound Effects',
      setSoundDesc: 'Timer ticks, clicks, and answer chimes',
      setHapticsTitle: 'Haptic Feedback',
      setHapticsDesc: 'Tactile vibration on taps, timer, and reveals',
      hapticsIosDesc: 'Taptic Engine feedback on taps & reveals (iPhone)',
      hapticsUnsupported: 'Haptic vibration works on mobile devices',
      setThemeTitle: 'Appearance',
      setThemeDesc: 'Dark tabletop or crisp light theme',
      themeDark: 'Dark',
      themeLight: 'Light',
      pwaInstallTitle: 'Install on Device (Offline)',
      pwaInstallDesc: 'Runs offline like a native app with no internet',
      pwaInstalledDesc: 'Installed and ready for full offline play',
      btnInstallApp: 'Install App',
      btnIosGuide: 'How to Install on iPhone / Safari',
      iosGuideHtml:
        '<strong>On iPhone / iPad (Safari):</strong><br>1. Tap the <strong>Share</strong> button at the bottom of Safari.<br>2. Scroll down and tap <strong>Add to Home Screen</strong>.<br>3. After first load, the game works 100% offline.',
      genericInstallGuideHtml:
        '<strong>Browser Install:</strong><br>Open your browser menu and select <strong>Install App</strong> or <strong>Add to Home Screen</strong>.',
      reinstallTitle: 'Reinstall App',
      reinstallDesc: 'Refreshes offline cache for this app only. Your active game, scores, decks, and other GitHub Pages apps remain untouched.',
      btnReinstallApp: 'Reinstall & Keep Saves',
      scoreboardTitle: 'Scoreboard',
      btnReset: 'Reset',
      playerPlaceholder: 'Player or team name...',
      btnAdd: 'Add',
      savedPlayersLabel: 'Saved players (tap to add):',
      toastPlayerExists: 'Player is already on the board',
      decksModalTitle: 'Deck Library',
      tabDecks: 'Decks',
      tabHistory: 'Played',
      tabImport: 'Import',
      btnResetHistory: 'Reset History',
      searchPlaceholder: 'Search played questions & answers...',
      deckNamePlaceholder: 'Deck title...',
      deckDataPlaceholder: 'Paste JSON or text deck...',
      btnTemplate: 'Template',
      btnImportDeck: 'Import Deck',
      rulesTitle: 'How to Play',
      timerTuneTitle: 'Timer Duration',
      btnCancel: 'Cancel',
      btnDelete: 'Delete',
      btnConfirm: 'Confirm',
      secUnit: 's',
      defaultDeckName: 'Classic Quiz Deck (RU)',
      customDeckFallback: 'Custom Deck',
      builtinLabel: 'Built-in',
      roundOf: (cur, tot) => `Round ${cur} of ${tot}`,
      questionCardMeta: (qNum, cardId) => `Question ${qNum} · Card #${cardId}`,
      sourcePrefix: 'Source: ',
      remainingInDeck: (rem, tot) => `Unplayed in deck: ${rem} / ${tot}`,
      savedMicro: 'Saved',
      timerLimitHint: (sec) => `Limit: ${sec}s · edit`,
      homeStatsText: (read, total) => `Played <strong>${read}</strong> of ${total} questions`,
      poolSummary: (cards) => `${cards} cards`,
      setupReadyTitle: (decks, questions) => `${decks} deck(s) · ${questions} questions`,
      setupReadyPlayers: (n) => `Players on board: ${n}`,
      deckMetaLine: (cards, rem, tot) => `${cards} cards · ${rem} of ${tot} left`,
      globalReadStat: (read, tot) => `Played: ${read} / ${tot}`,
      noPlayersMsg: 'No players yet. Add the first participant above.',
      noResultsPlayersMsg: 'No players tracked. You can open Scores anytime.',
      noHistoryMsg: 'No played questions yet. Drawn questions are automatically saved here.',
      noSearchMsg: 'No matching questions found.',
      exitGameMsg: 'Your active match is automatically saved — you can resume from this exact round anytime.',
      exitSetupMsg: 'Return to the home screen?',
      exitHomeMsg: 'You are on the home screen. All saves and played questions are stored safely on this device.',
      confirmDeleteGameTitle: 'Delete Active Game?',
      confirmDeleteGameText: 'This clears the unfinished match. Your played question history and player scores will stay.',
      confirmResetScoresTitle: 'Reset All Scores?',
      confirmResetScoresText: 'Every player score will be set back to 0.',
      confirmClearHistoryTitle: 'Reset Played Questions?',
      confirmClearHistoryText: 'All questions in every deck will become eligible to appear again.',
      confirmDeleteDeckTitle: 'Delete Custom Deck?',
      confirmDeleteDeckText: 'This custom deck will be permanently removed from this device.',
      confirmReinstallTitle: 'Reinstall App?',
      confirmReinstallText: 'Refreshes this app cache while keeping your active match, scores, decks, and played questions safe.',
      toastNeedDeck: 'Select at least one deck',
      toastGameDeleted: 'Saved match deleted',
      toastCardRedrawn: 'Drew a fresh question',
      toastDeckReshuffled: 'Deck completed — reshuffled!',
      toastHistoryCleared: 'Played question history cleared',
      toastDeckImported: 'Deck imported!',
      toastDeckDeleted: 'Deck deleted',
      toastImportEmpty: 'Paste JSON or text deck data first',
      toastImportJsonErr: 'Invalid JSON format',
      toastImportNoCards: 'No valid cards found',
      toastReinstalled: 'App reinstalled with all saves preserved!',
      toastInstalled: 'App installed on your device!',
      toastWakeLockOn: 'Screen will stay awake',
      toastWakeLockOff: 'Screen wake lock disabled',
      toastSoundOn: 'Sound enabled',
      toastSoundOff: 'Sound muted',
      toastHapticsOn: 'Haptic feedback enabled',
      toastHapticsOff: 'Haptic feedback disabled',
      rulesSteps: [
        {
          title: '1. Question & Guess (30s)',
          text: 'The host reads the question aloud. Every answer is a number! Players secretly write down their best guess.',
          bullets: []
        },
        {
          title: '2. Line Up & Wager (30s)',
          text: 'Arrange all guesses from lowest to highest. Players place chips on the guess they think is closest without going over:',
          bullets: [
            'Smaller than lowest guess — pays 2 to 1',
            'Outer guesses — pay 3 to 1, 4 to 1, or 5 to 1',
            'Middle (median) guesses — pay 2 to 1 or 1 to 1'
          ]
        },
        {
          title: '3. Reveal Answer (Blackjack Rule)',
          text: 'Tap "Reveal Answer". The closest guess that does NOT exceed the true answer wins the round.',
          bullets: [
            'The winning guess author earns a bonus chip',
            'Winning wagers pay out according to the odds'
          ]
        },
        {
          title: '4. Final Round (All-In)',
          text: 'On the final round, players may wager all their accumulated chips! Highest score wins the match.',
          bullets: []
        }
      ]
    }
  };

  // =========================================================================
  // 3. STATE
  // =========================================================================
  const DEFAULT_CARDS = Array.isArray(window.WW_DEFAULT_CARDS) ? window.WW_DEFAULT_CARDS : [];
  const PRELOADED_DECKS = Array.isArray(window.WW_PRELOADED_DECKS) ? window.WW_PRELOADED_DECKS : [];
  const DEFAULT_CARDS_EN = Array.isArray(window.WW_DEFAULT_CARDS_EN) ? window.WW_DEFAULT_CARDS_EN : [];
  const PRELOADED_DECKS_EN = (window.WW_PRELOADED_DECKS_EN && typeof window.WW_PRELOADED_DECKS_EN === 'object')
    ? window.WW_PRELOADED_DECKS_EN
    : {};

  let lang = safeGet(KEYS.lang, 'ru') === 'en' ? 'en' : 'ru';
  let theme = safeGet(KEYS.theme, 'dark') === 'light' ? 'light' : 'dark';
  let soundEnabled = safeGet(KEYS.sound, 'true') !== 'false';
  let hapticsEnabled = safeGet(KEYS.haptics, 'true') !== 'false';
  let wakeLockEnabled = safeGet(KEYS.wakeLock, 'true') !== 'false';
  let reloadGuardEnabled = safeGet(KEYS.reloadGuard, 'true') !== 'false';

  let customSets = safeGetJSON(KEYS.customSets, []);
  let usedQuestions = safeGetJSON(KEYS.usedQuestions, []);
  let readHistory = safeGetJSON(KEYS.readHistory, []);
  let scoreboard = safeGetJSON(KEYS.scoreboard, []);
  let savedPlayerNames = safeGetJSON(KEYS.savedPlayers, []);
  if (!Array.isArray(savedPlayerNames)) savedPlayerNames = [];
  // Ensure any existing scoreboard names are remembered automatically
  scoreboard.forEach((p) => {
    if (p && p.name && !savedPlayerNames.some((n) => n.toLowerCase() === p.name.toLowerCase())) {
      savedPlayerNames.push(p.name);
    }
  });
  safeSetJSON(KEYS.savedPlayers, savedPlayerNames);
  let gameState = safeGetJSON(KEYS.activeGame, null);

  let setupSelectedSetIds = safeGetJSON(KEYS.setupSets, ['default']);
  let setupRoundsCount = parseInt(safeGet(KEYS.setupRounds, '7'), 10) || 7;
  if (![5, 7, 10].includes(setupRoundsCount)) setupRoundsCount = 7;

  let timerMode = safeGet(KEYS.timerMode, 'thinking') === 'betting' ? 'betting' : 'thinking';
  let timerDuration = parseInt(safeGet(KEYS.timerDuration, '30'), 10) || 30;
  let timerTimeLeft = gameState && gameState.isActive && typeof gameState.timerTimeLeft === 'number'
    ? Math.max(0, Math.min(300, gameState.timerTimeLeft))
    : timerDuration;
  let timerIsRunning = false;
  let timerInterval = null;

  let currentScreen = 'home';
  let currentDeckTab = 'list';
  let currentRuleStep = 0;
  let pendingConfirmAction = null;

  // PWA & WakeLock runtime handles
  let deferredInstallPrompt = null;
  let wakeLockSentinel = null;
  let swRegistration = null;

  function t(key) {
    return I18N[lang][key] !== undefined ? I18N[lang][key] : I18N.ru[key];
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // =========================================================================
  // 4. WEB AUDIO SYNTHESIS (100% OFFLINE)
  // =========================================================================
  let audioCtx = null;
  function getAudioContext() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function triggerHaptic(type) {
    if (!hapticsEnabled) return;
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        if (type === 'click') navigator.vibrate(10);
        else if (type === 'tick') navigator.vibrate(14);
        else if (type === 'reveal') navigator.vibrate([18, 28, 22]);
        else if (type === 'alarm') navigator.vibrate([40, 45, 40, 45, 65]);
        else if (type === 'win') navigator.vibrate([25, 35, 25, 35, 70]);
        else navigator.vibrate(12);
        return;
      }
      // iOS Safari 17.4+ / 18+ Taptic Engine fallback via native switch label click
      if (isIOSDevice()) {
        const iosLabel = document.getElementById('iosHapticLabel');
        if (iosLabel) {
          iosLabel.click();
        }
      }
    } catch {
      // Vibration or Taptic fallback blocked
    }
  }

  function playSound(type) {
    triggerHaptic(type);
    if (!soundEnabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      if (type === 'click') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(360, now);
        osc.frequency.exponentialRampToValueAtTime(240, now + 0.06);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        osc.start(now);
        osc.stop(now + 0.065);
      } else if (type === 'reveal') {
        [440, 554.37, 659.25].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + i * 0.065);
          gain.gain.setValueAtTime(0.08, now + i * 0.065);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.065 + 0.24);
          osc.start(now + i * 0.065);
          osc.stop(now + i * 0.065 + 0.25);
        });
      } else if (type === 'tick') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.setValueAtTime(620, now);
        gain.gain.setValueAtTime(0.045, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
        osc.start(now);
        osc.stop(now + 0.06);
      } else if (type === 'alarm' || type === 'win') {
        const notes = type === 'win' ? [523.25, 659.25, 783.99, 1046.5] : [587.33, 659.25, 783.99];
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + idx * 0.14);
          gain.gain.setValueAtTime(0.095, now + idx * 0.14);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.22);
          osc.start(now + idx * 0.14);
          osc.stop(now + idx * 0.14 + 0.23);
        });
      }
    } catch {
      // Audio blocked before gesture
    }
  }

  // =========================================================================
  // 5. TOAST
  // =========================================================================
  let toastTimeout = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      el.classList.remove('show');
    }, 2600);
  }

  // =========================================================================
  // 6. DECKS & NON-REPEATING QUESTION ENGINE
  // =========================================================================
  function getAllDecks() {
    return [
      { id: 'default', name: t('defaultDeckName'), cards: DEFAULT_CARDS, isPreload: true },
      ...PRELOADED_DECKS.map((d) => ({ ...d, name: getDeckName(d.id), isPreload: true })),
      ...customSets.map((d) => ({ ...d, isPreload: false }))
    ];
  }

  function getCardsFromSet(setId) {
    if (setId === 'default') return DEFAULT_CARDS;
    const p = PRELOADED_DECKS.find((x) => x.id === setId);
    if (p) return p.cards;
    const c = customSets.find((x) => x.id === setId);
    return c ? c.cards : [];
  }

  function getDeckName(setId) {
    if (setId === 'default') return t('defaultDeckName');
    const p = PRELOADED_DECKS.find((x) => x.id === setId);
    if (p) {
      if (lang === 'en' && PRELOADED_DECKS_EN[p.id] && PRELOADED_DECKS_EN[p.id].name) {
        return PRELOADED_DECKS_EN[p.id].name;
      }
      return p.name;
    }
    const c = customSets.find((x) => x.id === setId);
    return c ? c.name : t('customDeckFallback');
  }

  function getLocalizedCategory(setId, card) {
    if (!card || !card.category) return '';
    if (lang === 'en') {
      const enDeck = PRELOADED_DECKS_EN[setId];
      if (enDeck && Array.isArray(enDeck.categories)) {
        const idx = (card.id || 1) - 1;
        if (enDeck.categories[idx]) return enDeck.categories[idx];
      }
      if (card.category_en) return card.category_en;
    }
    return card.category;
  }

  function getLocalizedQuestion(setId, cardId, qIdx, fallback) {
    const base = fallback || {};
    if (lang === 'en') {
      if (setId === 'default') {
        const enCard = DEFAULT_CARDS_EN[(cardId || 1) - 1];
        const tuple = enCard && enCard[qIdx];
        if (tuple) {
          return {
            text: tuple[0] || base.text || '',
            answer: tuple[1] || base.answer || '',
            source: tuple[2] || '',
            comment: tuple[3] || ''
          };
        }
      } else if (PRELOADED_DECKS_EN[setId]) {
        const enDeck = PRELOADED_DECKS_EN[setId];
        const enCard = enDeck.cards && enDeck.cards[(cardId || 1) - 1];
        const tuple = enCard && enCard[qIdx];
        if (tuple) {
          return {
            text: tuple[0] || base.text || '',
            answer: tuple[1] || base.answer || '',
            source: base.source_en || base.source || '',
            comment: tuple[2] || ''
          };
        }
      }
      if (base.text_en || base.answer_en || base.comment_en || base.source_en) {
        return {
          text: base.text_en || base.text || '',
          answer: base.answer_en || base.answer || '',
          source: base.source_en || base.source || '',
          comment: base.comment_en || base.comment || ''
        };
      }
    }
    // For Russian or custom decks, resolve fresh from deck if available
    const cards = getCardsFromSet(setId);
    const foundCard = cards.find((c) => c.id === cardId);
    const foundQ = foundCard && foundCard.questions && foundCard.questions[qIdx];
    const q = foundQ || base;
    return {
      text: q.text || '',
      answer: q.answer || '',
      source: q.source || '',
      comment: q.comment || ''
    };
  }

  function countDeckQuestions(deck) {
    return (deck.cards || []).reduce((sum, c) => sum + (Array.isArray(c.questions) ? c.questions.length : 0), 0);
  }

  function countDeckUsed(deckId) {
    const prefix = deckId + ':';
    let count = 0;
    for (let i = 0; i < usedQuestions.length; i++) {
      if (usedQuestions[i].startsWith(prefix)) count++;
    }
    return count;
  }

  function getTotalQuestionsStats() {
    const decks = getAllDecks();
    let total = 0;
    let read = 0;
    decks.forEach((d) => {
      const dt = countDeckQuestions(d);
      total += dt;
      read += Math.min(dt, countDeckUsed(d.id));
    });
    return { read, total };
  }

  function recordQuestionRead(setId, cardId, qIdx, question) {
    if (!setId || cardId === undefined || qIdx === undefined || !question) return;
    const key = `${setId}:${cardId}:${qIdx}`;
    if (!usedQuestions.includes(key)) {
      usedQuestions.push(key);
      safeSetJSON(KEYS.usedQuestions, usedQuestions);
    }
    if (!readHistory.some((item) => item.key === key)) {
      readHistory.unshift({
        key,
        setId,
        deckName: getDeckName(setId),
        cardId,
        questionIndex: qIdx + 1,
        text: question.text,
        answer: question.answer,
        timestamp: Date.now()
      });
      if (readHistory.length > 4000) readHistory = readHistory.slice(0, 4000);
      safeSetJSON(KEYS.readHistory, readHistory);
    }
  }

  // Strictly guarantees NO question repeats until 100% of questions in selected decks are played!
  function drawNonRepeatingQuestion(setIds, roundNumber, drawnInMatch) {
    const usedSet = new Set(usedQuestions);
    const drawnCardSet = new Set((drawnInMatch || []).map((d) => `${d.setId}:${d.cardId}`));

    const buildPool = (activeUsedSet) => {
      const preferredUnusedNewCard = [];
      const anyUnusedNewCard = [];
      const anyUnusedAnyCard = [];

      setIds.forEach((setId) => {
        const cards = getCardsFromSet(setId);
        cards.forEach((card) => {
          if (!card || !Array.isArray(card.questions) || card.questions.length === 0) return;
          const cardKey = `${setId}:${card.id}`;
          const isNewCard = !drawnCardSet.has(cardKey);
          const prefIdx = (roundNumber - 1) % card.questions.length;

          card.questions.forEach((q, qIdx) => {
            if (!q || !q.text) return;
            const qKey = `${setId}:${card.id}:${qIdx}`;
            if (activeUsedSet.has(qKey)) return;

            const entry = { setId, card, qIdx, question: q };
            if (isNewCard && qIdx === prefIdx) {
              preferredUnusedNewCard.push(entry);
            }
            if (isNewCard) {
              anyUnusedNewCard.push(entry);
            }
            anyUnusedAnyCard.push(entry);
          });
        });
      });

      if (preferredUnusedNewCard.length > 0) return preferredUnusedNewCard;
      if (anyUnusedNewCard.length > 0) return anyUnusedNewCard;
      return anyUnusedAnyCard;
    };

    let pool = buildPool(usedSet);

    // Only when EVERY SINGLE question in the selected decks has been played -> reshuffle those decks!
    if (pool.length === 0) {
      const prefixes = setIds.map((id) => id + ':');
      usedQuestions = usedQuestions.filter((key) => !prefixes.some((p) => key.startsWith(p)));
      safeSetJSON(KEYS.usedQuestions, usedQuestions);
      showToast(t('toastDeckReshuffled'));
      pool = buildPool(new Set(usedQuestions));
    }

    if (pool.length === 0) return null;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function saveActiveGame() {
    if (gameState && gameState.isActive) {
      gameState.timerMode = timerMode;
      gameState.timerDuration = timerDuration;
      gameState.timerTimeLeft = timerTimeLeft;
      gameState.lastSaved = Date.now();
      safeSetJSON(KEYS.activeGame, gameState);
    } else {
      safeRemove(KEYS.activeGame);
    }
  }

  // =========================================================================
  // 7. SEQUENTIAL SCREEN NAVIGATION & MODALS
  // =========================================================================
  const SCREEN_ORDER = ['home', 'setup-decks', 'setup-rounds', 'game', 'results'];

  function showScreen(target, direction) {
    const prevIdx = SCREEN_ORDER.indexOf(currentScreen);
    const nextIdx = SCREEN_ORDER.indexOf(target);
    const isBack = direction === 'back' || (direction !== 'forward' && nextIdx < prevIdx);

    if (currentScreen === 'game' && target !== 'game') {
      pauseTimerSilent();
    }

    currentScreen = target;

    SCREEN_ORDER.forEach((name) => {
      const el = document.getElementById('screen-' + name);
      if (!el) return;
      el.classList.remove('active', 'dir-back');
      if (name === target) {
        if (isBack) el.classList.add('dir-back');
        // Reflow to retrigger crisp entrance animation
        void el.offsetWidth;
        el.classList.add('active');
      }
    });

    if (target === 'home') renderHomeScreen();
    else if (target === 'setup-decks') renderSetupDecksScreen();
    else if (target === 'setup-rounds') renderSetupRoundsScreen();
    else if (target === 'game') renderGameScreen(false);
    else if (target === 'results') renderResultsScreen();
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    playSound('click');
    if (id === 'modal-exit') prepareExitModal();
    if (id === 'modal-settings') renderSettingsModal();
    if (id === 'modal-scoreboard') renderScoreboardModal();
    if (id === 'modal-decks') renderDecksModal();
    if (id === 'modal-rules') renderRulesModal();
    if (id === 'modal-timer') renderTimerTuneModal();
    el.classList.add('open');
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('open');
  }

  function openConfirmDialog({ title, text, confirmLabel, onConfirm, isDanger = true }) {
    document.getElementById('confirmModalTitle').textContent = title;
    document.getElementById('confirmModalText').textContent = text;
    const btn = document.getElementById('confirmModalAcceptBtn');
    btn.textContent = confirmLabel || t('btnConfirm');
    btn.className = isDanger ? 'btn btn-danger btn-full' : 'btn btn-primary btn-full';
    pendingConfirmAction = onConfirm;
    document.getElementById('modal-confirm').classList.add('open');
  }

  // =========================================================================
  // 8. RENDERING: HOME, SETUP, GAME, RESULTS
  // =========================================================================
  function renderHomeScreen() {
    const stats = getTotalQuestionsStats();
    const statsEl = document.getElementById('homeDeckStats');
    if (statsEl) {
      statsEl.innerHTML = t('homeStatsText')(stats.read, stats.total);
    }

    const savedCard = document.getElementById('homeSavedGameCard');
    const primaryStartBtn = document.getElementById('homeStartPrimaryBtn');

    if (gameState && gameState.isActive) {
      savedCard.style.display = 'flex';
      primaryStartBtn.style.display = 'none';
      document.getElementById('homeSavedRoundText').textContent = t('roundOf')(gameState.currentRound, gameState.roundsCount);
      const deckId = gameState.currentCardSetId || (gameState.selectedSetIds && gameState.selectedSetIds[0]) || 'default';
      document.getElementById('homeSavedDeckText').textContent = getDeckName(deckId);
    } else {
      savedCard.style.display = 'none';
      primaryStartBtn.style.display = 'inline-flex';
    }
  }

  function sanitizeSelectedDecks() {
    const allIds = new Set(getAllDecks().map((d) => d.id));
    setupSelectedSetIds = setupSelectedSetIds.filter((id) => allIds.has(id));
    if (setupSelectedSetIds.length === 0) setupSelectedSetIds = ['default'];
    safeSetJSON(KEYS.setupSets, setupSelectedSetIds);
  }

  function renderSetupDecksScreen() {
    sanitizeSelectedDecks();
    const list = document.getElementById('setupDecksList');
    const decks = getAllDecks();

    let selectedCardsCount = 0;
    list.innerHTML = decks.map((deck) => {
      const isSelected = setupSelectedSetIds.includes(deck.id);
      const totalQ = countDeckQuestions(deck);
      const usedQ = Math.min(totalQ, countDeckUsed(deck.id));
      const remQ = Math.max(0, totalQ - usedQ);
      const pct = totalQ > 0 ? Math.round((usedQ / totalQ) * 100) : 0;
      if (isSelected) selectedCardsCount += deck.cards.length;

      return `
        <button type="button" class="deck-card ${isSelected ? 'selected' : ''}" data-toggle-deck="${escapeHtml(deck.id)}">
          <span class="deck-check" aria-hidden="true">
            ${isSelected ? '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>' : ''}
          </span>
          <div class="deck-card-body">
            <div class="deck-card-name">${escapeHtml(deck.name)}</div>
            <div class="deck-card-meta tabular">${escapeHtml(t('deckMetaLine')(deck.cards.length, remQ, totalQ))}</div>
            <div class="deck-mini-bar"><div class="deck-mini-bar-fill" style="width:${pct}%"></div></div>
          </div>
        </button>
      `;
    }).join('');

    document.getElementById('setupPoolSummary').textContent = t('poolSummary')(selectedCardsCount);
  }

  function renderSetupRoundsScreen() {
    sanitizeSelectedDecks();
    document.querySelectorAll('.round-choice').forEach((btn) => {
      const val = parseInt(btn.getAttribute('data-rounds'), 10);
      btn.classList.toggle('selected', val === setupRoundsCount);
    });

    document.querySelectorAll('#setupTimerPresets .seg-btn').forEach((btn) => {
      const sec = parseInt(btn.getAttribute('data-sec'), 10);
      btn.textContent = sec + t('secUnit');
      btn.classList.toggle('active', sec === timerDuration);
    });

    const totalQ = setupSelectedSetIds.reduce((sum, id) => {
      const cards = getCardsFromSet(id);
      return sum + cards.reduce((s, c) => s + (c.questions ? c.questions.length : 0), 0);
    }, 0);

    document.getElementById('setupReadySummaryTitle').textContent = t('setupReadyTitle')(setupSelectedSetIds.length, totalQ);
    document.getElementById('setupReadyPlayersText').textContent = t('setupReadyPlayers')(scoreboard.length);
  }

  function startNewMatch() {
    sanitizeSelectedDecks();
    const draw = drawNonRepeatingQuestion(setupSelectedSetIds, 1, []);
    if (!draw) {
      showToast(t('toastNeedDeck'));
      return;
    }

    playSound('reveal');
    timerTimeLeft = timerDuration;
    pauseTimerSilent();

    gameState = {
      isActive: true,
      roundsCount: setupRoundsCount,
      currentRound: 1,
      currentCardId: draw.card.id,
      currentCardSetId: draw.setId,
      currentQuestionIndex: draw.qIdx,
      selectedSetIds: [...setupSelectedSetIds],
      drawnCards: [{ setId: draw.setId, cardId: draw.card.id }],
      phase: 'question'
    };

    recordQuestionRead(draw.setId, draw.card.id, draw.qIdx, draw.question);
    saveActiveGame();
    showScreen('game', 'forward');
    triggerCardAnimation('anim-deal');
  }

  function triggerCardAnimation(animClass) {
    const cardEl = document.getElementById('activePlayCard');
    if (!cardEl) return;
    cardEl.classList.remove('anim-deal', 'anim-reveal');
    void cardEl.offsetWidth;
    cardEl.classList.add(animClass);
  }

  function renderGameScreen(animateDeal) {
    if (!gameState || !gameState.isActive) {
      showScreen('home', 'back');
      return;
    }

    const setId = gameState.currentCardSetId || (gameState.selectedSetIds && gameState.selectedSetIds[0]) || 'default';
    const cards = getCardsFromSet(setId);
    const card = cards.find((c) => c.id === gameState.currentCardId);
    if (!card || !Array.isArray(card.questions) || card.questions.length === 0) {
      // Fallback redraw if custom deck was deleted while a game referenced it
      const fallback = drawNonRepeatingQuestion(['default'], gameState.currentRound, []);
      if (fallback) {
        gameState.currentCardSetId = fallback.setId;
        gameState.currentCardId = fallback.card.id;
        gameState.currentQuestionIndex = fallback.qIdx;
        saveActiveGame();
        renderGameScreen(true);
      } else {
        showScreen('home', 'back');
      }
      return;
    }

    const qIdx = typeof gameState.currentQuestionIndex === 'number'
      ? gameState.currentQuestionIndex % card.questions.length
      : (gameState.currentRound - 1) % card.questions.length;
    const rawQuestion = card.questions[qIdx] || card.questions[0];
    const question = getLocalizedQuestion(setId, card.id, qIdx, rawQuestion);

    recordQuestionRead(setId, card.id, qIdx, rawQuestion);

    // Segmented round bar
    const segBar = document.getElementById('roundSegmentsBar');
    let segHtml = '';
    for (let i = 1; i <= gameState.roundsCount; i++) {
      const cls = i < gameState.currentRound ? 'done' : i === gameState.currentRound ? 'current' : '';
      segHtml += `<div class="round-seg ${cls}"></div>`;
    }
    segBar.innerHTML = segHtml;

    document.getElementById('gameRoundLabel').textContent = t('roundOf')(gameState.currentRound, gameState.roundsCount);
    document.getElementById('gameDeckName').textContent = getDeckName(setId);
    document.getElementById('gamePlayersCountBadge').textContent = String(scoreboard.length);

    document.getElementById('cardMetaIndex').textContent = t('questionCardMeta')(qIdx + 1, card.id);
    const catEl = document.getElementById('cardMetaCategory');
    const catText = getLocalizedCategory(setId, card);
    catEl.textContent = catText;
    catEl.style.display = catText ? 'inline' : 'none';

    // Deck remaining counter
    const deckTotal = cards.reduce((s, c) => s + (c.questions ? c.questions.length : 0), 0);
    const deckUsed = Math.min(deckTotal, countDeckUsed(setId));
    document.getElementById('cardDeckRemaining').textContent = t('remainingInDeck')(Math.max(0, deckTotal - deckUsed), deckTotal);
    document.getElementById('cardSavedIndicator').textContent = t('savedMicro');

    // Card content by phase
    const cardEl = document.getElementById('activePlayCard');
    const qBody = document.getElementById('cardQuestionBody');
    const aBody = document.getElementById('cardAnswerBody');
    const btnReveal = document.getElementById('btnRevealAnswer');
    const btnAward = document.getElementById('btnAwardPoints');
    const btnNext = document.getElementById('btnNextRound');

    if (gameState.phase === 'answer') {
      cardEl.classList.add('phase-answer');
      qBody.style.display = 'none';
      aBody.style.display = 'flex';
      document.getElementById('answerQuestionRecap').textContent = question.text;
      document.getElementById('answerValueEl').textContent = question.answer || '—';
      const commentEl = document.getElementById('answerCommentEl');
      commentEl.textContent = question.comment || '';
      commentEl.style.display = question.comment ? 'block' : 'none';

      btnReveal.style.display = 'none';
      btnAward.style.display = 'inline-flex';
      btnNext.style.display = 'inline-flex';
      document.getElementById('btnNextRoundText').textContent =
        gameState.currentRound >= gameState.roundsCount ? t('btnFinishGame') : t('btnNextRound');
    } else {
      cardEl.classList.remove('phase-answer');
      qBody.style.display = 'flex';
      aBody.style.display = 'none';
      document.getElementById('questionTextEl').textContent = question.text;
      const srcEl = document.getElementById('questionSourceEl');
      if (question.source) {
        srcEl.textContent = t('sourcePrefix') + question.source;
        srcEl.style.display = 'block';
      } else {
        srcEl.style.display = 'none';
      }

      btnReveal.style.display = 'inline-flex';
      btnAward.style.display = 'none';
      btnNext.style.display = 'none';
    }

    if (animateDeal) triggerCardAnimation('anim-deal');
    updateTimerUI();
    saveActiveGame();
  }

  function handleRevealAnswer() {
    if (!gameState || !gameState.isActive) return;
    playSound('reveal');
    pauseTimerSilent();
    gameState.phase = 'answer';
    saveActiveGame();
    renderGameScreen(false);
    triggerCardAnimation('anim-reveal');
  }

  function handleRedrawCard() {
    if (!gameState || !gameState.isActive) return;
    playSound('click');
    const setIds = gameState.selectedSetIds || [gameState.currentCardSetId || 'default'];
    const draw = drawNonRepeatingQuestion(setIds, gameState.currentRound, gameState.drawnCards || []);
    if (!draw) return;

    gameState.currentCardId = draw.card.id;
    gameState.currentCardSetId = draw.setId;
    gameState.currentQuestionIndex = draw.qIdx;
    gameState.drawnCards = [...(gameState.drawnCards || []), { setId: draw.setId, cardId: draw.card.id }];
    gameState.phase = 'question';
    recordQuestionRead(draw.setId, draw.card.id, draw.qIdx, draw.question);
    resetTimer(true);
    saveActiveGame();
    renderGameScreen(true);
    showToast(t('toastCardRedrawn'));
  }

  function handleNextRound() {
    if (!gameState || !gameState.isActive) return;
    if (gameState.currentRound >= gameState.roundsCount) {
      playSound('win');
      pauseTimerSilent();
      gameState = null;
      saveActiveGame();
      showScreen('results', 'forward');
      return;
    }

    playSound('click');
    const nextRound = gameState.currentRound + 1;
    const setIds = gameState.selectedSetIds || [gameState.currentCardSetId || 'default'];
    const draw = drawNonRepeatingQuestion(setIds, nextRound, gameState.drawnCards || []);
    if (!draw) return;

    gameState.currentRound = nextRound;
    gameState.currentCardId = draw.card.id;
    gameState.currentCardSetId = draw.setId;
    gameState.currentQuestionIndex = draw.qIdx;
    gameState.drawnCards = [...(gameState.drawnCards || []), { setId: draw.setId, cardId: draw.card.id }];
    gameState.phase = 'question';

    recordQuestionRead(draw.setId, draw.card.id, draw.qIdx, draw.question);
    resetTimer(true);
    saveActiveGame();
    renderGameScreen(true);
  }

  function renderResultsScreen() {
    const container = document.getElementById('resultsList');
    if (scoreboard.length === 0) {
      container.innerHTML = `<div style="text-align:center; padding: 28px 16px; color: var(--text-muted); font-size: 14px;">${escapeHtml(t('noResultsPlayersMsg'))}</div>`;
      return;
    }

    const sorted = [...scoreboard].sort((a, b) => b.score - a.score);
    const topScore = sorted[0].score;
    container.innerHTML = sorted.map((p, idx) => {
      const isLeader = p.score === topScore && topScore > 0;
      return `
        <div class="result-row ${isLeader ? 'leader' : ''}">
          <div style="display:flex; align-items:center; gap:10px; min-width:0;">
            <span class="tabular" style="font-weight:800; color:${isLeader ? 'var(--gold)' : 'var(--text-muted)'}; width:24px;">#${idx + 1}</span>
            <span class="player-name">${escapeHtml(p.name)}</span>
          </div>
          <span class="player-score-val tabular">${p.score}</span>
        </div>
      `;
    }).join('');
  }

  // =========================================================================
  // 9. TIMER ENGINE
  // =========================================================================
  function pauseTimerSilent() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    timerIsRunning = false;
  }

  function toggleTimer() {
    if (timerIsRunning) {
      pauseTimerSilent();
      playSound('click');
      updateTimerUI();
      saveActiveGame();
      return;
    }

    getAudioContext();
    playSound('click');
    if (timerTimeLeft <= 0) timerTimeLeft = timerDuration;
    timerIsRunning = true;
    updateTimerUI();

    timerInterval = setInterval(() => {
      if (timerTimeLeft <= 1) {
        pauseTimerSilent();
        timerTimeLeft = 0;
        updateTimerUI();
        playSound('alarm');
        saveActiveGame();
        return;
      }
      timerTimeLeft -= 1;
      if (timerTimeLeft <= 5) {
        playSound('tick');
        const ringBtn = document.getElementById('timerTuneTrigger');
        if (ringBtn) {
          ringBtn.classList.remove('pulse');
          void ringBtn.offsetWidth;
          ringBtn.classList.add('pulse');
        }
      }
      updateTimerUI();
    }, 1000);
  }

  function resetTimer(silent) {
    pauseTimerSilent();
    timerTimeLeft = timerDuration;
    if (!silent) playSound('click');
    updateTimerUI();
    saveActiveGame();
  }

  function setTimerMode(mode) {
    playSound('click');
    timerMode = mode === 'betting' ? 'betting' : 'thinking';
    safeSet(KEYS.timerMode, timerMode);
    resetTimer(true);
  }

  function setTimerDuration(sec) {
    playSound('click');
    timerDuration = Math.max(5, Math.min(300, sec));
    safeSet(KEYS.timerDuration, String(timerDuration));
    resetTimer(true);
    renderTimerTuneModal();
    renderSetupRoundsScreen();
  }

  function updateTimerUI() {
    const numEl = document.getElementById('timerRingNum');
    const fgEl = document.getElementById('timerRingFg');
    const limitEl = document.getElementById('timerLimitHint');
    const toggleBtn = document.getElementById('timerToggleBtn');
    const toggleLbl = document.getElementById('timerToggleLabel');

    if (numEl) numEl.textContent = String(timerTimeLeft);
    if (limitEl) limitEl.textContent = t('timerLimitHint')(timerDuration);

    if (fgEl) {
      const circumference = 2 * Math.PI * 23; // ~144.51
      const ratio = timerDuration > 0 ? Math.max(0, Math.min(1, timerTimeLeft / timerDuration)) : 0;
      fgEl.style.strokeDashoffset = String(circumference * (1 - ratio));
      fgEl.classList.toggle('urgent', timerTimeLeft <= 5);
    }

    if (toggleBtn && toggleLbl) {
      toggleBtn.classList.toggle('running', timerIsRunning);
      toggleLbl.textContent = timerIsRunning ? t('btnTimerPause') : t('btnTimerStart');
    }

    const thinkBtn = document.getElementById('timerModeThinkingBtn');
    const betBtn = document.getElementById('timerModeBettingBtn');
    if (thinkBtn) thinkBtn.classList.toggle('active', timerMode === 'thinking');
    if (betBtn) betBtn.classList.toggle('active', timerMode === 'betting');
  }

  function renderTimerTuneModal() {
    document.getElementById('timerModalCurrentVal').textContent = timerDuration + t('secUnit');
    document.getElementById('timerMinus5Btn').textContent = '-5' + t('secUnit');
    document.getElementById('timerPlus5Btn').textContent = '+5' + t('secUnit');
    document.querySelectorAll('#timerModalPresets .preset-chip').forEach((btn) => {
      const sec = parseInt(btn.getAttribute('data-sec'), 10);
      btn.classList.toggle('active', sec === timerDuration);
    });
  }

  // =========================================================================
  // 10. MODALS: EXIT, SCOREBOARD, DECKS, RULES, SETTINGS
  // =========================================================================
  function prepareExitModal() {
    const msgEl = document.getElementById('exitModalMessage');
    const goHomeBtn = document.getElementById('exitGoHomeBtn');
    const delBtn = document.getElementById('exitDeleteGameBtn');

    if (currentScreen === 'game' && gameState && gameState.isActive) {
      msgEl.textContent = t('exitGameMsg');
      goHomeBtn.style.display = 'inline-flex';
      delBtn.style.display = 'inline-flex';
    } else if (currentScreen === 'home') {
      msgEl.textContent = t('exitHomeMsg');
      goHomeBtn.style.display = 'none';
      delBtn.style.display = gameState && gameState.isActive ? 'inline-flex' : 'none';
    } else {
      msgEl.textContent = t('exitSetupMsg');
      goHomeBtn.style.display = 'inline-flex';
      delBtn.style.display = 'none';
    }
  }

  function rememberPlayerName(name) {
    const clean = (name || '').trim();
    if (!clean) return;
    savedPlayerNames = [
      clean,
      ...savedPlayerNames.filter((n) => n.toLowerCase() !== clean.toLowerCase())
    ].slice(0, 30);
    safeSetJSON(KEYS.savedPlayers, savedPlayerNames);
  }

  function addPlayerByName(rawName) {
    const name = (rawName || '').trim();
    if (!name) return false;
    rememberPlayerName(name);
    if (scoreboard.some((p) => p.name.toLowerCase() === name.toLowerCase())) {
      showToast(t('toastPlayerExists'));
      renderSavedPlayersChips();
      return false;
    }
    playSound('click');
    scoreboard.push({ id: 'p_' + Date.now() + '_' + Math.floor(Math.random() * 1000), name, score: 0 });
    safeSetJSON(KEYS.scoreboard, scoreboard);
    renderScoreboardModal();
    syncPlayerCounts();
    return true;
  }

  function renderSavedPlayersChips() {
    const datalist = document.getElementById('savedPlayersDatalist');
    if (datalist) {
      datalist.innerHTML = savedPlayerNames.map((n) => `<option value="${escapeHtml(n)}"></option>`).join('');
    }

    const section = document.getElementById('savedPlayersSection');
    const chipsWrap = document.getElementById('savedPlayersChips');
    if (!section || !chipsWrap) return;

    const activeLower = new Set(scoreboard.map((p) => p.name.toLowerCase()));
    const available = savedPlayerNames.filter((n) => !activeLower.has(n.toLowerCase()));

    if (available.length === 0) {
      section.style.display = 'none';
      chipsWrap.innerHTML = '';
      return;
    }

    section.style.display = 'flex';
    chipsWrap.innerHTML = available.map((name) => `
      <span class="saved-player-chip">
        <button type="button" class="saved-player-add" data-quick-add-player="${escapeHtml(name)}">
          <span class="saved-player-plus" aria-hidden="true">+</span>
          <span>${escapeHtml(name)}</span>
        </button>
        <button type="button" class="saved-player-forget" data-forget-player="${escapeHtml(name)}" aria-label="${escapeHtml(t('btnDelete'))}">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </span>
    `).join('');
  }

  function renderScoreboardModal(bumpedId) {
    renderSavedPlayersChips();
    const container = document.getElementById('scoreboardList');
    if (scoreboard.length === 0) {
      container.innerHTML = `<div style="text-align:center; padding: 24px 12px; color: var(--text-muted); font-size: 13.5px;">${escapeHtml(t('noPlayersMsg'))}</div>`;
      return;
    }

    const sorted = [...scoreboard].sort((a, b) => b.score - a.score);
    container.innerHTML = sorted.map((p, idx) => `
      <div class="player-row">
        <div class="player-row-top">
          <div style="display:flex; align-items:center; gap:8px; min-width:0;">
            <span class="tabular" style="font-size:12.5px; font-weight:800; color:var(--text-muted); width:22px;">#${idx + 1}</span>
            <span class="player-name">${escapeHtml(p.name)}</span>
          </div>
          <span class="player-score-val tabular ${bumpedId === p.id ? 'bump' : ''}">${p.score}</span>
        </div>
        <div class="player-controls">
          <button type="button" class="score-step-btn" data-score-id="${escapeHtml(p.id)}" data-delta="-1">-1</button>
          <button type="button" class="score-step-btn" data-score-id="${escapeHtml(p.id)}" data-delta="1">+1</button>
          <button type="button" class="score-step-btn" data-score-id="${escapeHtml(p.id)}" data-delta="2">+2</button>
          <button type="button" class="score-step-btn plus5" data-score-id="${escapeHtml(p.id)}" data-delta="5">+5</button>
          <button type="button" class="score-del-btn" data-del-player="${escapeHtml(p.id)}" aria-label="${escapeHtml(t('btnDelete'))}">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </div>
      </div>
    `).join('');
  }

  function renderDecksModal() {
    document.querySelectorAll('[data-deck-tab]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-deck-tab') === currentDeckTab);
    });

    document.getElementById('decksTabList').style.display = currentDeckTab === 'list' ? 'flex' : 'none';
    document.getElementById('decksTabHistory').style.display = currentDeckTab === 'history' ? 'flex' : 'none';
    document.getElementById('decksTabImport').style.display = currentDeckTab === 'import' ? 'flex' : 'none';

    if (currentDeckTab === 'list') {
      const stats = getTotalQuestionsStats();
      document.getElementById('decksGlobalReadStat').textContent = t('globalReadStat')(stats.read, stats.total);

      const container = document.getElementById('libraryDecksContainer');
      container.innerHTML = getAllDecks().map((deck) => {
        const totalQ = countDeckQuestions(deck);
        const usedQ = Math.min(totalQ, countDeckUsed(deck.id));
        const remQ = Math.max(0, totalQ - usedQ);
        const pct = totalQ > 0 ? Math.round((usedQ / totalQ) * 100) : 0;

        return `
          <div class="player-row">
            <div class="player-row-top">
              <div style="min-width:0;">
                <div style="font-weight:700; font-size:14px;">${escapeHtml(deck.name)}</div>
                <div class="tabular" style="font-size:12px; color:var(--text-muted); margin-top:2px;">
                  ${escapeHtml(t('deckMetaLine')(deck.cards.length, remQ, totalQ))}
                </div>
              </div>
              <div style="display:flex; gap:6px; flex-shrink:0;">
                <button type="button" class="btn btn-surface btn-sm" style="min-height:34px; padding:0 10px; font-size:12px;" data-export-deck="${escapeHtml(deck.id)}">JSON</button>
                ${!deck.isPreload ? `<button type="button" class="score-del-btn" data-delete-deck="${escapeHtml(deck.id)}" aria-label="${escapeHtml(t('btnDelete'))}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg></button>` : ''}
              </div>
            </div>
            <div class="deck-mini-bar" style="margin-top:2px;"><div class="deck-mini-bar-fill" style="width:${pct}%"></div></div>
          </div>
        `;
      }).join('');
    } else if (currentDeckTab === 'history') {
      renderReadHistoryList();
    }
  }

  function renderReadHistoryList() {
    const query = (document.getElementById('historySearchInput').value || '').toLowerCase().trim();
    const listEl = document.getElementById('historyListContainer');

    const localizedItems = readHistory.map((item) => {
      const qIdx = Math.max(0, (item.questionIndex || 1) - 1);
      const loc = item.setId ? getLocalizedQuestion(item.setId, item.cardId, qIdx, item) : item;
      const deckName = item.setId ? getDeckName(item.setId) : (item.deckName || '');
      return {
        ...item,
        deckName,
        text: loc.text || item.text || '',
        answer: loc.answer || item.answer || ''
      };
    });

    const filtered = localizedItems.filter((item) => {
      if (!query) return true;
      return (item.text && item.text.toLowerCase().includes(query)) ||
        (item.answer && String(item.answer).toLowerCase().includes(query)) ||
        (item.deckName && item.deckName.toLowerCase().includes(query));
    });

    if (filtered.length === 0) {
      listEl.innerHTML = `<div style="text-align:center; padding:24px 12px; color:var(--text-muted); font-size:13px;">${escapeHtml(readHistory.length === 0 ? t('noHistoryMsg') : t('noSearchMsg'))}</div>`;
      return;
    }

    listEl.innerHTML = filtered.slice(0, 120).map((item) => `
      <div class="history-item">
        <div class="history-meta tabular">
          <span>${escapeHtml(item.deckName || '')} · #${escapeHtml(item.cardId)}</span>
        </div>
        <div class="history-q">${escapeHtml(item.text)}</div>
        <div class="history-a tabular">${escapeHtml(item.answer)}</div>
      </div>
    `).join('');
  }

  function renderRulesModal() {
    const steps = t('rulesSteps');
    if (currentRuleStep < 0) currentRuleStep = 0;
    if (currentRuleStep >= steps.length) currentRuleStep = steps.length - 1;

    document.querySelectorAll('#rulesStepTabs [data-rule-step]').forEach((btn) => {
      const idx = parseInt(btn.getAttribute('data-rule-step'), 10);
      btn.classList.toggle('active', idx === currentRuleStep);
    });

    const step = steps[currentRuleStep];
    const bulletsHtml = step.bullets && step.bullets.length
      ? `<ul class="rule-step-list">${step.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`
      : '';

    const container = document.getElementById('ruleStepContent');
    container.innerHTML = `
      <div class="rule-step-title">${escapeHtml(step.title)}</div>
      <div class="rule-step-text">${escapeHtml(step.text)}</div>
      ${bulletsHtml}
    `;

    document.getElementById('rulePrevBtn').style.visibility = currentRuleStep === 0 ? 'hidden' : 'visible';
    document.getElementById('ruleNextBtn').textContent =
      currentRuleStep === steps.length - 1 ? t('btnStay') : t('btnNext');
  }

  // =========================================================================
  // 11. WAKE LOCK, PWA INSTALL, AND SAFE REINSTALL
  // =========================================================================
  async function syncWakeLock() {
    if (!('wakeLock' in navigator)) return;

    if (!wakeLockEnabled) {
      if (wakeLockSentinel) {
        try { await wakeLockSentinel.release(); } catch {}
        wakeLockSentinel = null;
      }
      return;
    }

    if (document.visibilityState !== 'visible') return;
    if (wakeLockSentinel && !wakeLockSentinel.released) return;

    try {
      wakeLockSentinel = await navigator.wakeLock.request('screen');
      wakeLockSentinel.addEventListener('release', () => {
        wakeLockSentinel = null;
      });
    } catch {
      // System battery saver or permission declined
    }
  }

  function isStandaloneMode() {
    return window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
  }

  function isIOSDevice() {
    return /iphone|ipad|ipod/i.test(window.navigator.userAgent || '') ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  function renderSettingsModal() {
    const setSwitch = (id, on) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.classList.toggle('on', on);
      el.setAttribute('aria-checked', String(on));
    };

    setSwitch('toggleWakeLock', wakeLockEnabled);
    setSwitch('toggleReloadGuard', reloadGuardEnabled);
    setSwitch('toggleSound', soundEnabled);
    setSwitch('toggleHaptics', hapticsEnabled);

    document.querySelectorAll('[data-theme-choice]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-theme-choice') === theme);
    });

    const hapDesc = document.getElementById('hapticsDesc');
    if (hapDesc) {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        hapDesc.textContent = t('setHapticsDesc');
      } else if (isIOSDevice()) {
        hapDesc.textContent = t('hapticsIosDesc');
      } else {
        hapDesc.textContent = t('hapticsUnsupported');
      }
    }

    const wlDesc = document.getElementById('wakeLockDesc');
    if (wlDesc) {
      if (!('wakeLock' in navigator)) {
        wlDesc.textContent = t('wakeLockUnsupported');
      } else if (wakeLockEnabled) {
        wlDesc.textContent = t('wakeLockActive');
      } else {
        wlDesc.textContent = t('setWakeLockDesc');
      }
    }

    // PWA Install UI
    const statusDesc = document.getElementById('pwaStatusDesc');
    const installBtn = document.getElementById('pwaInstallBtn');
    const iosToggleBtn = document.getElementById('pwaIosGuideToggleBtn');
    const iosGuideBox = document.getElementById('pwaIosGuideBox');

    if (isStandaloneMode()) {
      statusDesc.textContent = t('pwaInstalledDesc');
      installBtn.style.display = 'none';
      iosToggleBtn.style.display = 'none';
      iosGuideBox.style.display = 'none';
    } else if (deferredInstallPrompt) {
      statusDesc.textContent = t('pwaInstallDesc');
      installBtn.style.display = 'inline-flex';
      iosToggleBtn.style.display = 'none';
      iosGuideBox.style.display = 'none';
    } else {
      statusDesc.textContent = t('pwaInstallDesc');
      installBtn.style.display = 'none';
      iosToggleBtn.style.display = 'inline-flex';
      iosGuideBox.innerHTML = isIOSDevice() ? t('iosGuideHtml') : t('genericInstallGuideHtml');
    }
  }

  // Safely reinstall ONLY this app (scoped strictly to our folder & cache prefix!)
  async function safeReinstallApp() {
    // 1. Capture verified in-memory backup of all our isolated localStorage keys
    saveActiveGame();
    const snapshot = {};
    Object.values(KEYS).forEach((k) => {
      const val = safeGet(k, null);
      if (val !== null) snapshot[k] = val;
    });

    // 2. Unregister ONLY Service Worker(s) matching THIS app's exact scope URL
    try {
      if ('serviceWorker' in navigator) {
        const expectedScope = new URL('./', window.location.href).href;
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(
          regs
            .filter((reg) => reg.scope === expectedScope)
            .map((reg) => reg.unregister())
        );
      }
    } catch {
      // ignore if restricted
    }

    // 3. Delete ONLY caches belonging to THIS app (strictly CACHE_PREFIX)
    try {
      if ('caches' in window) {
        const cacheNames = await caches.keys();
        await Promise.all(
          cacheNames
            .filter((name) => name.startsWith(CACHE_PREFIX))
            .map((name) => caches.delete(name))
        );
      }
    } catch {
      // ignore
    }

    // 4. Verify & restore all saved keys in localStorage
    Object.keys(snapshot).forEach((k) => {
      safeSet(k, snapshot[k]);
    });
    safeSet(KEYS.reinstalledFlag, '1');

    // 5. Bypass reload guard intentionally for this controlled refresh
    reloadGuardEnabled = false;
    window.location.reload();
  }

  function registerIsolatedServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('./sw.js', { scope: './', updateViaCache: 'none' })
        .then((reg) => {
          swRegistration = reg;
          if (typeof reg.update === 'function') {
            reg.update().catch(() => {});
          }
        })
        .catch(() => {
          // Dev iframe or unsupported origin
        });
    });
  }

  // =========================================================================
  // 12. THEME & LANGUAGE APPLICATION
  // =========================================================================
  function applyTheme() {
    const isLight = theme === 'light';
    document.documentElement.classList.toggle('light', isLight);
    const metaTheme = document.getElementById('metaThemeColor');
    if (metaTheme) {
      metaTheme.setAttribute('content', isLight ? '#F4F6F9' : '#0B1418');
    }
  }

  function applyLanguage() {
    document.documentElement.lang = lang;
    document.title = t('appPageTitle');
    const badge = document.getElementById('langBadgeText');
    if (badge) badge.textContent = lang.toUpperCase();

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      const val = t(key);
      if (typeof val === 'string') el.textContent = val;
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      const val = t(key);
      if (typeof val === 'string') el.setAttribute('placeholder', val);
    });

    renderHomeScreen();
    renderSetupDecksScreen();
    renderSetupRoundsScreen();
    if (currentScreen === 'game') renderGameScreen(false);
    if (currentScreen === 'results') renderResultsScreen();
    renderSettingsModal();
    renderRulesModal();
    renderTimerTuneModal();
    renderScoreboardModal();
    renderDecksModal();
    prepareExitModal();
  }

  // =========================================================================
  // 13. CUSTOM DECK IMPORT & EXPORT
  // =========================================================================
  function exportDeckJson(deckId) {
    const deck = getAllDecks().find((d) => d.id === deckId);
    if (!deck) return;
    const localizedCards = (deck.cards || []).map((card) => {
      const out = { id: card.id };
      const cat = getLocalizedCategory(deck.id, card);
      if (cat) out.category = cat;
      out.questions = (card.questions || []).map((q, qi) => {
        const loc = getLocalizedQuestion(deck.id, card.id, qi, q);
        const item = { text: loc.text, answer: loc.answer };
        if (loc.source) item.source = loc.source;
        if (loc.comment) item.comment = loc.comment;
        return item;
      });
      return out;
    });
    const blob = new Blob([JSON.stringify({ name: deck.name, cards: localizedCards }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = (deck.name || 'deck').replace(/[^a-zа-я0-9_-]/gi, '_') + '.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImportCustomDeck() {
    const nameInput = document.getElementById('customDeckNameInput');
    const textInput = document.getElementById('customDeckTextInput');
    const rawText = (textInput.value || '').trim();
    if (!rawText) {
      showToast(t('toastImportEmpty'));
      return;
    }

    let parsedCards = [];
    let deckName = (nameInput.value || '').trim() || t('customDeckFallback');

    if (rawText.startsWith('{') || rawText.startsWith('[')) {
      try {
        const parsed = JSON.parse(rawText);
        if (Array.isArray(parsed)) {
          parsedCards = parsed;
        } else if (parsed && typeof parsed === 'object') {
          deckName = parsed.name || deckName;
          parsedCards = parsed.cards || parsed.questions || [];
        }
      } catch {
        showToast(t('toastImportJsonErr'));
        return;
      }
    } else {
      const blocks = rawText.split(/==+|Карточка\s+(\d+)/gi);
      let curId = 1;
      blocks.forEach((b) => {
        if (!b || !b.trim()) return;
        if (/^\d+$/.test(b.trim())) {
          curId = parseInt(b.trim(), 10);
          return;
        }
        const lines = b.trim().split(/\r?\n/);
        const qList = [];
        const aList = [];
        let sec = 'q';
        lines.forEach((line) => {
          const clean = line.trim();
          if (!clean) return;
          const low = clean.toLowerCase();
          if (low.startsWith('ответы') || low.startsWith('answers')) { sec = 'a'; return; }
          if (low.startsWith('вопросы') || low.startsWith('questions')) { sec = 'q'; return; }
          if (sec === 'q') qList.push(clean);
          else aList.push(clean);
        });

        const questions = [];
        qList.forEach((qLine, idx) => {
          const qm = qLine.match(/^(\d+)\.\s*(.*)/);
          const qText = qm ? qm[2] : qLine;
          const aLine = aList[idx] || '';
          const am = aLine.match(/^(\d+)\.\s*(.*)/);
          if (qText) {
            questions.push({ text: qText, answer: am ? am[2] : (aLine || '—') });
          }
        });

        if (questions.length > 0) {
          parsedCards.push({ id: curId++, questions });
        }
      });
    }

    if (!Array.isArray(parsedCards) || parsedCards.length === 0) {
      showToast(t('toastImportNoCards'));
      return;
    }

    const newDeck = {
      id: 'custom_' + Date.now(),
      name: deckName,
      cards: parsedCards,
      createdAt: new Date().toISOString()
    };

    customSets.push(newDeck);
    safeSetJSON(KEYS.customSets, customSets);
    setupSelectedSetIds.push(newDeck.id);
    safeSetJSON(KEYS.setupSets, setupSelectedSetIds);

    nameInput.value = '';
    textInput.value = '';
    playSound('reveal');
    showToast(t('toastDeckImported'));
    currentDeckTab = 'list';
    renderDecksModal();
    renderSetupDecksScreen();
    renderHomeScreen();
  }

  // =========================================================================
  // 14. EVENT WIRING
  // =========================================================================
  function bindEvents() {
    // Header: Logo -> Exit Modal, Language Toggle, Settings Modal
    document.getElementById('logoExitTrigger').addEventListener('click', () => openModal('modal-exit'));

    document.getElementById('langToggleBtn').addEventListener('click', () => {
      playSound('click');
      lang = lang === 'ru' ? 'en' : 'ru';
      safeSet(KEYS.lang, lang);
      applyLanguage();
    });

    document.getElementById('settingsTriggerBtn').addEventListener('click', () => openModal('modal-settings'));

    // Modal close buttons & backdrop click
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playSound('click');
        closeModal(btn.getAttribute('data-close-modal'));
      });
    });

    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) {
          closeModal(backdrop.id);
        }
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-backdrop.open').forEach((m) => m.classList.remove('open'));
      }
    });

    // Confirm Modal Accept
    document.getElementById('confirmModalAcceptBtn').addEventListener('click', () => {
      closeModal('modal-confirm');
      if (typeof pendingConfirmAction === 'function') {
        const fn = pendingConfirmAction;
        pendingConfirmAction = null;
        fn();
      }
    });

    // Exit Modal actions
    document.getElementById('exitGoHomeBtn').addEventListener('click', () => {
      playSound('click');
      saveActiveGame();
      closeModal('modal-exit');
      showScreen('home', 'back');
    });

    document.getElementById('exitDeleteGameBtn').addEventListener('click', () => {
      closeModal('modal-exit');
      promptDeleteActiveGame();
    });

    // Home Screen actions
    document.getElementById('homeStartPrimaryBtn').addEventListener('click', () => {
      playSound('click');
      showScreen('setup-decks', 'forward');
    });

    document.getElementById('homeStartNewSecondaryBtn').addEventListener('click', () => {
      playSound('click');
      showScreen('setup-decks', 'forward');
    });

    document.getElementById('homeContinueBtn').addEventListener('click', () => {
      playSound('click');
      showScreen('game', 'forward');
      triggerCardAnimation('anim-deal');
    });

    document.getElementById('homeDeleteGameBtn').addEventListener('click', () => {
      playSound('click');
      promptDeleteActiveGame();
    });

    document.getElementById('homeDecksBtn').addEventListener('click', () => {
      currentDeckTab = 'list';
      openModal('modal-decks');
    });
    document.getElementById('homeScoreboardBtn').addEventListener('click', () => openModal('modal-scoreboard'));
    document.getElementById('homeRulesBtn').addEventListener('click', () => openModal('modal-rules'));

    // Setup Step 1 (Decks)
    document.getElementById('setupDecksBackBtn').addEventListener('click', () => {
      playSound('click');
      showScreen('home', 'back');
    });

    document.getElementById('setupDecksList').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-toggle-deck]');
      if (!btn) return;
      const deckId = btn.getAttribute('data-toggle-deck');
      playSound('click');
      if (setupSelectedSetIds.includes(deckId)) {
        if (setupSelectedSetIds.length <= 1) {
          showToast(t('toastNeedDeck'));
          return;
        }
        setupSelectedSetIds = setupSelectedSetIds.filter((x) => x !== deckId);
      } else {
        setupSelectedSetIds.push(deckId);
      }
      safeSetJSON(KEYS.setupSets, setupSelectedSetIds);
      renderSetupDecksScreen();
    });

    document.getElementById('setupManageDecksBtn').addEventListener('click', () => {
      currentDeckTab = 'list';
      openModal('modal-decks');
    });

    document.getElementById('setupNextToRoundsBtn').addEventListener('click', () => {
      playSound('click');
      showScreen('setup-rounds', 'forward');
    });

    // Setup Step 2 (Rounds & Timer)
    document.getElementById('setupRoundsBackBtn').addEventListener('click', () => {
      playSound('click');
      showScreen('setup-decks', 'back');
    });

    document.querySelectorAll('.round-choice').forEach((btn) => {
      btn.addEventListener('click', () => {
        playSound('click');
        setupRoundsCount = parseInt(btn.getAttribute('data-rounds'), 10);
        safeSet(KEYS.setupRounds, String(setupRoundsCount));
        renderSetupRoundsScreen();
      });
    });

    document.querySelectorAll('#setupTimerPresets .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sec = parseInt(btn.getAttribute('data-sec'), 10);
        setTimerDuration(sec);
      });
    });

    document.getElementById('setupPlayersBtn').addEventListener('click', () => openModal('modal-scoreboard'));
    document.getElementById('launchGameBtn').addEventListener('click', startNewMatch);

    // Active Game Screen
    document.getElementById('gameScoreboardBtn').addEventListener('click', () => openModal('modal-scoreboard'));
    document.getElementById('gameRedrawBtn').addEventListener('click', handleRedrawCard);
    document.getElementById('timerModeThinkingBtn').addEventListener('click', () => setTimerMode('thinking'));
    document.getElementById('timerModeBettingBtn').addEventListener('click', () => setTimerMode('betting'));
    document.getElementById('timerToggleBtn').addEventListener('click', toggleTimer);
    document.getElementById('timerResetBtn').addEventListener('click', () => resetTimer(false));
    document.getElementById('timerTuneTrigger').addEventListener('click', () => openModal('modal-timer'));
    document.getElementById('timerTuneTextBtn').addEventListener('click', () => openModal('modal-timer'));
    document.getElementById('btnRevealAnswer').addEventListener('click', handleRevealAnswer);
    document.getElementById('btnAwardPoints').addEventListener('click', () => openModal('modal-scoreboard'));
    document.getElementById('btnNextRound').addEventListener('click', handleNextRound);

    // Timer Tune Modal
    document.querySelectorAll('#timerModalPresets .preset-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        setTimerDuration(parseInt(btn.getAttribute('data-sec'), 10));
      });
    });
    document.getElementById('timerMinus5Btn').addEventListener('click', () => setTimerDuration(timerDuration - 5));
    document.getElementById('timerPlus5Btn').addEventListener('click', () => setTimerDuration(timerDuration + 5));

    // Results Screen
    document.getElementById('resultsHomeBtn').addEventListener('click', () => {
      playSound('click');
      showScreen('home', 'back');
    });
    document.getElementById('resultsPlayAgainBtn').addEventListener('click', () => {
      playSound('click');
      showScreen('setup-decks', 'forward');
    });

    // Settings Modal
    document.getElementById('toggleWakeLock').addEventListener('click', async () => {
      playSound('click');
      wakeLockEnabled = !wakeLockEnabled;
      safeSet(KEYS.wakeLock, String(wakeLockEnabled));
      await syncWakeLock();
      renderSettingsModal();
      showToast(wakeLockEnabled ? t('toastWakeLockOn') : t('toastWakeLockOff'));
    });

    document.getElementById('toggleReloadGuard').addEventListener('click', () => {
      playSound('click');
      reloadGuardEnabled = !reloadGuardEnabled;
      safeSet(KEYS.reloadGuard, String(reloadGuardEnabled));
      renderSettingsModal();
    });

    document.getElementById('toggleSound').addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      safeSet(KEYS.sound, String(soundEnabled));
      if (soundEnabled) {
        getAudioContext();
        playSound('reveal');
      } else {
        triggerHaptic('click');
      }
      renderSettingsModal();
      showToast(soundEnabled ? t('toastSoundOn') : t('toastSoundOff'));
    });

    document.getElementById('toggleHaptics').addEventListener('click', () => {
      hapticsEnabled = !hapticsEnabled;
      safeSet(KEYS.haptics, String(hapticsEnabled));
      if (hapticsEnabled) {
        triggerHaptic('reveal');
      }
      if (soundEnabled) {
        const prevHaptics = hapticsEnabled;
        hapticsEnabled = false;
        playSound('click');
        hapticsEnabled = prevHaptics;
      }
      renderSettingsModal();
      showToast(hapticsEnabled ? t('toastHapticsOn') : t('toastHapticsOff'));
    });

    document.querySelectorAll('[data-theme-choice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextTheme = btn.getAttribute('data-theme-choice');
        if (nextTheme === theme) return;
        playSound('click');
        theme = nextTheme === 'light' ? 'light' : 'dark';
        safeSet(KEYS.theme, theme);
        applyTheme();
        renderSettingsModal();
      });
    });

    document.getElementById('pwaInstallBtn').addEventListener('click', async () => {
      if (!deferredInstallPrompt) return;
      playSound('click');
      deferredInstallPrompt.prompt();
      try {
        const choice = await deferredInstallPrompt.userChoice;
        if (choice && choice.outcome === 'accepted') {
          deferredInstallPrompt = null;
          showToast(t('toastInstalled'));
        }
      } catch {}
      renderSettingsModal();
    });

    document.getElementById('pwaIosGuideToggleBtn').addEventListener('click', () => {
      playSound('click');
      const box = document.getElementById('pwaIosGuideBox');
      box.style.display = box.style.display === 'none' ? 'block' : 'none';
    });

    document.getElementById('reinstallAppBtn').addEventListener('click', () => {
      playSound('click');
      openConfirmDialog({
        title: t('confirmReinstallTitle'),
        text: t('confirmReinstallText'),
        confirmLabel: t('btnConfirm'),
        isDanger: false,
        onConfirm: safeReinstallApp
      });
    });

    // Scoreboard Modal
    document.getElementById('addPlayerForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('newPlayerInput');
      if (addPlayerByName(input.value)) {
        input.value = '';
      }
    });

    document.getElementById('savedPlayersChips').addEventListener('click', (e) => {
      const addBtn = e.target.closest('[data-quick-add-player]');
      if (addBtn) {
        addPlayerByName(addBtn.getAttribute('data-quick-add-player'));
        return;
      }
      const forgetBtn = e.target.closest('[data-forget-player]');
      if (forgetBtn) {
        const name = forgetBtn.getAttribute('data-forget-player');
        playSound('click');
        savedPlayerNames = savedPlayerNames.filter((n) => n.toLowerCase() !== name.toLowerCase());
        safeSetJSON(KEYS.savedPlayers, savedPlayerNames);
        renderSavedPlayersChips();
      }
    });

    document.getElementById('scoreboardList').addEventListener('click', (e) => {
      const stepBtn = e.target.closest('[data-score-id]');
      if (stepBtn) {
        const id = stepBtn.getAttribute('data-score-id');
        const delta = parseInt(stepBtn.getAttribute('data-delta'), 10);
        const player = scoreboard.find((p) => p.id === id);
        if (player) {
          playSound('click');
          player.score = Math.max(0, player.score + delta);
          safeSetJSON(KEYS.scoreboard, scoreboard);
          renderScoreboardModal(id);
          if (currentScreen === 'results') renderResultsScreen();
        }
        return;
      }

      const delBtn = e.target.closest('[data-del-player]');
      if (delBtn) {
        const id = delBtn.getAttribute('data-del-player');
        playSound('click');
        scoreboard = scoreboard.filter((p) => p.id !== id);
        safeSetJSON(KEYS.scoreboard, scoreboard);
        renderScoreboardModal();
        syncPlayerCounts();
      }
    });

    document.getElementById('resetScoresBtn').addEventListener('click', () => {
      if (scoreboard.length === 0) return;
      playSound('click');
      openConfirmDialog({
        title: t('confirmResetScoresTitle'),
        text: t('confirmResetScoresText'),
        confirmLabel: t('btnReset'),
        onConfirm: () => {
          scoreboard.forEach((p) => { p.score = 0; });
          safeSetJSON(KEYS.scoreboard, scoreboard);
          renderScoreboardModal();
          if (currentScreen === 'results') renderResultsScreen();
        }
      });
    });

    // Decks Modal
    document.querySelectorAll('[data-deck-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playSound('click');
        currentDeckTab = btn.getAttribute('data-deck-tab');
        renderDecksModal();
      });
    });

    document.getElementById('clearHistoryBtn').addEventListener('click', () => {
      playSound('click');
      openConfirmDialog({
        title: t('confirmClearHistoryTitle'),
        text: t('confirmClearHistoryText'),
        confirmLabel: t('btnReset'),
        onConfirm: () => {
          usedQuestions = [];
          readHistory = [];
          safeSetJSON(KEYS.usedQuestions, []);
          safeSetJSON(KEYS.readHistory, []);
          renderDecksModal();
          renderSetupDecksScreen();
          renderHomeScreen();
          if (currentScreen === 'game') renderGameScreen(false);
          showToast(t('toastHistoryCleared'));
        }
      });
    });

    document.getElementById('libraryDecksContainer').addEventListener('click', (e) => {
      const expBtn = e.target.closest('[data-export-deck]');
      if (expBtn) {
        playSound('click');
        exportDeckJson(expBtn.getAttribute('data-export-deck'));
        return;
      }
      const delBtn = e.target.closest('[data-delete-deck]');
      if (delBtn) {
        const id = delBtn.getAttribute('data-delete-deck');
        playSound('click');
        openConfirmDialog({
          title: t('confirmDeleteDeckTitle'),
          text: t('confirmDeleteDeckText'),
          confirmLabel: t('btnDelete'),
          onConfirm: () => {
            customSets = customSets.filter((c) => c.id !== id);
            safeSetJSON(KEYS.customSets, customSets);
            sanitizeSelectedDecks();
            renderDecksModal();
            renderSetupDecksScreen();
            renderHomeScreen();
            showToast(t('toastDeckDeleted'));
          }
        });
      }
    });

    document.getElementById('historySearchInput').addEventListener('input', renderReadHistoryList);

    document.getElementById('insertTemplateBtn').addEventListener('click', () => {
      playSound('click');
      document.getElementById('customDeckNameInput').value = lang === 'ru' ? 'Моя викторина' : 'My Quiz Deck';
      document.getElementById('customDeckTextInput').value = lang === 'ru'
        ? 'Карточка 1\nВопросы\n1. Сколько метров в самом длинном жемчужном ожерелье?\n2. В каком году появилась игра «Pac-Man»?\n\nОтветы\n1. 222 м\n2. 1979 г.'
        : 'Card 1\nQuestions\n1. How many meters long is the longest pearl necklace?\n2. In what year was Pac-Man released?\n\nAnswers\n1. 222 m\n2. 1979';
    });

    document.getElementById('importDeckSubmitBtn').addEventListener('click', handleImportCustomDeck);

    // Rules Modal
    document.querySelectorAll('#rulesStepTabs [data-rule-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playSound('click');
        currentRuleStep = parseInt(btn.getAttribute('data-rule-step'), 10);
        renderRulesModal();
      });
    });

    document.getElementById('rulePrevBtn').addEventListener('click', () => {
      playSound('click');
      currentRuleStep = Math.max(0, currentRuleStep - 1);
      renderRulesModal();
    });

    document.getElementById('ruleNextBtn').addEventListener('click', () => {
      playSound('click');
      const total = t('rulesSteps').length;
      if (currentRuleStep >= total - 1) {
        closeModal('modal-rules');
      } else {
        currentRuleStep += 1;
        renderRulesModal();
      }
    });

    // Global PWA & Safeguard Listeners
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      renderSettingsModal();
    });

    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      renderSettingsModal();
      showToast(t('toastInstalled'));
    });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        saveActiveGame();
      } else {
        syncWakeLock();
      }
    });

    // Re-engage Wake Lock & unlock Web Audio on user gesture (for mobile Safari/Chrome policies)
    document.addEventListener('pointerdown', () => {
      if (wakeLockEnabled && !wakeLockSentinel) {
        syncWakeLock();
      }
      if (soundEnabled && (!audioCtx || audioCtx.state === 'suspended')) {
        getAudioContext();
      }
    }, { passive: true });

    window.addEventListener('pagehide', () => {
      saveActiveGame();
    });

    window.addEventListener('beforeunload', (e) => {
      saveActiveGame();
      if (reloadGuardEnabled && gameState && gameState.isActive && currentScreen === 'game') {
        e.preventDefault();
        e.returnValue = '';
      }
    });
  }

  function syncPlayerCounts() {
    const badge = document.getElementById('gamePlayersCountBadge');
    if (badge) badge.textContent = String(scoreboard.length);
    if (currentScreen === 'setup-rounds') renderSetupRoundsScreen();
    if (currentScreen === 'results') renderResultsScreen();
  }

  function promptDeleteActiveGame() {
    openConfirmDialog({
      title: t('confirmDeleteGameTitle'),
      text: t('confirmDeleteGameText'),
      confirmLabel: t('btnDelete'),
      onConfirm: () => {
        playSound('click');
        pauseTimerSilent();
        gameState = null;
        saveActiveGame();
        showScreen('home', 'back');
        showToast(t('toastGameDeleted'));
      }
    });
  }

  // =========================================================================
  // 15. BOOTSTRAP
  // =========================================================================
  applyTheme();
  bindEvents();
  applyLanguage();
  registerIsolatedServiceWorker();
  syncWakeLock();

  // Always boot cleanly onto the Home screen (with Continue button ready if a match is saved!)
  showScreen('home', 'forward');

  if (safeGet(KEYS.reinstalledFlag, '') === '1') {
    safeRemove(KEYS.reinstalledFlag);
    setTimeout(() => showToast(t('toastReinstalled')), 350);
  }
})();
