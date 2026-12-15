/** Locale bundles for the agent-preset hero chip, header label, and management section. */

import { guideEn, guideJa, guideEs, guideFr, guideDe, guideRu, guidePt, guideZh, type PresetGuideKey } from './guide-locales.ts'

/** Locale keys these surfaces render. */
export type AgentPresetSettingsKey =
  | PresetGuideKey
  | 'builtInGroup'
  | 'customGroup'
  | 'seatHint'
  | 'composerSeatHint'
  | 'composerSeatLabel'
  | 'composerNoticeTitle'
  | 'composerNoticeBody'
  | 'batchSuggest.title'
  | 'batchSuggest.body'
  | 'batchSuggest.action'
  | 'headerHint'
  | 'nav'
  | 'sectionIntro'
  | 'setDefault'
  | 'view'
  | 'presetStandardName'
  | 'presetStandardDescription'
  | 'presetChatName'
  | 'presetChatDescription'
  | 'presetPtcName'
  | 'presetPtcDescription'
  | 'presetCodeReviewName'
  | 'presetCodeReviewDescription'
  | 'presetDocsWriterName'
  | 'presetDocsWriterDescription'
  | 'presetLogAnalystName'
  | 'presetLogAnalystDescription'
  | 'inUse'
  | 'noDescription'
  | 'brokenBadge'
  | 'switchRefused'
  | 'standardUnavailable'
  | 'close'
  | 'creatorDraft'
  | 'createPlugin'
  | 'createPluginDescription'
  | 'createPluginChecking'
  | 'createPluginUnavailable'
  | 'createPluginMissing'

/** English copy. */
export const en: Record<AgentPresetSettingsKey, string> = {
  ...guideEn,
  builtInGroup: 'Built-in', customGroup: 'Custom',
  sectionIntro: 'Choose the agent’s tools and how it works. Use Forge mode for everyday tasks, or Converse mode for conversation and lookup.',

  seatHint: 'Choose the agent preset for your new task',
  composerSeatHint: 'Choose the agent preset this task continues with',
  composerSeatLabel: 'Agent preset: {name}',
  composerNoticeTitle: 'You can switch modes before starting the conversation',
  composerNoticeBody: 'The mode sets the agent’s tools and how it works. Use Forge mode to carry out tasks, or Converse mode for conversation and everyday search.',
  'batchSuggest.title': 'Bulk task detected',
  'batchSuggest.body': 'Batch mode runs tools as programs and filters results before they reach the model, which suits bulk work like this.',
  'batchSuggest.action': 'Use Batch mode',
  headerHint: 'The agent preset chosen when this task started',
  nav: 'Agent presets',

  setDefault: 'Set as new task default',
  view: 'View configuration',

  presetStandardName: 'Forge mode',
  presetStandardDescription: 'The full workspace agent for everyday work: files, terminal, web, skills, subagents, and planning. It can also create plugins and custom modes.',
  presetChatName: 'Converse mode',
  presetChatDescription: 'A lightweight conversation mode with web search, link reading, a persistent shell, and image reading. It does not edit files or load skills.',
  presetPtcName: 'Batch mode',
  presetPtcDescription: 'Includes all Forge mode capabilities. Tool calls run as programs that filter, organize, deduplicate, count, or summarize results before they reach the model.',
  presetCodeReviewName: 'Code Review mode',
  presetCodeReviewDescription: 'A read-only reviewer: searches code and runs checks, reports bugs and test gaps with file and line references, and does not edit files.',
  presetDocsWriterName: 'Docs Writer mode',
  presetDocsWriterDescription: 'Documentation-focused writing: edits pages and READMEs in the project style and keeps examples accurate, without changing code unless asked.',
  presetLogAnalystName: 'Log Analyst mode',
  presetLogAnalystDescription: 'Batch log analysis: aggregates logs with programs, then reports the most frequent errors, examples, and likely causes.',

  inUse: 'New task default',

  noDescription: 'No description.',
  brokenBadge: 'Failed to load',

  switchRefused: 'Could not switch to {name}: {reason}',
  standardUnavailable: 'Forge mode is unavailable. Restore it or choose another available mode.',

  close: 'Close',

  creatorDraft: 'Let the agent help me create a preset',
  createPlugin: 'Let the agent create a plugin',
  createPluginDescription: 'Ask in Forge mode to make your own plugin',
  createPluginChecking: 'Checking whether Forge mode is available',
  createPluginUnavailable: 'Temporarily unavailable. Reopen this menu to retry',
  createPluginMissing: 'Forge mode is not included in this configuration',

}

/** Simplified Chinese copy. */
export const zh: Record<AgentPresetSettingsKey, string> = {
  ...guideZh,
  builtInGroup: '内置', customGroup: '自定义',
  sectionIntro: '选择 Agent 的工具和工作方式。日常任务用「锻造模式」，对话和查资料用「对话模式」。',

  seatHint: '选择新任务使用的 Agent 预设',
  composerSeatHint: '选择继续本任务使用的 Agent 预设',
  composerSeatLabel: 'Agent 预设：{name}',
  composerNoticeTitle: '开始对话前可以切换模式',
  composerNoticeBody: '会话模式会影响工具调用、工作方式等，执行任务可选用「锻造模式」，聊天和日常搜索可用「对话模式」。',
  'batchSuggest.title': '检测到批量任务',
  'batchSuggest.body': '批处理模式以程序方式运行工具，并在结果抵达模型前进行筛选，适合这类批量工作。',
  'batchSuggest.action': '使用批处理模式',
  headerHint: '本任务的 Agent 预设，在任务开始时确定',
  nav: 'Agent 预设',

  setDefault: '设为新任务默认',
  view: '查看配置',

  presetStandardName: '锻造模式',
  presetStandardDescription: '处理代码、文件和资料的全功能 Agent，适合日常大多数任务，包含检索、编辑、终端、技能、子 Agent 与规划工具，也能创建插件和自定义模式。',
  presetChatName: '对话模式',
  presetChatDescription: '轻量对话模式：联网搜索、阅读链接、持久终端与图片读取。不编辑文件，也不加载技能。',
  presetPtcName: '批处理模式',
  presetPtcDescription: '包含锻造模式的全部能力。工具调用以程序方式运行，结果在抵达模型前先筛选、整理、去重、统计或汇总。',
  presetCodeReviewName: '代码审查模式',
  presetCodeReviewDescription: '只读审查：检索代码并运行检查，报告缺陷与测试缺口并标注文件与行号，不修改文件。',
  presetDocsWriterName: '文档写作模式',
  presetDocsWriterDescription: '专注文档写作：按项目风格编辑页面与 README，保证示例准确；除非要求，不改动代码。',
  presetLogAnalystName: '日志分析模式',
  presetLogAnalystDescription: '批量日志分析：用程序聚合日志，再报告最频繁的错误、示例与可能原因。',

  inUse: '新任务默认',

  noDescription: '暂无描述。',
  brokenBadge: '加载失败',

  switchRefused: '无法切换到「{name}」：{reason}',
  standardUnavailable: '锻造模式不可用，请恢复该模式或选择其他可用模式。',

  close: '关闭',

  creatorDraft: '让 Agent 帮我创建预设模式',
  createPlugin: '让 Agent 创建插件',
  createPluginDescription: '在锻造模式中让 Agent 帮你制作插件',
  createPluginChecking: '正在确认锻造模式是否可用',
  createPluginUnavailable: '暂时不可用，请重新打开菜单重试',
  createPluginMissing: '当前配置未提供锻造模式',

}

// The resolution itself is the shared fold in `dsh-agent-preset-registry/display`,
// re-exported here so every surface in this plugin reads one path; the
// Settings plugin list inlines the same fold over this plugin's dictionaries.
export { isBuiltInPreset, presetDisplayText } from '@turbo-agent/turbo-agent-preset-registry/display'
export type { PresetDisplaySource, PresetDisplayText } from '@turbo-agent/turbo-agent-preset-registry/types'

/** Japanese copy, checked against the English keys. */
export const ja = {
  ...guideJa,
  'builtInGroup': '組み込み',
  'customGroup': 'カスタム',
  'sectionIntro': 'エージェントのツールと動作を選択します。日常のタスクにはForgeモードを、会話や調べものには会話モードを使用してください。',
  'seatHint': '新しいタスクで使用するエージェントプリセットを選択',
  'composerSeatHint': 'このタスクを続けるエージェントプリセットを選択',
  'composerSeatLabel': 'エージェントプリセット: {name}',
  'composerNoticeTitle': '会話を始める前にモードを切り替えられます',
  'composerNoticeBody': 'モードによって、エージェントのツールと動作が変わります。タスクの実行にはForgeモードを、会話や日常の検索には会話モードを使用してください。',
  'batchSuggest.title': '一括タスクを検出',
  'batchSuggest.body': 'バッチモードはツールをプログラムとして実行し、結果をモデルに届く前に絞り込みます。この種の一括作業に適しています。',
  'batchSuggest.action': 'バッチモードを使う',
  'headerHint': 'このタスクの開始時に選択されたエージェントプリセット',
  'nav': 'エージェントプリセット',
  'setDefault': '新しいタスクの既定に設定',
  'view': '設定を表示',
  'presetStandardName': 'Forgeモード',
  'presetStandardDescription': 'コード、ファイル、情報を扱うフル機能のエージェント。検索、編集、ターミナル、スキル、サブエージェント、計画に加え、プラグインやカスタムモードの作成もできます。',
  'presetChatName': '会話モード',
  'presetChatDescription': 'ウェブ検索、リンクの読み取り、永続シェル、画像読み取りを備えた軽量な会話モード。ファイルは編集せず、スキルも読み込みません。',
  'presetPtcName': 'バッチモード',
  'presetPtcDescription': 'Forgeモードのすべての機能を含みます。ツール呼び出しをプログラムとして実行し、結果を絞り込み、整理、重複排除、集計、要約してからモデルに渡します。',
  'presetCodeReviewName': 'コードレビューモード',
  'presetCodeReviewDescription': '読み取り専用のレビュアー：コードを検索しチェックを実行して、ファイルと行番号付きでバグとテスト不足を報告します。ファイルは編集しません。',
  'presetDocsWriterName': 'ドキュメント作成モード',
  'presetDocsWriterDescription': 'ドキュメント執筆に特化：プロジェクトの文体でページやREADMEを編集し、例の正確さを保ちます。求められない限りコードは変更しません。',
  'presetLogAnalystName': 'ログ分析モード',
  'presetLogAnalystDescription': 'バッチでのログ分析：プログラムでログを集計し、最も多いエラー、例、推定原因を報告します。',
  'inUse': '新しいタスクの既定',
  'noDescription': '説明はありません。',
  'brokenBadge': '読み込みに失敗',
  'switchRefused': '{name} に切り替えられませんでした: {reason}',
  'standardUnavailable': 'Forgeモードは利用できません。復元するか、利用可能な別のモードを選択してください。',
  'close': '閉じる',
  'creatorDraft': 'エージェントにプリセット作成を手伝ってもらう',
  'createPlugin': 'エージェントにプラグインを作成してもらう',
  'createPluginDescription': 'Forgeモードで独自のプラグインを作成',
  'createPluginChecking': 'Forgeモードが利用可能か確認中',
  'createPluginUnavailable': '一時的に利用できません。このメニューを開き直して再試行してください',
  'createPluginMissing': 'この構成にはForgeモードが含まれていません',
} satisfies Record<keyof typeof en, string>

/** Spanish dictionary, checked against the English keys. */
export const es = {
  ...guideEs,
  builtInGroup: 'Incorporado', customGroup: 'personalizado',
  sectionIntro: 'Elija las herramientas del agente y cómo funciona. Utilice el modo Forge para las tareas diarias o el modo conversación para conversar y buscar.',

  seatHint: 'Elija el agente preestablecido para su nueva tarea',
  composerSeatHint: 'Elija el agente preestablecido con el que continúa esta tarea',
  composerSeatLabel: 'Agente preestablecido: {name}',
  composerNoticeTitle: 'Puede cambiar de modo antes de iniciar la conversación',
  composerNoticeBody: 'El modo define las herramientas del agente y cómo funciona. Utilice el modo Forge para realizar tareas o el modo conversación para conversar y hacer búsquedas cotidianas.',
  'batchSuggest.title': 'Tarea por lotes detectada',
  'batchSuggest.body': 'El modo por lotes ejecuta las herramientas como programas y filtra los resultados antes de que lleguen al modelo, ideal para este trabajo por lotes.',
  'batchSuggest.action': 'Usar modo por lotes',
  headerHint: 'El agente preestablecido elegido cuando comenzó esta tarea',
  nav: 'Ajustes preestablecidos del agente',

  setDefault: 'Establecer como nueva tarea predeterminada',
  view: 'Ver configuración',

  presetStandardName: 'Modo Forge',
  presetStandardDescription: 'El agente completo para el trabajo diario con código, archivos e información: búsqueda, edición, terminal, habilidades, subagentes y planificación. También puede crear plugins y modos personalizados.',
  presetChatName: 'Modo conversación',
  presetChatDescription: 'Modo de conversación ligero con búsqueda web, lectura de enlaces, una terminal persistente y lectura de imágenes. No edita archivos ni carga habilidades.',
  presetPtcName: 'Modo por lotes',
  presetPtcDescription: 'Incluye todas las capacidades del modo Forge. Las llamadas a herramientas se ejecutan como programas que filtran, organizan, deduplican, cuentan o resumen los resultados antes de que lleguen al modelo.',
  presetCodeReviewName: 'Modo Revisión de código',
  presetCodeReviewDescription: 'Revisor de solo lectura: busca código y ejecuta comprobaciones, e informa de errores y lagunas de pruebas con archivo y línea, sin editar archivos.',
  presetDocsWriterName: 'Modo Redacción de documentos',
  presetDocsWriterDescription: 'Redacción de documentación: edita páginas y README en el estilo del proyecto y mantiene los ejemplos exactos, sin tocar código salvo petición.',
  presetLogAnalystName: 'Modo Análisis de registros',
  presetLogAnalystDescription: 'Análisis de registros por lotes: agrega registros con programas e informa de los errores más frecuentes, ejemplos y causas probables.',

  inUse: 'Nueva tarea predeterminada',

  noDescription: 'Sin descripción.',
  brokenBadge: 'No se pudo cargar',

  switchRefused: 'No se pudo cambiar a {name}: {reason}',
  standardUnavailable: 'El modo Forge no está disponible. Restaúralo o elige otro modo disponible.',

  close: 'Cerrar',

  creatorDraft: 'Deja que el agente me ayude a crear un preset',
  createPlugin: 'Deje que el agente cree un complemento',
  createPluginDescription: 'Pide en el modo Forge tu propio plugin',
  createPluginChecking: 'Comprobando si el modo Forge está disponible',
  createPluginUnavailable: 'Temporalmente no disponible. Vuelve a abrir este menú para volver a intentarlo.',
  createPluginMissing: 'Esta configuración no incluye el modo Forge',

} satisfies Record<keyof typeof en, string>

/** French dictionary, checked against the English keys. */
export const fr = {
  ...guideFr,
  builtInGroup: 'Intégré', customGroup: 'Personnalisé',
  sectionIntro: 'Choisissez les outils de l’agent et son fonctionnement. Utilisez le mode Forge pour les tâches quotidiennes, ou le mode conversation pour discuter et rechercher.',

  seatHint: "Choisissez le préréglage d'agent pour votre nouvelle tâche",
  composerSeatHint: "Choisissez le préréglage d'agent avec lequel cette tâche continue",
  composerSeatLabel: "Préréglage d'agent : {name}",
  composerNoticeTitle: 'Vous pouvez changer de mode avant de commencer la conversation',
  composerNoticeBody: 'Le mode définit les outils de l’agent et son fonctionnement. Utilisez le mode Forge pour réaliser des tâches, ou le mode conversation pour discuter et faire des recherches courantes.',
  'batchSuggest.title': 'Tâche par lots détectée',
  'batchSuggest.body': 'Le mode par lots exécute les outils comme des programmes et filtre les résultats avant qu’ils n’atteignent le modèle, ce qui convient à ce travail par lots.',
  'batchSuggest.action': 'Utiliser le mode par lots',
  headerHint: "Le préréglage d'agent choisi au démarrage de cette tâche",
  nav: "Préréglages d'agent",

  setDefault: 'Définir comme nouvelle tâche par défaut',
  view: 'Afficher la configuration',

  presetStandardName: 'Mode Forge',
  presetStandardDescription: 'L’agent complet pour le travail quotidien avec le code, les fichiers et l’information : recherche, édition, terminal, compétences, sous-agents et planification. Il peut aussi créer des plugins et des modes personnalisés.',
  presetChatName: 'Mode conversation',
  presetChatDescription: 'Mode de conversation léger avec recherche web, lecture de liens, un terminal persistant et lecture d’images. Il n’édite pas de fichiers et ne charge pas de compétences.',
  presetPtcName: 'Mode par lots',
  presetPtcDescription: 'Inclut toutes les capacités du mode Forge. Les appels d’outils s’exécutent comme des programmes qui filtrent, organisent, dédupliquent, comptent ou résument les résultats avant qu’ils n’atteignent le modèle.',
  presetCodeReviewName: 'Mode Revue de code',
  presetCodeReviewDescription: 'Relecteur en lecture seule : recherche dans le code et lance des vérifications, signale les bogues et les lacunes de tests avec fichier et ligne, sans modifier de fichiers.',
  presetDocsWriterName: 'Mode Rédaction de documentation',
  presetDocsWriterDescription: 'Rédaction de documentation : modifie les pages et les README dans le style du projet et garde des exemples exacts, sans toucher au code sauf demande.',
  presetLogAnalystName: 'Mode Analyse de journaux',
  presetLogAnalystDescription: 'Analyse de journaux par lots : agrège les journaux par programmes, puis rapporte les erreurs les plus fréquentes, des exemples et les causes probables.',

  inUse: 'Nouvelle tâche par défaut',

  noDescription: 'Aucune description.',
  brokenBadge: 'Échec du chargement',

  switchRefused: 'Impossible de passer à {name} : {reason}',
  standardUnavailable: 'Le mode Forge n’est pas disponible. Restaurez-le ou choisissez un autre mode disponible.',

  close: 'Fermer',

  creatorDraft: "Laissez l'agent m'aider à créer un préréglage",
  createPlugin: "Laissez l'agent créer un plugin",
  createPluginDescription: 'Demandez au mode Forge de créer votre plugin',
  createPluginChecking: 'Vérification de la disponibilité du mode Forge',
  createPluginUnavailable: 'Temporairement indisponible. Rouvrez ce menu pour réessayer',
  createPluginMissing: 'Cette configuration n’inclut pas le mode Forge',

} satisfies Record<keyof typeof en, string>

/** German dictionary, checked against the English keys. */
export const de = {
  ...guideDe,
  builtInGroup: 'Eingebaut', customGroup: 'Benutzerdefiniert',
  sectionIntro: 'Wählen Sie die Tools des Agenten und deren Funktionsweise aus. Verwenden Sie den Forge-Modus für alltägliche Aufgaben oder den Gesprächsmodus für Gespräche und Recherchen.',

  seatHint: 'Wählen Sie die Agentenvoreinstellung für Ihre neue Aufgabe',
  composerSeatHint: 'Wählen Sie die Agentenvoreinstellung, mit der diese Aufgabe fortgesetzt wird',
  composerSeatLabel: 'Agentenvoreinstellung: {name}',
  composerNoticeTitle: 'Sie können den Modus wechseln, bevor Sie die Unterhaltung beginnen',
  composerNoticeBody: 'Der Modus bestimmt Tools und Verhalten des Agenten. Nutzen Sie den Forge-Modus für Aufgaben oder den Gesprächsmodus für Gespräche und die alltägliche Suche.',
  'batchSuggest.title': 'Stapelaufgabe erkannt',
  'batchSuggest.body': 'Der Stapelmodus führt Tools als Programme aus und filtert Ergebnisse, bevor sie das Modell erreichen – passend für diese Stapelarbeit.',
  'batchSuggest.action': 'Stapelmodus verwenden',
  headerHint: 'Die Agentenvoreinstellung, die beim Start dieser Aufgabe ausgewählt wurde',
  nav: 'Agentenvoreinstellungen',

  setDefault: 'Als Standard für neue Aufgabe festlegen',
  view: 'Konfiguration anzeigen',

  presetStandardName: 'Forge-Modus',
  presetStandardDescription: 'Der vollständige Agent für die tägliche Arbeit mit Code, Dateien und Informationen: Suche, Bearbeiten, Terminal, Fähigkeiten, Subagenten und Planung. Er kann auch Plugins und eigene Modi erstellen.',
  presetChatName: 'Gesprächsmodus',
  presetChatDescription: 'Leichter Gesprächsmodus mit Websuche, Linklesen, persistenter Shell und Bildlesen. Er bearbeitet keine Dateien und lädt keine Fähigkeiten.',
  presetPtcName: 'Stapelmodus',
  presetPtcDescription: 'Enthält alle Fähigkeiten des Forge-Modus. Toolaufrufe laufen als Programme, die Ergebnisse filtern, ordnen, deduplizieren, zählen oder zusammenfassen, bevor sie das Modell erreichen.',
  presetCodeReviewName: 'Code-Review-Modus',
  presetCodeReviewDescription: 'Nur lesender Reviewer: durchsucht Code und führt Prüfungen aus, meldet Fehler und Testlücken mit Datei und Zeile, ohne Dateien zu bearbeiten.',
  presetDocsWriterName: 'Modus Dokumentation schreiben',
  presetDocsWriterDescription: 'Dokumentationsfokus: bearbeitet Seiten und READMEs im Projektstil und hält Beispiele korrekt, ohne Code zu ändern, außer auf Wunsch.',
  presetLogAnalystName: 'Modus Protokollanalyse',
  presetLogAnalystDescription: 'Stapel-Protokollanalyse: aggregiert Protokolle mit Programmen und berichtet die häufigsten Fehler, Beispiele und wahrscheinlichen Ursachen.',

  inUse: 'Neuer Aufgabenstandard',

  noDescription: 'Keine Beschreibung.',
  brokenBadge: 'Laden fehlgeschlagen',

  switchRefused: 'Konnte nicht zu {name} wechseln: {reason}',
  standardUnavailable: 'Der Forge-Modus ist nicht verfügbar. Stellen Sie ihn wieder her oder wählen Sie einen anderen verfügbaren Modus.',

  close: 'Schließen',

  creatorDraft: 'Lassen Sie sich vom Agenten beim Erstellen einer Voreinstellung helfen',
  createPlugin: 'Lassen Sie den Agenten ein Plugin erstellen',
  createPluginDescription: 'Bitten Sie im Forge-Modus um Ihr eigenes Plugin',
  createPluginChecking: 'Prüfen, ob der Forge-Modus verfügbar ist',
  createPluginUnavailable: 'Vorübergehend nicht verfügbar. Öffnen Sie dieses Menü erneut, um es erneut zu versuchen',
  createPluginMissing: 'Diese Konfiguration enthält den Forge-Modus nicht',

} satisfies Record<keyof typeof en, string>

/** Russian dictionary, checked against the English keys. */
export const ru = {
  ...guideRu,
  builtInGroup: 'Встроенный', customGroup: 'Пользовательский',
  sectionIntro: 'Выберите инструменты и поведение агента. Используйте режим Forge для повседневных задач или режим беседы для общения и поиска.',

  seatHint: 'Выберите предустановку агента для вашей новой задачи',
  composerSeatHint: 'Выберите предустановку агента, с которой продолжится эта задача',
  composerSeatLabel: 'Предустановка агента: {name}',
  composerNoticeTitle: 'Перед началом диалога можно сменить режим',
  composerNoticeBody: 'Режим определяет инструменты и поведение агента. Используйте режим Forge для выполнения задач или режим беседы для общения и повседневного поиска.',
  'batchSuggest.title': 'Обнаружена пакетная задача',
  'batchSuggest.body': 'Пакетный режим выполняет инструменты как программы и фильтрует результаты до того, как они попадут в модель, что подходит для такой пакетной работы.',
  'batchSuggest.action': 'Использовать пакетный режим',
  headerHint: 'Предварительная настройка агента, выбранная при запуске этой задачи',
  nav: 'Настройки агента',

  setDefault: 'Установить в качестве новой задачи по умолчанию',
  view: 'Посмотреть конфигурацию',

  presetStandardName: 'Режим Forge',
  presetStandardDescription: 'Полноценный агент для повседневной работы с кодом, файлами и информацией: поиск, редактирование, терминал, навыки, субагенты и планирование. Он также может создавать плагины и собственные режимы.',
  presetChatName: 'Режим беседы',
  presetChatDescription: 'Лёгкий режим беседы с веб-поиском, чтением ссылок, постоянным терминалом и чтением изображений. Он не редактирует файлы и не загружает навыки.',
  presetPtcName: 'Пакетный режим',
  presetPtcDescription: 'Включает все возможности режима Forge. Вызовы инструментов выполняются как программы, которые фильтруют, упорядочивают, дедуплицируют, подсчитывают или обобщают результаты до того, как они попадут в модель.',
  presetCodeReviewName: 'Режим ревью кода',
  presetCodeReviewDescription: 'Ревьюер только для чтения: ищет по коду и запускает проверки, сообщает об ошибках и пробелах в тестах с файлом и строкой, не редактирует файлы.',
  presetDocsWriterName: 'Режим документации',
  presetDocsWriterDescription: 'Написание документации: редактирует страницы и README в стиле проекта и сохраняет точность примеров, не меняя код без запроса.',
  presetLogAnalystName: 'Режим анализа журналов',
  presetLogAnalystDescription: 'Пакетный анализ журналов: агрегирует журналы программами и сообщает о самых частых ошибках, примерах и вероятных причинах.',

  inUse: 'Новая задача по умолчанию',

  noDescription: 'Нет описания.',
  brokenBadge: 'Не удалось загрузить',

  switchRefused: 'Не удалось переключиться на {name}: {reason}',
  standardUnavailable: 'Режим Forge недоступен. Восстановите его или выберите другой доступный режим.',

  close: 'Закрыть',

  creatorDraft: 'Позвольте агенту помочь мне создать пресет',
  createPlugin: 'Позвольте агенту создать плагин',
  createPluginDescription: 'Попросите в режиме Forge создать ваш плагин',
  createPluginChecking: 'Проверка доступности режима Forge',
  createPluginUnavailable: 'Временно недоступен. Откройте это меню еще раз, чтобы повторить попытку.',
  createPluginMissing: 'В этой конфигурации нет режима Forge',

} satisfies Record<keyof typeof en, string>

/** Portuguese dictionary, checked against the English keys. */
export const pt = {
  ...guidePt,
  builtInGroup: 'Integrado', customGroup: 'Personalizado',
  sectionIntro: 'Escolha as ferramentas e o comportamento do agente. Use o modo Forge para tarefas diárias ou o modo conversa para conversar e pesquisar.',

  seatHint: 'Escolha a predefinição de agente para sua nova tarefa',
  composerSeatHint: 'Escolha a predefinição de agente com a qual esta tarefa continua',
  composerSeatLabel: 'Predefinição de agente: {name}',
  composerNoticeTitle: 'Você pode trocar de modo antes de começar a conversa',
  composerNoticeBody: 'O modo define as ferramentas e o comportamento do agente. Use o modo Forge para executar tarefas ou o modo conversa para conversar e pesquisar no dia a dia.',
  'batchSuggest.title': 'Tarefa em lote detectada',
  'batchSuggest.body': 'O modo em lote executa ferramentas como programas e filtra os resultados antes que eles cheguem ao modelo, adequado para este trabalho em lote.',
  'batchSuggest.action': 'Usar modo em lote',
  headerHint: 'A predefinição do agente escolhida quando esta tarefa foi iniciada',
  nav: 'Predefinições de agente',

  setDefault: 'Definir como nova tarefa padrão',
  view: 'Ver configuração',

  presetStandardName: 'Modo Forge',
  presetStandardDescription: 'O agente completo para o trabalho diário com código, arquivos e informações: busca, edição, terminal, habilidades, subagentes e planejamento. Ele também pode criar plugins e modos personalizados.',
  presetChatName: 'Modo conversa',
  presetChatDescription: 'Modo de conversa leve com busca na web, leitura de links, um terminal persistente e leitura de imagens. Ele não edita arquivos nem carrega habilidades.',
  presetPtcName: 'Modo em lote',
  presetPtcDescription: 'Inclui todos os recursos do modo Forge. As chamadas de ferramentas são executadas como programas que filtram, organizam, deduplicam, contam ou resumem os resultados antes que eles cheguem ao modelo.',
  presetCodeReviewName: 'Modo de Revisão de Código',
  presetCodeReviewDescription: 'Revisor somente leitura: busca no código e executa verificações, relata bugs e lacunas de teste com arquivo e linha, sem editar arquivos.',
  presetDocsWriterName: 'Modo de Escrita de Documentos',
  presetDocsWriterDescription: 'Escrita de documentação: edita páginas e READMEs no estilo do projeto e mantém os exemplos corretos, sem alterar código salvo pedido.',
  presetLogAnalystName: 'Modo de Análise de Logs',
  presetLogAnalystDescription: 'Análise de logs em lote: agrega logs com programas e relata os erros mais frequentes, exemplos e causas prováveis.',

  inUse: 'Novo padrão de tarefa',

  noDescription: 'Nenhuma descrição.',
  brokenBadge: 'Falha ao carregar',

  switchRefused: 'Não foi possível mudar para {name}: {reason}',
  standardUnavailable: 'O modo Forge não está disponível. Restaure-o ou escolha outro modo disponível.',

  close: 'Fechar',

  creatorDraft: 'Deixe o agente me ajudar a criar uma predefinição',
  createPlugin: 'Deixe o agente criar um plugin',
  createPluginDescription: 'Peça ao modo Forge para criar seu plugin',
  createPluginChecking: 'Verificando se o modo Forge está disponível',
  createPluginUnavailable: 'Temporariamente indisponível. Reabra este menu para tentar novamente',
  createPluginMissing: 'Esta configuração não inclui o modo Forge',

} satisfies Record<keyof typeof en, string>
