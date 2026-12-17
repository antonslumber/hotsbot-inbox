export type AppLanguage = 'az' | 'en' | 'ru';

export const APP_LANGUAGE_STORAGE_KEY = 'hotsbot_inbox_lang';

export interface Translations {
  // Dates
  today: string;
  yesterday: string;
  months: string[];

  // Statuses
  statusNeedsHuman: string;
  statusAiActive: string;
  statusAssigned: string;
  statusResolved: string;

  // Top bar
  tabAllConversations: string;
  tabNeedsHuman: string;
  tabAiActive: string;
  tabResolved: string;
  crmLoading: string;
  crmSyncing: string;
  crmLive: string;
  crmConnecting: string;

  // Left column
  searchPlaceholder: string;
  channelAll: string;
  channelWeb: string;
  conversationsLabel: string;
  sortLatestMsg: string;
  sortFirstMsg: string;
  sortNewest: string;
  sortOldest: string;
  loadingConversations: string;
  noConversationsTitle: string;
  noConversationsHint: string;
  noConversationsFilterHint: string;
  loadingMoreConversations: string;

  // Center column
  backToConversations: string;
  openCustomerPanelTitle: string;
  customerBtn: string;
  needsHumanBanner: string;
  aiDraftBtn: string;
  loadingOlderMessages: string;
  noSelectionTitle: string;
  noSelectionLoading: string;
  noSelectionHint: string;
  noSelectionMobileBtn: string;
  internalNoteLabel: string;
  deleteNoteTitle: string;
  voiceMessageLabel: string;
  downloadLabel: string;
  audioUnsupported: string;
  audioPlayError: string;
  attachmentPlaceholder: string;
  composerPlaceholder: string;
  liveAgentLabel: string;
  addMediaTitle: string;
  aiDraftTitle: string;
  aiDraftShort: string;
  sendBtn: string;
  sendTitleReady: string;
  sendTitleEmpty: string;

  // Right column
  backToMessages: string;
  customerPanelTitle: string;
  editBtn: string;
  liveAgentMode: string;
  aiActiveTitle: string;
  aiPausedDesc: string;
  aiActiveDesc: string;
  resumeAiBtn: string;
  pauseAiBtn: string;
  resumeAiTitle: string;
  pauseAiTitle: string;
  aiSummaryTitle: string;
  classificationTitle: string;
  priorityLabel: string;
  intentLabel: string;
  sentimentLabel: string;
  sentimentUrgent: string;
  sentimentNegative: string;
  sentimentNeutral: string;
  sentimentPositive: string;
  customerInfoTitle: string;
  channelLabel: string;
  accountPhoneLabel: string;
  emailLabel: string;
  assignedAgentLabel: string;
  unassignedLabel: string;
  companyCardTitle: string;
  industryLabel: string;
  sizeLabel: string;
  tagsTitle: string;
  internalNotesTitle: string;
  notesCountSuffix: string;
  noNotesYet: string;
  noteInputPlaceholder: string;
  noteTeamOnly: string;
  addNoteBtn: string;

  // Edit Modal
  editModalTitle: string;
  closeBtn: string;
  saveBtn: string;
  savingBtn: string;
  cancelBtn: string;
  personSectionTitle: string;
  companySectionTitle: string;
  fullNameLabel: string;
  jobTitleLabel: string;
  companyNameLabel: string;
}

export const TRANSLATIONS: Record<AppLanguage, Translations> = {
  az: {
    today: 'Bugün',
    yesterday: 'Dünən',
    months: ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'İyun', 'İyul', 'Avqust', 'Sentyabr', 'Oktyabr', 'Noyabr', 'Dekabr'],

    statusNeedsHuman: 'İnsan Gözləyir',
    statusAiActive: 'AI Aktiv',
    statusAssigned: 'Təhvil verilib',
    statusResolved: 'Tamamlandı',

    tabAllConversations: 'Bütün söhbətlər',
    tabNeedsHuman: 'İnsan gözləyir',
    tabAiActive: 'AI aktiv',
    tabResolved: 'Həll edilmiş',
    crmLoading: 'Yüklənir...',
    crmSyncing: 'Sinxronlaşdırılır...',
    crmLive: 'CRM Canlı',
    crmConnecting: 'CRM Qoşulur...',

    searchPlaceholder: 'Axtar...',
    channelAll: 'Hamısı',
    channelWeb: 'Veb',
    conversationsLabel: 'Söhbətlər',
    sortLatestMsg: '🕒 Ən son mesaj',
    sortFirstMsg: '⌛ İlk mesaj',
    sortNewest: 'Ən yeni',
    sortOldest: 'Ən köhnə',
    loadingConversations: 'Söhbətlər yüklənir...',
    noConversationsTitle: 'Söhbət tapılmadı',
    noConversationsHint: 'Sıralamaya uyğun söhbətlər avtomatik gətirilir...',
    noConversationsFilterHint: 'Seçilmiş filtr və ya axtarış üzrə söhbət yoxdur.',
    loadingMoreConversations: 'Daha çox söhbət yüklənir...',

    backToConversations: 'Söhbətlər',
    openCustomerPanelTitle: 'Müştəri təfərrüatları panelini aç',
    customerBtn: 'Müştəri',
    needsHumanBanner: 'Müştəri fərdi xidmət tələb etdi. Süni intellekt dayandırılıb, menecer cavabı gözlənilir.',
    aiDraftBtn: 'AI ilə təklif hazırla',
    loadingOlderMessages: 'Əvvəlki mesajlar yüklənir...',
    noSelectionTitle: 'Söhbət seçilməyib',
    noSelectionLoading: 'CRM qeydləri gətirilir...',
    noSelectionHint: 'Sol paneldən söhbət seçin və ya yeni daxil olan mesajları gözləyin.',
    noSelectionMobileBtn: 'Söhbətlər siyahısı',
    internalNoteLabel: '🔒 Daxili Qeyd',
    deleteNoteTitle: 'Bu qeydi sil',
    voiceMessageLabel: 'Səsli Mesaj (Audio)',
    downloadLabel: 'Yüklə',
    audioUnsupported: 'Brauzeriniz bu audio formatını birbaşa dəstəkləmir.',
    audioPlayError: 'Səs faylını oxutmaq mümkün olmadı. Zəhmət olmasa yuxarıdakı "Yüklə" linkinə klikləyin.',
    attachmentPlaceholder: 'Attachment URL (Şəkil, Audio, Video və ya fayl linki daxil edin)...',
    composerPlaceholder: 'Cavabınızı yazın... (Enter göndərir, Shift+Enter yeni sətir)',
    liveAgentLabel: 'Canlı Agent',
    addMediaTitle: 'Media əlavə et (Audio, Şəkil, Video URL)',
    aiDraftTitle: 'Süni intellekt köməyi ilə avtomatik cavab qaralaması yarat',
    aiDraftShort: 'AI Qaralama',
    sendBtn: 'Göndər',
    sendTitleReady: 'Mesajı göndər',
    sendTitleEmpty: 'Mesaj mətni və ya media linki daxil edin',

    backToMessages: 'Mesajlara qayıt',
    customerPanelTitle: 'Müştəri paneli',
    editBtn: 'Redaktə et',
    liveAgentMode: 'Canlı Agent Rejimi',
    aiActiveTitle: 'Hotsbot AI Aktivdir',
    aiPausedDesc: 'AI avtomatik cavabları dayandırılıb',
    aiActiveDesc: 'AI avtomatik cavablandırır',
    resumeAiBtn: 'AI Qoş',
    pauseAiBtn: 'Dayandır',
    resumeAiTitle: 'AI avtomatik cavabları yenidən aktivləşdir',
    pauseAiTitle: 'AI dayandır və canlı rejimə keç',
    aiSummaryTitle: 'AI Xülasə & Təhlil',
    classificationTitle: 'Təsnifat (AI & Prioritet)',
    priorityLabel: 'Prioritet',
    intentLabel: 'Niyyət (Intent)',
    sentimentLabel: 'Sentiment',
    sentimentUrgent: 'Təcili (Urgent)',
    sentimentNegative: 'Mənfi (Negative)',
    sentimentNeutral: 'Neytral (Neutral)',
    sentimentPositive: 'Müsbət (Positive)',
    customerInfoTitle: 'Müştəri məlumatları (People)',
    channelLabel: 'Kanal',
    accountPhoneLabel: 'Hesab/Tel',
    emailLabel: 'E-poçt',
    assignedAgentLabel: 'Məsul',
    unassignedLabel: 'Menecer',
    companyCardTitle: 'Şirkət (Company)',
    industryLabel: 'Sahə',
    sizeLabel: 'Ölçü',
    tagsTitle: 'Teqlər',
    internalNotesTitle: 'Daxili Qeydlər',
    notesCountSuffix: 'qeyd',
    noNotesYet: 'Hələ daxili qeyd əlavə edilməyib.',
    noteInputPlaceholder: 'Daxili qeyd yazın... (Enter əlavə edir, Shift+Enter yeni sətir)',
    noteTeamOnly: 'Yalnız komandaya görünür',
    addNoteBtn: 'Əlavə et',

    editModalTitle: 'Müştəri və Şirkət Məlumatlarını Redaktə Et',
    closeBtn: 'Bağla',
    saveBtn: 'Yadda saxla',
    savingBtn: 'Saxlanılır...',
    cancelBtn: 'Ləğv et',
    personSectionTitle: 'Şəxs (People)',
    companySectionTitle: 'Şirkət (Company)',
    fullNameLabel: 'Ad və Soyad',
    jobTitleLabel: 'Vəzifə',
    companyNameLabel: 'Şirkət Adı',
  },

  en: {
    today: 'Today',
    yesterday: 'Yesterday',
    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],

    statusNeedsHuman: 'Needs Human',
    statusAiActive: 'AI Active',
    statusAssigned: 'Assigned',
    statusResolved: 'Resolved',

    tabAllConversations: 'All Conversations',
    tabNeedsHuman: 'Needs Human',
    tabAiActive: 'AI Active',
    tabResolved: 'Resolved',
    crmLoading: 'Loading...',
    crmSyncing: 'Syncing...',
    crmLive: 'CRM Live',
    crmConnecting: 'Connecting...',

    searchPlaceholder: 'Search...',
    channelAll: 'All',
    channelWeb: 'Web',
    conversationsLabel: 'Conversations',
    sortLatestMsg: '🕒 Latest message',
    sortFirstMsg: '⌛ Oldest message',
    sortNewest: 'Newest',
    sortOldest: 'Oldest',
    loadingConversations: 'Loading conversations...',
    noConversationsTitle: 'No conversations found',
    noConversationsHint: 'Loading conversations matching the current sort...',
    noConversationsFilterHint: 'No conversations match the selected filter or search.',
    loadingMoreConversations: 'Loading more conversations...',

    backToConversations: 'Conversations',
    openCustomerPanelTitle: 'Open customer details panel',
    customerBtn: 'Customer',
    needsHumanBanner: 'Customer requested human assistance. AI is paused; awaiting agent reply.',
    aiDraftBtn: 'Draft with AI',
    loadingOlderMessages: 'Loading older messages...',
    noSelectionTitle: 'No conversation selected',
    noSelectionLoading: 'Fetching CRM records...',
    noSelectionHint: 'Select a conversation from the left panel or wait for incoming messages.',
    noSelectionMobileBtn: 'Conversations List',
    internalNoteLabel: '🔒 Internal Note',
    deleteNoteTitle: 'Delete this note',
    voiceMessageLabel: 'Voice Message (Audio)',
    downloadLabel: 'Download',
    audioUnsupported: 'Your browser does not support playing this audio format directly.',
    audioPlayError: 'Unable to play this audio file. Please click "Download" above.',
    attachmentPlaceholder: 'Attachment URL (Enter image, audio, video, or file link)...',
    composerPlaceholder: 'Type your reply... (Enter to send, Shift+Enter for new line)',
    liveAgentLabel: 'Live Agent',
    addMediaTitle: 'Attach media (Audio, Image, Video URL)',
    aiDraftTitle: 'Generate an AI reply draft',
    aiDraftShort: 'AI Draft',
    sendBtn: 'Send',
    sendTitleReady: 'Send message',
    sendTitleEmpty: 'Enter a message or media URL',

    backToMessages: 'Back to messages',
    customerPanelTitle: 'Customer Panel',
    editBtn: 'Edit',
    liveAgentMode: 'Live Agent Mode',
    aiActiveTitle: 'Hotsbot AI Active',
    aiPausedDesc: 'AI automatic replies are paused',
    aiActiveDesc: 'AI is replying automatically',
    resumeAiBtn: 'Resume AI',
    pauseAiBtn: 'Pause AI',
    resumeAiTitle: 'Re-enable AI automatic replies',
    pauseAiTitle: 'Pause AI and switch to live agent mode',
    aiSummaryTitle: 'AI Summary & Analysis',
    classificationTitle: 'Classification (AI & Priority)',
    priorityLabel: 'Priority',
    intentLabel: 'Intent',
    sentimentLabel: 'Sentiment',
    sentimentUrgent: 'Urgent',
    sentimentNegative: 'Negative',
    sentimentNeutral: 'Neutral',
    sentimentPositive: 'Positive',
    customerInfoTitle: 'Customer Details (People)',
    channelLabel: 'Channel',
    accountPhoneLabel: 'Handle / Phone',
    emailLabel: 'Email',
    assignedAgentLabel: 'Assigned',
    unassignedLabel: 'Unassigned',
    companyCardTitle: 'Company',
    industryLabel: 'Industry',
    sizeLabel: 'Size',
    tagsTitle: 'Tags',
    internalNotesTitle: 'Internal Notes',
    notesCountSuffix: 'notes',
    noNotesYet: 'No internal notes added yet.',
    noteInputPlaceholder: 'Write an internal note... (Enter to add, Shift+Enter for new line)',
    noteTeamOnly: 'Visible to team only',
    addNoteBtn: 'Add',

    editModalTitle: 'Edit Customer & Company Details',
    closeBtn: 'Close',
    saveBtn: 'Save',
    savingBtn: 'Saving...',
    cancelBtn: 'Cancel',
    personSectionTitle: 'Person (People)',
    companySectionTitle: 'Company',
    fullNameLabel: 'Full Name',
    jobTitleLabel: 'Job Title',
    companyNameLabel: 'Company Name',
  },

  ru: {
    today: 'Сегодня',
    yesterday: 'Вчера',
    months: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'],

    statusNeedsHuman: 'Нужен агент',
    statusAiActive: 'ИИ активен',
    statusAssigned: 'Передано',
    statusResolved: 'Завершено',

    tabAllConversations: 'Все диалоги',
    tabNeedsHuman: 'Нужен агент',
    tabAiActive: 'ИИ активен',
    tabResolved: 'Завершённые',
    crmLoading: 'Загрузка...',
    crmSyncing: 'Синхронизация...',
    crmLive: 'CRM Онлайн',
    crmConnecting: 'Подключение...',

    searchPlaceholder: 'Поиск...',
    channelAll: 'Все',
    channelWeb: 'Веб',
    conversationsLabel: 'Диалоги',
    sortLatestMsg: '🕒 Последнее сообщение',
    sortFirstMsg: '⌛ Первое сообщение',
    sortNewest: 'Новые',
    sortOldest: 'Старые',
    loadingConversations: 'Загрузка диалогов...',
    noConversationsTitle: 'Диалоги не найдены',
    noConversationsHint: 'Загружаем диалоги согласно сортировке...',
    noConversationsFilterHint: 'Нет диалогов по выбранному фильтру или поиску.',
    loadingMoreConversations: 'Загрузка следующих диалогов...',

    backToConversations: 'Диалоги',
    openCustomerPanelTitle: 'Открыть панель клиента',
    customerBtn: 'Клиент',
    needsHumanBanner: 'Клиент запросил помощь оператора. ИИ приостановлен, ожидается ответ менеджера.',
    aiDraftBtn: 'Черновик ИИ',
    loadingOlderMessages: 'Загрузка ранних сообщений...',
    noSelectionTitle: 'Диалог не выбран',
    noSelectionLoading: 'Загрузка записей CRM...',
    noSelectionHint: 'Выберите диалог слева или дождитесь новых входящих сообщений.',
    noSelectionMobileBtn: 'Список диалогов',
    internalNoteLabel: '🔒 Внутренняя заметка',
    deleteNoteTitle: 'Удалить заметку',
    voiceMessageLabel: 'Голосовое сообщение',
    downloadLabel: 'Скачать',
    audioUnsupported: 'Ваш браузер не поддерживает прямое воспроизведение этого аудиоформата.',
    audioPlayError: 'Не удалось воспроизвести аудио. Нажмите «Скачать» выше.',
    attachmentPlaceholder: 'URL вложения (ссылка на изображение, аудио, видео или файл)...',
    composerPlaceholder: 'Введите ответ... (Enter — отправить, Shift+Enter — новая строка)',
    liveAgentLabel: 'Агент',
    addMediaTitle: 'Прикрепить медиа (Audio, Фото, Видео URL)',
    aiDraftTitle: 'Создать черновик ответа с помощью ИИ',
    aiDraftShort: 'ИИ Черновик',
    sendBtn: 'Отправить',
    sendTitleReady: 'Отправить сообщение',
    sendTitleEmpty: 'Введите текст сообщения или ссылку на медиа',

    backToMessages: 'К сообщениям',
    customerPanelTitle: 'Панель клиента',
    editBtn: 'Изменить',
    liveAgentMode: 'Режим агента',
    aiActiveTitle: 'Hotsbot ИИ активен',
    aiPausedDesc: 'Автоответы ИИ приостановлены',
    aiActiveDesc: 'ИИ отвечает автоматически',
    resumeAiBtn: 'Включить ИИ',
    pauseAiBtn: 'Пауза',
    resumeAiTitle: 'Возобновить автоответы ИИ',
    pauseAiTitle: 'Приостановить ИИ и перейти в ручной режим',
    aiSummaryTitle: 'Сводка и анализ ИИ',
    classificationTitle: 'Классификация (ИИ и приоритет)',
    priorityLabel: 'Приоритет',
    intentLabel: 'Намерение (Intent)',
    sentimentLabel: 'Тональность',
    sentimentUrgent: 'Срочный (Urgent)',
    sentimentNegative: 'Негативная',
    sentimentNeutral: 'Нейтральная',
    sentimentPositive: 'Позитивная',
    customerInfoTitle: 'Данные клиента (People)',
    channelLabel: 'Канал',
    accountPhoneLabel: 'Аккаунт / Тел.',
    emailLabel: 'Эл. почта',
    assignedAgentLabel: 'Ответственный',
    unassignedLabel: 'Не назначен',
    companyCardTitle: 'Компания (Company)',
    industryLabel: 'Отрасль',
    sizeLabel: 'Размер',
    tagsTitle: 'Теги',
    internalNotesTitle: 'Внутренние заметки',
    notesCountSuffix: 'заметок',
    noNotesYet: 'Внутренних заметок пока нет.',
    noteInputPlaceholder: 'Написать заметку... (Enter — добавить, Shift+Enter — новая строка)',
    noteTeamOnly: 'Видно только команде',
    addNoteBtn: 'Добавить',

    editModalTitle: 'Редактировать данные клиента и компании',
    closeBtn: 'Закрыть',
    saveBtn: 'Сохранить',
    savingBtn: 'Сохранение...',
    cancelBtn: 'Отмена',
    personSectionTitle: 'Контакт (People)',
    companySectionTitle: 'Компания (Company)',
    fullNameLabel: 'Имя и фамилия',
    jobTitleLabel: 'Должность',
    companyNameLabel: 'Название компании',
  },
};

export function getInitialLanguage(): AppLanguage {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = window.localStorage.getItem(APP_LANGUAGE_STORAGE_KEY);
      if (saved === 'az' || saved === 'en' || saved === 'ru') {
        return saved;
      }
    }
  } catch {}
  return 'az';
}
