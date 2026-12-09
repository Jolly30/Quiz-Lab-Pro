import { useState, useEffect, useRef } from 'react';
import AdBanner from './components/AdBanner';
import {
  CircleCheck,
  CircleX,
  RotateCcw,
  Trash2, 
  Trophy, 
  Target, 
  Eye, 
  BookOpen,
  Wand2,
  ArrowRightLeft,
  Layout,
  ClipboardCheck,
  ShieldCheck,
  CheckCircle2,
  X,
  Plus,
  FileSearch,
  Key,
  Settings,
  Sun,
  Moon,
  Folder,
  FolderOpen,
  ChevronDown,
  ChevronRight,
  Pencil,
  Check,
  Cloud,
  Sparkles,
  ExternalLink,
  Shuffle,
  AlertTriangle,
  ArrowLeft,
  Save,
  UploadCloud,
  FileText,
  FileCheck2,
  Loader2
} from 'lucide-react';
import LiteYouTubeEmbed from 'react-lite-youtube-embed';
import 'react-lite-youtube-embed/dist/LiteYouTubeEmbed.css';
import { parseDocumentFile, openPdfForRendering, renderPdfPageRange } from './utils/fileParser';

// --- SESSION & API PROXY HELPERS ---
const SMARTLINK_URL = 'https://asiafilm.org/4/5c85bc5c109e3e2b1066cd761bb45fa1';
const SESSION_TOKEN_KEY = 'qlp_session_token';
const getToken = () => localStorage.getItem(SESSION_TOKEN_KEY);
const apiHeaders = () => ({
  'Content-Type': 'application/json',
  ...(getToken() ? { 'X-Session-Token': getToken() } : {})
});

const t = {
  en: {
    appTitle: "QUIZ LAB PRO",
    modulesHome: "Modules Home",
    addNewModule: "Add New Module",
    addNewFolder: "Add New Folder",
    questions: "Questions",
    generateBtn: "Generate Module",
    cancelBtn: "Cancel",
    correct: "Correct",
    incorrect: "Incorrect",
    showAnswer: "Show Answer",
    hideAnswer: "Hide Answer",
    textImport: "Text Import",
    poweredBy: "POWERED BY Yadanar",
    aiParserActive: "How to use :",
    aiParserDesc: "Paste your raw, unformatted PDF or Word document text below. The AI will automatically structure the questions, detect answer keys, and build your interactive module, gonna take 1 to 2 minutes.",
    moduleNamePlaceholder: "Enter Module Name (e.g. Chapter 1)",
    folderPlaceholder: "Type or select a folder...",
    pasteRawTextPlaceholder: "Paste raw text here...",
    processingComplete: "Processing Complete!",
    aiAnalysisInProgress: "AI Analysis in Progress...",
    errorGeneric: "System error. Please wait a minute and try again.",
    scramble: "Scramble Questions & Choices",
    scrambledToast: "Quiz scrambled successfully!",
    settings: "Settings",
    privateLimitsActive: "Private Limits Active",
    privateKeyActiveDesc: "You are currently using your own Gemini API key. The community daily limits have been successfully bypassed.",
    privateApiKey: "Private API Key",
    removeKey: "Remove Key",
    pasteKey: "Paste custom Gemini key...",
    keyPrivacyDesc: "Bypass community limits. Saved locally on your device. Never shared.",
    chunkingData: "Initializing parsing sequence...",
    parsedSuccessfully: "Questions successfully parsed!",
    deleteModule: "Delete Module?",
    deleteWarning: "This will permanently remove this module from your device.",
    deleteBtn: "Delete",
    questionLabel: "Question",
    finishExam: "Finish Exam",
    moduleComplete: "Module Complete",
    finalScore: "Final Score",
    accuracy: "Accuracy",
    submitMatch: "Submit Match Set",
    clearAll: "Clear All",
    typeAnswer: "Type answer and press Enter...",
    officialAnswer: "Official Answer",
    retry: "Retry",
    loading: "Loading Workspace...",
    videoGuideTitle: "Video Guide: How to get your Key",
    freeTierBusy: "Free Server is Busy/Limited",
    freeTierBusyDesc: "The community server is currently at its speed limit. To continue parsing immediately without waiting, please add your own private API key.",
    selectFolderTitle: "Select or Create Folder",
    selectExistingFolder: "Select existing folder...",
    orCreateNew: "OR CREATE NEW",
    continueBtn: "Continue",
    folderLabel: "Adding to Folder:",
    changeFolder: "Change",
    deleteFolderTitle: "Delete Folder?",
    deleteFolderWarning: "This will permanently delete this folder and ALL modules inside it. Are you sure?",
    folderHint: "Tip: You can create new folders during the import process!",
    renameExists: "A module with this name already exists.",
    clickToStart: "Click to start importing modules",
    cloudSyncTitle: "Cloud Sync",
    accountLinked: "Account Linked",
    logoutBtn: "Logout",
    moduleCount: "Modules",
    signInGoogle: "Sign in with Google to Sync Devices",
    supportDev: "Support Quiz Lab",
    specialOffers: "Sponsored Partner",
    previewTitle: "Preview & Edit Questions",
    saveAndPublish: "Save Module",
    cancelBtn: "Cancel",
    discardPreview: "Cancel",
    addQuestion: "Add Question",
    addOption: "Add Option",
    addPair: "Add Pair",
    questionType: "Question Type",
    questionPrompt: "Question Text",
    optionsLabel: "Options (select the radio button for the correct choice)",
    colALabel: "Column A",
    colBLabel: "Column B",
    matchingSideBySideHint: "Note: Pair items with their correct answer side-by-side (auto-scrambled in quiz).",
    answersHint: "Hint: Separate alternate answers with / or 'or'",
    missingAnswerWarn: "Warning: Missing or incomplete answer",
    discardConfirm: "Cancel and discard unsaved preview changes?",
    noQuestionsInPreview: "No questions parsed. Please try pasting raw text again.",
    dropzoneTitle: "Upload Document (.doc, .docx, .pdf, .txt)",
    dropzoneSubtitle: "Drag & drop your file here, or click to browse",
    dropzoneActive: "Drop your file here...",
    readingFile: "Reading document...",
    fileExtractedNotice: "Extracted from file:",
    scannedPdfWarn: "Notice: Low text density detected. If this is a scanned PDF, optical character recognition will be applied.",
    invalidFileType: "Please upload a supported file: .doc, .docx, .pdf, or .txt",
    fileSizeError: "File exceeds 10MB limit. Please choose a smaller file.",
    pasteOrTypeHint: "Or paste / edit text manually:",
    tabUploadDoc: "Upload Document",
    tabManualPaste: "Copy & Paste Text",
    fileUploadedReady: "Document loaded and ready to parse",
    pasteAreaHint: "Paste text from Word, PDF, or websites. Underlined text <u>...</u> will be recognized automatically."
  },
  mm: {
    appTitle: "QUIZ LAB PRO",
    modulesHome: "ပင်မစာမျက်နှာ",
    addNewModule: "မော်ဂျူးအသစ်ထည့်ပါ",
    addNewFolder: "ဖိုင်တွဲအသစ်ထည့်ပါ",
    questions: "မေးခွန်းများ",
    generateBtn: "မော်ဂျူး ဖန်တီးပါ",
    cancelBtn: "ပယ်ဖျက်မည်",
    correct: "မှန်ပါတယ်",
    incorrect: "မှားပါတယ်",
    showAnswer: "အဖြေကြည့်မည်",
    hideAnswer: "အဖြေဖျောက်မည်",
    textImport: "စာသား ထည့်သွင်းရန်",
    poweredBy: "Yadanar မှ ပံ့ပိုးသည်",
    aiParserActive: "အသုံးပြုနည်း :",
    aiParserDesc: "PDF သို့မဟုတ် Word မှ စာသားများကို အောက်တွင် ကူးထည့်ပါ။ AI မှ မေးခွန်းများ၊ အဖြေများကို အလိုအလျောက် ခွဲခြားပေးပါမည်။ ၁ မိနစ်မှ ၂ မိနစ်ခန့် ကြာနိုင်ပါသည်။",
    moduleNamePlaceholder: "မော်ဂျူးအမည် ထည့်ပါ (ဥပမာ - Chapter 1)",
    folderPlaceholder: "ဖိုင်တွဲ ရွေးပါ သို့မဟုတ် အမည်ရိုက်ထည့်ပါ...",
    pasteRawTextPlaceholder: "စာသားများကို ဤနေရာတွင် ကူးထည့်ပါ...",
    processingComplete: "လုပ်ဆောင်မှု ပြီးစီးပါပြီ!",
    aiAnalysisInProgress: "AI မှ ခွဲခြမ်းစိတ်ဖြာနေပါသည်...",
    errorGeneric: "စနစ် အလုပ်လုပ်ရာတွင် အခက်အခဲရှိနေပါသည်။ ခေတ္တစောင့်၍ ပြန်လည်ကြိုးစားပါ။",
    scramble: "မေးခွန်းနှင့် အဖြေများကို ရောမွှေမည်",
    scrambledToast: "မေးခွန်းများကို အောင်မြင်စွာ ရောမွှေပြီးပါပြီ!",
    settings: "ဆက်တင်များ",
    privateLimitsActive: "ကိုယ်ပိုင် API ဖြင့် အသုံးပြုနေပါသည်",
    privateKeyActiveDesc: "သင့်ကိုယ်ပိုင် Gemini API key ကို အသုံးပြုနေပါသည်။ နေ့စဉ် အခမဲ့အသုံးပြုခွင့် ကန့်သတ်ချက်များကို ကျော်ဖြတ်ပြီးပါပြီ။",
    privateApiKey: "ကိုယ်ပိုင် API Key",
    removeKey: "Key ကို ဖယ်ရှားမည်",
    pasteKey: "Gemini API key ကို ဤနေရာတွင် ကူးထည့်ပါ...",
    keyPrivacyDesc: "ကန့်သတ်ချက်များကို ကျော်ဖြတ်ပါ။ သင့်စက်တွင်သာ သိမ်းဆည်းထားပြီး မည်သူနှင့်မျှ မျှဝေမည်မဟုတ်ပါ။",
    chunkingData: "အချက်အလက်များကို ပြင်ဆင်နေပါသည်...",
    parsedSuccessfully: "မေးခွန်းများကို အောင်မြင်စွာ ဖန်တီးပြီးပါပြီ!",
    deleteModule: "မော်ဂျူးကို ဖျက်မည်လား?",
    deleteWarning: "ဤမော်ဂျူးကို သင့်စက်မှ အပြီးတိုင် ဖျက်ပစ်ပါမည်။",
    deleteBtn: "ဖျက်မည်",
    questionLabel: "မေးခွန်း",
    finishExam: "စာမေးပွဲ အဆုံးသတ်မည်",
    moduleComplete: "မော်ဂျူး ပြီးဆုံးပါပြီ",
    finalScore: "နောက်ဆုံး ရမှတ်",
    accuracy: "မှန်ကန်မှု ရာခိုင်နှုန်း",
    submitMatch: "ယှဉ်တွဲမှုကို အတည်ပြုမည်",
    clearAll: "အားလုံးကို ဖျက်မည်",
    typeAnswer: "အဖြေကိုရိုက်ထည့်ပြီး Enter ခေါက်ပါ...",
    officialAnswer: "တရားဝင် အဖြေ",
    retry: "ပြန်လည် ကြိုးစားမည်",
    loading: "လုပ်ငန်းခွင်ကို ပြင်ဆင်နေပါသည်...",
    videoGuideTitle: "လမ်းညွှန်ဗီဒီယို - Key ရယူနည်း",
    freeTierBusy: "အခမဲ့ဆာဗာ အလုပ်များနေပါသည်",
    freeTierBusyDesc: "အများသုံးဆာဗာမှာ အသုံးပြုမှုများနေသဖြင့် ခေတ္တစောင့်ဆိုင်းရပါမည်။ တိုက်ရိုက်ဆက်လက်အသုံးပြုလိုပါက သင်၏ ကိုယ်ပိုင် API Key ကို ထည့်သွင်းပါ။",
    selectFolderTitle: "ဖိုင်တွဲ ရွေးပါ သို့မဟုတ် အသစ်ဖန်တီးပါ",
    selectExistingFolder: "ရှိပြီးသား ဖိုင်တွဲကို ရွေးပါ...",
    orCreateNew: "သို့မဟုတ် အသစ်ဖန်တီးပါ",
    continueBtn: "ဆက်လုပ်မည်",
    folderLabel: "ထည့်သွင်းမည့် ဖိုင်တွဲ:",
    changeFolder: "ပြောင်းမည်",
    deleteFolderTitle: "ဖိုင်တွဲကို ဖျက်မည်လား?",
    deleteFolderWarning: "ဤဖိုင်တွဲနှင့် ၎င်းအတွင်းရှိ မော်ဂျူးအားလုံးကို အပြီးတိုင် ဖျက်ပစ်ပါမည်။ သေချာပါသလား?",
    folderHint: "အကြံပြုချက် - မော်ဂျူးထည့်သွင်းစဉ် ဖိုင်တွဲအသစ်များကို ဖန်တီးနိုင်ပါသည်!",
    renameExists: "ဤအမည်ဖြင့် မော်ဂျူး ရှိပြီးသားဖြစ်ပါသည်။",
    clickToStart: "မော်ဂျူးများ ထည့်သွင်းရန် ဤနေရာကို နှိပ်ပါ",
    cloudSyncTitle: "အကောင့်ချိတ်ဆက်ခြင်း (Cloud Sync)",
    accountLinked: "အကောင့်ချိတ်ဆက်ထားပါသည်",
    logoutBtn: "အကောင့်ထွက်မည်",
    moduleCount: "မော်ဂျူး",
    signInGoogle: "စက်များအကြား ချိတ်ဆက်ရန် Google ဖြင့် ဝင်ပါ",
    supportDev: "Quiz Lab အား ကူညီအားဖြည့်ရန်",
    specialOffers: "မိတ်ဖက် ကြော်ငြာ",
    previewTitle: "မေးခွန်းများ ပြင်ဆင်စစ်ဆေးခြင်း",
    saveAndPublish: "မော်ဂျူး သိမ်းဆည်းမည်",
    discardPreview: "ပယ်ဖျက်မည်",
    addQuestion: "မေးခွန်းအသစ် ထည့်မည်",
    addOption: "အဖြေရွေးချယ်မှု ထည့်မည်",
    addPair: "အတွဲ ထည့်မည်",
    questionType: "မေးခွန်းအမျိုးအစား",
    questionPrompt: "မေးခွန်း စာသား",
    optionsLabel: "အဖြေရွေးချယ်မှုများ (မှန်ကန်သော အဖြေဘေးရှိ စက်ဝိုင်းကို ရွေးပါ)",
    colALabel: "ကော်လံ (က)",
    colBLabel: "ကော်လံ (ခ)",
    matchingSideBySideHint: "မှတ်ချက် - ကော်လံ (က) နှင့် မှန်ကန်သောအဖြေကို ဘေးချင်းကပ် ထည့်သွင်းပါ (စာမေးပွဲတွင် အလိုအလျောက် ရောမွှေပါမည်)။",
    answersHint: "အကြံပြုချက် - အခြားမှန်ကန်နိုင်သော အဖြေများကို / သို့မဟုတ် or ဖြင့် ခွဲခြားရေးပါ",
    missingAnswerWarn: "သတိပေးချက် - အဖြေ မပြည့်စုံသေးပါ",
    discardConfirm: "မသိမ်းဆည်းရသေးသော ပြင်ဆင်မှုများကို ပယ်ဖျက်မည်လား?",
    noQuestionsInPreview: "မေးခွန်းများ မတွေ့ရှိပါ။ စာသားကို ပြန်လည်ကူးထည့်ပေးပါ။",
    dropzoneTitle: "ဖိုင် တင်သွင်းရန် (.doc, .docx, .pdf, .txt)",
    dropzoneSubtitle: "ဖိုင်ကို ဤနေရာသို့ ဆွဲထည့်ပါ သို့မဟုတ် ရွေးချယ်ရန် နှိပ်ပါ",
    dropzoneActive: "ဖိုင်ကို ဤနေရာတွင် လွှတ်ချပါ...",
    readingFile: "ဖိုင်မှ စာသားများကို ဖတ်ရှုနေပါသည်...",
    fileExtractedNotice: "ဖိုင်မှ ဖတ်ရှုရရှိသော စာသား -",
    scannedPdfWarn: "သတိပေးချက် - စာသားပါဝင်မှုနည်းပါးသော PDF ဖြစ်နေသဖြင့် စာလုံးဖတ်စနစ်ဖြင့် အလိုအလျောက် ခွဲခြမ်းပေးပါမည်။",
    invalidFileType: "ကျေးဇူးပြု၍ .doc, .docx, .pdf သို့မဟုတ် .txt ဖိုင်များကိုသာ အသုံးပြုပေးပါ။",
    fileSizeError: "ဖိုင်ဆိုဒ် 10MB ထက်ကျော်လွန်နေပါသည်။ ပိုမိုသေးငယ်သောဖိုင်ကို ရွေးချယ်ပါ။",
    pasteOrTypeHint: "သို့မဟုတ် စာသားများကို ကိုယ်တိုင် ကူးထည့်ပါ -",
    tabUploadDoc: "စာရွက်စာတမ်း ဖိုင်တင်ရန်",
    tabManualPaste: "စာသား ကူးထည့်ရန်",
    fileUploadedReady: "စာရွက်စာတမ်း ဖတ်ရှုပြီးပါပြီ၊ မော်ဂျူးဖန်တီးနိုင်ပါပြီ",
    pasteAreaHint: "Word, PDF သို့မဟုတ် ဝဘ်ဆိုက်များမှ စာသားများကို ကူးထည့်ပါ။ မျဉ်းသားထားသော စာလုံးများ <u>...</u> ကို အလိုအလျောက် မှတ်သားပေးပါမည်။"
  }
};



const STORAGE_KEY = 'meo_prep_pro_v17_stable';
const FOLDER_STORAGE_KEY = 'meo_prep_pro_folders_v1';
const API_KEY_STORAGE = 'user_gemini_key';
const getSafeDocId = (str) => encodeURIComponent(str).replace(/[%.\/]/g, '_') || 'unnamed_module';

// Simple obfuscation for localStorage (prevents casual reading, not cryptographic security)
const _encKey = 'QLP';
const encodeKey = (val) => { try { return btoa([...val].map((c,i) => String.fromCharCode(c.charCodeAt(0) ^ _encKey.charCodeAt(i % _encKey.length))).join('')); } catch { return ''; } };
const decodeKey = (val) => { try { return [...atob(val)].map((c,i) => String.fromCharCode(c.charCodeAt(0) ^ _encKey.charCodeAt(i % _encKey.length))).join(''); } catch { return ''; } };

const formatNumber = (num, lang) => {
  if (lang === 'en') return num;
  const burmeseNumbers = ['၀', '၁', '၂', '၃', '၄', '၅', '၆', '၇', '၈', '၉'];
  return String(num).split('').map(d => burmeseNumbers[d] || d).join('');
};

// Stable question identifier generator across shuffles and renders
const getQuestionId = (q, fallbackIdx) => {
  if (!q) return `q_unknown_${fallbackIdx}`;
  // Only trust v2 (index-based) ids — legacy text-slug _uid values collide on
  // duplicate question stems and must be regenerated (issue #2, finding 4)
  if (q._uid && q._uid.startsWith('v2:')) return q._uid;
  q._uid = `v2:${q.type || 'q'}_${fallbackIdx}`;
  return q._uid;
};

export default function App() {
  const [user, setUser] = useState(null);
  const [sections, setSections] = useState({});
  const [moduleFolders, setModuleFolders] = useState({}); 
  const [expandedFolders, setExpandedFolders] = useState({}); 
  
  const [view, setView] = useState('menu'); 
  const [activeSection, setActiveSection] = useState(null);
  const [rawInput, setRawInput] = useState('');
  const [moduleName, setModuleName] = useState('');
  
  // Phase 2: Preview & Edit States
  const [previewQuestions, setPreviewQuestions] = useState([]);
  const [previewModuleName, setPreviewModuleName] = useState('');
  const [previewFolderName, setPreviewFolderName] = useState('');

  // Phase 3: Direct File Ingestion States
  const [importMode, setImportMode] = useState('file'); // 'file' | 'text'
  const [manualRawInput, setManualRawInput] = useState('');
  const [fileExtractedText, setFileExtractedText] = useState('');
  const [uploadedFileObj, setUploadedFileObj] = useState(null);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [uploadedFileSize, setUploadedFileSize] = useState(0);
  const [uploadedPdfBase64, setUploadedPdfBase64] = useState(null);
  const [isFileReading, setIsFileReading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isScannedFileNotice, setIsScannedFileNotice] = useState(false);
  const fileInputRef = useRef(null);
  
  // Custom Combobox Workflow States
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [tempFolderInput, setTempFolderInput] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedFolderForImport, setSelectedFolderForImport] = useState(''); 
  const [showFolderDeleteConfirm, setShowFolderDeleteConfirm] = useState(null);
  const dropdownRef = useRef(null);

  // Edit States
  const [editingFolder, setEditingFolder] = useState(null);
  const [editFolderInput, setEditFolderInput] = useState('');
  const [editingModule, setEditingModule] = useState(null);
  const [editModuleInput, setEditModuleInput] = useState('');

  const [showConfirm, setShowConfirm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState('en');
  
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('theme_pref');
    return saved !== null ? JSON.parse(saved) : false;
  });
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMsg, setStatusMsg] = useState('');
  
  const [answers, setAnswers] = useState({}); 
  const [fibInput, setFibInput] = useState({}); 
  const [revealed, setRevealed] = useState({});
  const [matchSelectedA, setMatchSelectedA] = useState({}); 
  const [matchTemp, setMatchTemp] = useState({}); 

  const [userCustomKey, setUserCustomKey] = useState('');
  const [showSettings, setShowSettings] = useState(false); 
  const [isScrambled, setIsScrambled] = useState(false);
  const originalSectionsRef = useRef({});
  const [googleFormModal, setGoogleFormModal] = useState(null);

  const handleExportGoogleForm = async (quizTitle, rawQuestions) => {
    if (!Array.isArray(rawQuestions) || rawQuestions.length === 0) return;
    const summary = rawQuestions.reduce((acc, q) => {
      const type = (q?.type || 'mcq').toLowerCase();
      if (type === 'header') return acc;
      acc.total += 1;
      if (type === 'fib') acc.fib += 1;
      else if (type === 'matching') acc.matching += 1;
      else acc.mcq += 1;
      return acc;
    }, { total: 0, mcq: 0, fib: 0, matching: 0 });

    setGoogleFormModal({ status: 'loading', title: quizTitle || 'Quiz Lab Pro Export', summary, copyUrl: null, error: null });

    try {
      const response = await fetch('/api/export-form', {
        method: 'POST',
        headers: apiHeaders(),
        body: JSON.stringify({ title: quizTitle || 'Quiz Lab Pro Export', questions: rawQuestions })
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.copyUrl) {
        throw new Error(data.error || `Export failed (HTTP ${response.status}).`);
      }

      setGoogleFormModal({
        status: 'ready',
        title: quizTitle || 'Quiz Lab Pro Export',
        summary,
        copyUrl: data.copyUrl,
        expiresAt: data.expiresAt,
        error: null
      });
    } catch (err) {
      setGoogleFormModal({
        status: 'error',
        title: quizTitle || 'Quiz Lab Pro Export',
        summary,
        copyUrl: null,
        error: err.message || 'Failed to generate Google Form.'
      });
    }
  };

  const questions = activeSection ? (sections[activeSection] || []) : [];
  const unsubscribeRef = useRef(null);
  const abortControllerRef = useRef(null);
  
  const [showSplash, setShowSplash] = useState(true);
  // Close combobox when clicking outside
  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    localStorage.setItem('theme_pref', JSON.stringify(isDark));
  }, [isDark]);

  useEffect(() => {
    let interval;
    if (isProcessing && progress < 98) {
      interval = setInterval(() => {
        setProgress(p => p + 0.1);
      }, 50);
    } else if (isSuccess) {
      setProgress(100);
    } else if (!isProcessing) {
      setProgress(0);
    }
    return () => clearInterval(interval);
  }, [isProcessing, isSuccess, progress]);

  // Auth Initialization (Updated for Google Sign In)
  useEffect(() => {
    const savedKey = localStorage.getItem(API_KEY_STORAGE);
    if (savedKey) {
      // Try decoding (new format); fall back to plaintext (legacy)
      const decoded = decodeKey(savedKey);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setUserCustomKey(decoded || savedKey);
      // Migrate legacy plaintext to encoded
      if (!decoded) localStorage.setItem(API_KEY_STORAGE, encodeKey(savedKey));
    }

    // Check if redirected from Google OAuth with session_token or auth_error
    const hash = window.location.hash;
    if (hash && hash.includes('session_token=')) {
      const match = hash.match(/session_token=([^&]+)/);
      if (match && match[1]) {
        localStorage.setItem(SESSION_TOKEN_KEY, match[1]);
      }
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    } else if (hash && hash.includes('auth_error=')) {
      const match = hash.match(/auth_error=([^&]+)/);
      if (match && match[1]) {
        alert('Login notification: ' + decodeURIComponent(match[1]));
      }
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }

    // Load from localStorage immediately to prevent UI flash
    const savedSec = localStorage.getItem(STORAGE_KEY);
    if (savedSec) {
      try { setSections(JSON.parse(savedSec)); } catch (e) { console.warn(e); }
    }
    const savedFol = localStorage.getItem(FOLDER_STORAGE_KEY);
    if (savedFol) {
      try { setModuleFolders(JSON.parse(savedFol)); } catch (e) { console.warn(e); }
    }

    const currentToken = getToken();
    if (!currentToken) {
      setUser(null);
      setLoading(false);
      return;
    }

    // Verify session with server proxy
    fetch('/api/auth/session', { headers: apiHeaders() })
      .then(res => {
        if (!res.ok) throw new Error('Session invalid');
        return res.json();
      })
      .then(data => {
        setUser(data.user);
        setLoading(false);

        // Fetch user Gemini key from server
        fetch('/api/settings', { headers: apiHeaders() })
          .then(r => r.json())
          .then(sData => {
            if (sData?.gemini_key) {
              const decoded = decodeKey(sData.gemini_key);
              if (decoded) {
                setUserCustomKey(decoded);
                localStorage.setItem(API_KEY_STORAGE, sData.gemini_key);
              }
            }
          })
          .catch(() => {});
      })
      .catch(() => {
        localStorage.removeItem(SESSION_TOKEN_KEY);
        setUser(null);
        setLoading(false);
      });
  }, []);

  // Sync to Cloud automatically if logged in via Vercel proxy
  useEffect(() => {
    if (!user) return;

    const loadModules = async () => {
      // Never overwrite live state if user is currently taking a quiz (especially scrambled)
      if (view === 'quiz') return;

      try {
        const res = await fetch('/api/modules', { headers: apiHeaders() });
        if (!res.ok) return;
        const data = await res.json();

        const newData = {};
        const newFolders = {};
        (data || []).forEach(row => {
          let parsedQs = [];
          try {
            parsedQs = typeof row.content === 'string' ? JSON.parse(row.content) : (row.content || []);
          } catch(e) {}
          newData[row.display_name] = parsedQs;
          newFolders[row.display_name] = row.folder_name || 'Saved Modules';
        });

        // Merge server rows into local state so local-only modules are never dropped
        setSections(prev => {
          const merged = { ...prev, ...newData };
          localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
          return merged;
        });
        setModuleFolders(prev => {
          const merged = { ...prev, ...newFolders };
          localStorage.setItem(FOLDER_STORAGE_KEY, JSON.stringify(merged));
          return merged;
        });
      } catch (err) {
        console.warn('Failed to load modules from server:', err);
      }
    };

    loadModules();

    // Cross-device sync: poll every 30 seconds
    const interval = setInterval(loadModules, 30000);
    return () => clearInterval(interval);
  }, [user, view]);

  const handleGoogleLogin = () => {
    window.location.href = '/api/auth/init';
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', headers: apiHeaders() });
    } catch (error) {
      console.warn('Logout API failed:', error);
    }
    localStorage.removeItem(SESSION_TOKEN_KEY);
    setUser(null);
    setUserCustomKey('');
    setSections({});
    setModuleFolders({});
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(FOLDER_STORAGE_KEY);
    localStorage.removeItem(API_KEY_STORAGE);
  };

  const keySyncTimerRef = useRef(null);

  const persistCustomKey = (key) => {
    if (keySyncTimerRef.current) {
      clearTimeout(keySyncTimerRef.current);
      keySyncTimerRef.current = null;
    }
    localStorage.setItem(API_KEY_STORAGE, encodeKey(key));

    // Sync to server if logged in
    if (user && getToken()) {
      fetch('/api/settings', {
        method: 'POST',
        headers: apiHeaders(),
        body: JSON.stringify({ gemini_key: encodeKey(key) })
      }).catch(err => console.warn('Failed to sync key to server:', err));
    }
  };

  const saveCustomKey = (key) => {
    setUserCustomKey(key);
    if (keySyncTimerRef.current) clearTimeout(keySyncTimerRef.current);
    keySyncTimerRef.current = setTimeout(() => {
      persistCustomKey(key);
    }, 500);
  };

  const removeCustomKey = () => {
    if (keySyncTimerRef.current) {
      clearTimeout(keySyncTimerRef.current);
      keySyncTimerRef.current = null;
    }
    setUserCustomKey('');
    localStorage.removeItem(API_KEY_STORAGE);

    // Remove from server if logged in
    if (user && getToken()) {
      fetch('/api/settings', {
        method: 'DELETE',
        headers: apiHeaders()
      }).catch(err => console.warn('Failed to remove key from server:', err));
    }
  };

  const toggleFolder = (folderName) => {
    setExpandedFolders(prev => ({
      ...prev,
      [folderName]: !prev[folderName]
    }));
  };

  const startFolderSelection = () => {
    setTempFolderInput('');
    setIsDropdownOpen(false);
    setShowFolderModal(true);
  };

  // --- RENAME HANDLERS ---
  const handleRenameFolder = async (oldName, newName) => {
    const trimmedNew = newName.trim();
    if (!trimmedNew || trimmedNew === oldName) {
      setEditingFolder(null);
      return;
    }
    const updatedFolders = { ...moduleFolders };
    let modulesToUpdate = [];

    Object.keys(updatedFolders).forEach(modName => {
      if (updatedFolders[modName] === oldName || (oldName === "Saved Modules" && !updatedFolders[modName])) {
        updatedFolders[modName] = trimmedNew;
        modulesToUpdate.push(modName);
      }
    });

    setModuleFolders(updatedFolders);
    localStorage.setItem(FOLDER_STORAGE_KEY, JSON.stringify(updatedFolders));
    
    setExpandedFolders(prev => {
      const state = prev[oldName];
      const newExpanded = { ...prev, [trimmedNew]: state };
      delete newExpanded[oldName];
      return newExpanded;
    });
    
    setEditingFolder(null);

    // Sync folder rename to server
    if (user && getToken()) {
      fetch('/api/modules', {
        method: 'PUT',
        headers: apiHeaders(),
        body: JSON.stringify({ folder_name: trimmedNew, modules: modulesToUpdate })
      }).catch(err => console.error('Folder rename sync failed:', err));
    }
  };
  const handleRenameModule = async (oldName, newName) => {
    const trimmedNew = newName.trim();
    if (!trimmedNew || trimmedNew === oldName) {
      setEditingModule(null);
      return;
    }
    if (sections[trimmedNew]) {
      alert(t[lang].renameExists);
      return;
    }

    const newSections = { ...sections, [trimmedNew]: sections[oldName] };
    delete newSections[oldName];
    setSections(newSections);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newSections));

    const newFolders = { ...moduleFolders, [trimmedNew]: moduleFolders[oldName] || "Saved Modules" };
    delete newFolders[oldName];
    setModuleFolders(newFolders);
    localStorage.setItem(FOLDER_STORAGE_KEY, JSON.stringify(newFolders));

    setEditingModule(null);

    if (user && getToken()) {
      fetch('/api/modules', {
        method: 'PUT',
        headers: apiHeaders(),
        body: JSON.stringify({
          old_name: oldName,
          new_name: trimmedNew,
          content: sections[oldName],
          folder_name: moduleFolders[oldName] || 'Saved Modules'
        })
      }).catch(err => console.error('Module rename sync failed:', err));
    }
  };

  // Phase 3: Direct File Upload Handler (.doc, .docx, .pdf, .txt)
  const handleFileUpload = async (file) => {
    if (!file) return;

    // Check size limit: 10MB
    if (file.size > 10 * 1024 * 1024) {
      alert(t[lang].fileSizeError);
      return;
    }

    const nameLower = (file.name || '').toLowerCase();
    if (!nameLower.endsWith('.doc') && !nameLower.endsWith('.docx') && !nameLower.endsWith('.pdf') && !nameLower.endsWith('.txt')) {
      alert(t[lang].invalidFileType);
      return;
    }

    try {
      setIsFileReading(true);
      setIsScannedFileNotice(false);

      const parsed = await parseDocumentFile(file);
      
      if (parsed && (parsed.text || parsed.pdfBase64)) {
        setFileExtractedText(parsed.text || '');
        setUploadedPdfBase64(parsed.pdfBase64 || null);
        setUploadedFileObj(file);
        setUploadedFileName(file.name);
        setUploadedFileSize(file.size || 0);
        
        // Auto-fill module name if not already set
        if (!moduleName.trim()) {
          const autoTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ');
          setModuleName(autoTitle);
        }

        if (parsed.isScanned || parsed.pdfBase64) {
          setIsScannedFileNotice(true);
        }
      } else {
        alert(lang === 'en' ? 'Could not extract text from this file.' : 'ဖိုင်မှ စာသားများ မထုတ်ယူနိုင်ပါ။');
      }
    } catch (err) {
      console.error('File parsing error:', err);
      alert((lang === 'en' ? 'Failed to read file: ' : 'ဖိုင်ဖတ်ရှုရာတွင် ချို့ယွင်းချက်ရှိပါသည်: ') + (err.message || ''));
    } finally {
      setIsFileReading(false);
      setIsDragOver(false);
    }
  };

  const handleAI_Import = async () => {
    const textToProcess = importMode === 'file' ? fileExtractedText : manualRawInput;
    if (!textToProcess && !uploadedPdfBase64) return;

    abortControllerRef.current = new AbortController();
    const signal = abortControllerRef.current.signal;

    setIsProcessing(true);
    setIsSuccess(false);
    setStatusMsg(uploadedPdfBase64 ? (lang === 'en' ? 'Scanning document with AI OCR...' : 'AI ဖြင့် စာရွက်စာတမ်းကို ဖတ်ရှုနေပါသည်...') : t[lang].chunkingData);
    setProgress(5);

    try {
      let allQuestionsAccumulator = [];
      
      // THE FIX: Smart Auto-Renamer
      let baseName = moduleName.trim() || `Module ${Object.keys(sections).length + 1}`;
      let name = baseName;
      let counter = 1;
      
      // If the name already exists, keep adding numbers until it's unique
      while (sections[name]) {
         name = `${baseName} (${counter})`;
         counter++;
      }
      
      const folderToSave = selectedFolderForImport.trim();

      // IF SCANNED/IMAGE PDF: Render pages to compressed JPEG batches in-browser and send to /api/parse
      // Avoids browser CORS on Google AI upload URLs, Vercel 4.5MB payload limit, and 60s timeouts.
      if (importMode === 'file' && uploadedPdfBase64) {
        const formatBatchQuestions = (newQuestions) => newQuestions
          .map(q => {
            const type = (q.type || 'mcq').toLowerCase();
            return {
              ...q,
              type,
              question: (q.question || '').trim(),
              text: (q.text || '').trim(),
              options: Array.isArray(q.options) ? q.options : [],
              correctAnswerIndex: q.correctAnswerIndex ?? 0,
              answerText: q.answerText || "",
              colA: q.colA || [],
              colB: q.colB || [],
              correctMatches: q.correctMatches || {}
            };
          })
          .filter(q => {
            if (q.type === 'header') return q.text.length > 0;
            if (q.type === 'matching') return q.colA.length > 0 && q.colB.length > 0;
            if (q.type === 'mcq') return q.question.length > 0 && q.options.length > 0;
            return q.question.length > 0;
          });

        const parseWithRetry = async (apiBody, statusLabel) => {
          let attempt = 0;
          const maxAttempts = 3;
          while (attempt < maxAttempts) {
            if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
            setStatusMsg(attempt > 0 ? `${statusLabel} (Retry ${attempt})` : statusLabel);

            const response = await fetch('/api/parse', {
              method: 'POST',
              headers: apiHeaders(),
              body: JSON.stringify(apiBody),
              signal: signal
            });

            if (response.ok) {
              return await response.json();
            }

            let errorMessage = `Server error (HTTP ${response.status}).`;
            if (response.status === 413) {
              errorMessage = 'Document payload too large (HTTP 413).';
            } else if (response.status === 504) {
              errorMessage = 'AI processing timed out (HTTP 504).';
            }
            try {
              const errJson = await response.json();
              errorMessage = errJson.error || errorMessage;
            } catch { /* ignore non-JSON error body */ }

            const errLower = errorMessage.toLowerCase();
            if (errLower.includes('demand') || errLower.includes('busy') || response.status === 429 || response.status === 503) {
              attempt++;
              if (attempt >= maxAttempts) throw new Error(errorMessage);
              setStatusMsg(lang === 'en' ? 'Server busy. Waiting 15s...' : 'ဆာဗာ အလုပ်များနေပါသည်။ ၁၅ စက္ကန့် စောင့်ပါ...');
              await new Promise(resolve => {
                const timeout = setTimeout(resolve, 15000);
                signal.addEventListener('abort', () => { clearTimeout(timeout); resolve(); });
              });
            } else if (errLower.includes('invalid json') || errLower.includes('empty response')) {
              attempt++;
              if (attempt >= maxAttempts) throw new Error(errorMessage);
              await new Promise(resolve => {
                const timeout = setTimeout(resolve, 2000);
                signal.addEventListener('abort', () => { clearTimeout(timeout); resolve(); });
              });
            } else {
              throw new Error(errorMessage);
            }
          }
        };

        let renderedSuccessfully = false;
        if (uploadedFileObj) {
          let pdfDoc = null;
          try {
            setStatusMsg(lang === 'en' ? 'Preparing document pages for AI vision...' : 'စာရွက်စာတမ်း စာမျက်နှာများကို ပြင်ဆင်နေပါသည်...');
            setProgress(10);

            const { pdf, numPages } = await openPdfForRendering(uploadedFileObj);
            pdfDoc = pdf;
            const PAGES_PER_BATCH = 1;

            for (let startPage = 1; startPage <= numPages; startPage += PAGES_PER_BATCH) {
              if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
              const endPage = Math.min(startPage + PAGES_PER_BATCH - 1, numPages);

              setStatusMsg(
                lang === 'en'
                  ? `Rendering pages ${startPage}–${endPage} of ${numPages}...`
                  : `စာမျက်နှာ ${startPage}–${endPage} / ${numPages} ကို ပြင်ဆင်နေပါသည်...`
              );
              const pageImages = await renderPdfPageRange(pdf, startPage, endPage);

              const scanLabel = lang === 'en'
                ? `AI Vision reading pages ${startPage}–${endPage} of ${numPages}...`
                : `AI စာလုံးဖတ်စနစ်ဖြင့် စာမျက်နှာ ${startPage}–${endPage} / ${numPages} ကို ဖတ်နေပါသည်...`;

              const apiBody = user
                ? { pageImages }
                : { pageImages, userCustomKey };

              const parsedData = await parseWithRetry(apiBody, scanLabel);
              const newQuestions = Array.isArray(parsedData) ? parsedData : (parsedData.questions || []);
              allQuestionsAccumulator = [...allQuestionsAccumulator, ...formatBatchQuestions(newQuestions)];

              setProgress(10 + (endPage / numPages) * 80);
            }
            renderedSuccessfully = true;
          } catch (renderErr) {
            if (renderErr.name === 'AbortError') throw renderErr;
            // If rendering failed before any pages were parsed and file is small (<= 3 MB), allow base64 fallback
            if (allQuestionsAccumulator.length > 0 || uploadedFileObj.size > 3 * 1024 * 1024 || !uploadedPdfBase64) {
              throw renderErr;
            }
            console.warn('PDF page rendering failed, falling back to direct base64:', renderErr);
          } finally {
            if (pdfDoc && typeof pdfDoc.destroy === 'function') {
              try { await pdfDoc.destroy(); } catch { /* ignore cleanup error */ }
            }
          }
        }

        if (!renderedSuccessfully) {
          setProgress(60);
          const scanLabel = lang === 'en' ? 'AI Vision reading document pages...' : 'AI စာလုံးဖတ်စနစ်ဖြင့် စာရွက်စာတမ်းကို ခွဲခြမ်းနေပါသည်...';
          const apiBody = user
            ? { pdfBase64: uploadedPdfBase64 }
            : { pdfBase64: uploadedPdfBase64, userCustomKey };
          const parsedData = await parseWithRetry(apiBody, scanLabel);
          const newQuestions = Array.isArray(parsedData) ? parsedData : (parsedData.questions || []);
          allQuestionsAccumulator = formatBatchQuestions(newQuestions);
        }
      } else {
        // STANDARD TEXT / DOCX BATCH PARSING
        const lines = (textToProcess || '').split(/\n+/);
        const MAX_CHARS = 20000; 
        const chunks = [];
        let currentChunk = "";

        for (const line of lines) {
          if (currentChunk.length + line.length > MAX_CHARS) {
            if (currentChunk.trim()) chunks.push(currentChunk.trim());
            currentChunk = line + "\n";
          } else {
            currentChunk += line + "\n";
          }
        }
        if (currentChunk.trim()) chunks.push(currentChunk.trim());

        for (let i = 0; i < chunks.length; i++) {
          if (signal.aborted) throw new DOMException('Aborted', 'AbortError'); 

          let attempt = 0;
          let maxAttempts = 3; 
          let chunkData = null;

          while (attempt < maxAttempts) {
            if (signal.aborted) throw new DOMException('Aborted', 'AbortError');

            setStatusMsg(lang === 'en' 
              ? `Parsing batch ${i + 1} of ${chunks.length}... ${attempt > 0 ? `(Retry ${attempt})` : ''}` 
              : `အစု ${i + 1} / ${chunks.length} ကို လုပ်ဆောင်နေပါသည်... ${attempt > 0 ? `(အကြိမ် ${attempt})` : ''}`
            );
            console.log(`--- EXACT TEXT SENT TO AI (Batch ${i+1}) ---`, JSON.stringify(chunks[i]));
            // Server reads key from Supabase via X-Session-Token header, or falls back to userCustomKey
            const apiBody = user
              ? { rawInput: chunks[i] }
              : { rawInput: chunks[i], userCustomKey };
            const response = await fetch('/api/parse', {
              method: 'POST',
              headers: apiHeaders(),
              body: JSON.stringify(apiBody),
              signal: signal
            });

            if (response.ok) {
              chunkData = await response.json();
              break; 
            }

            let errorMessage = `Server error (HTTP ${response.status}).`;
            try {
              const errorData = await response.json();
              errorMessage = errorData.error || errorMessage;
            } catch (err) { console.warn('Error response parse failed:', err.message); }

            const errLower = errorMessage.toLowerCase();
            if (errLower.includes('demand') || errLower.includes('busy') || response.status === 503) {
              attempt++;
              if (attempt >= maxAttempts) throw new Error("High Demand");
              
              setStatusMsg(lang === 'en' ? `Server busy. Waiting 15s...` : `ဆာဗာ အလုပ်များနေပါသည်။ ၁၅ စက္ကန့် စောင့်ပါ...`);
              await new Promise(resolve => {
                 const timeout = setTimeout(resolve, 15000); 
                 signal.addEventListener('abort', () => { clearTimeout(timeout); resolve(); });
              });
            } else {
              throw new Error(errorMessage); 
            }
          }

          const newQuestions = Array.isArray(chunkData) ? chunkData : (chunkData.questions || []);
          
          const formattedBatch = newQuestions.map((q) => ({
            ...q,
            type: (q.type || 'mcq').toLowerCase(),
            question: q.question || "Question text missing",
            options: q.options || [],
            correctAnswerIndex: q.correctAnswerIndex ?? 0,
            answerText: q.answerText || "",
            colA: q.colA || [],
            colB: q.colB || [],
            correctMatches: q.correctMatches || {}
          }));

          allQuestionsAccumulator = [...allQuestionsAccumulator, ...formattedBatch];

          setProgress(5 + ((i + 1) / chunks.length) * 85);

          if (i < chunks.length - 1) {
            await new Promise(resolve => {
              const timeout = setTimeout(resolve, 8000); 
              signal.addEventListener('abort', () => {
                clearTimeout(timeout);
                resolve();
              });
            });
          }
        }
      } 

      setIsProcessing(false);
      setIsSuccess(true);
      setProgress(100);
      setStatusMsg(t[lang].parsedSuccessfully);
      
      // Phase 2: Route directly to Preview & Edit screen with parsed questions
      setPreviewQuestions(allQuestionsAccumulator);
      setPreviewModuleName(name);
      setPreviewFolderName(folderToSave);

      setTimeout(() => {
        setIsSuccess(false);
        setView('preview');
      }, 900);

   } catch (error) {
      setIsProcessing(false);
      setStatusMsg('');
      setProgress(0);
      if (error.name === 'AbortError') return; 

      const errorString = (error.message || "").toLowerCase();
      if (errorString.includes('quota') || errorString.includes('limit') || errorString.includes('429') || errorString.includes('busy') || errorString.includes('503')) {
        if (userCustomKey) {
          alert(lang === 'en' ? "Your Private API Key hit a limit. Please wait a minute." : "သင်၏ API Key ကန့်သတ်ချက် ပြည့်သွားပါပြီ။");
        } else {
          alert(`${t[lang].freeTierBusy}\n\n${t[lang].freeTierBusyDesc}`);
          setShowSettings(true); 
        }
      } else {
        const detail = error.message ? `\n\nDetails: ${error.message}` : '';
        alert(`${t[lang].errorGeneric}${detail}`);
      }
    }
  };

  // Phase 2: Save and confirm edited preview module
  const handleSavePreview = async () => {
    const finalName = (previewModuleName || '').trim() || `Module_${Object.keys(sections).length + 1}`;
    const targetFolder = (previewFolderName || '').trim() || 'Saved Modules';
    const finalQuestions = previewQuestions.filter(q => {
      if (q.type === 'header') return (q.text || '').trim().length > 0;
      return (q.question || '').trim().length > 0;
    }).map(q => {
      if (q.type === 'matching' && Array.isArray(q.colB) && q.colB.length > 1) {
        // Build the original true pair relationships
        const pairs = (q.colA || []).map((itemA, aIdx) => {
          const bIdx = q.correctMatches ? (q.correctMatches[aIdx] ?? q.correctMatches[String(aIdx)] ?? aIdx) : aIdx;
          return { itemA, itemB: q.colB[bIdx] };
        });

        // Derangement / Guaranteed Shuffle: Ensure colB is NEVER in the exact same line as colA
        let shuffledB = [...q.colB];
        let attempts = 0;
        let isSameOrder = true;

        while (isSameOrder && attempts < 20) {
          attempts++;
          for (let i = shuffledB.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffledB[i], shuffledB[j]] = [shuffledB[j], shuffledB[i]];
          }
          // If 2+ items, ensure at least one (or none if possible) matches the exact same line
          isSameOrder = shuffledB.every((b, idx) => b && b.text === pairs[idx]?.itemB?.text);
        }

        // If simple 2-item swap is needed when random landed on identical order
        if (isSameOrder && shuffledB.length === 2) {
          shuffledB = [shuffledB[1], shuffledB[0]];
        }

        // Recompute correctMatches mapping each itemA to its new position in shuffledB
        const newCorrectMatches = {};
        pairs.forEach((pair, aIdx) => {
          const newBIdx = shuffledB.findIndex(b => b && b.text === pair.itemB?.text);
          newCorrectMatches[aIdx] = newBIdx >= 0 ? newBIdx : aIdx;
        });

        return {
          ...q,
          colB: shuffledB,
          correctMatches: newCorrectMatches
        };
      }
      return q;
    });

    if (finalQuestions.length === 0) {
      alert(t[lang].noQuestionsInPreview);
      return;
    }

    setSections(prev => {
      const updated = { ...prev, [finalName]: finalQuestions };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });

    setModuleFolders(prev => {
      const updated = { ...prev, [finalName]: targetFolder };
      localStorage.setItem(FOLDER_STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });

    setExpandedFolders(prev => ({ ...prev, [targetFolder]: true }));

    if (user && getToken()) {
      try {
        await fetch('/api/modules', {
          method: 'POST',
          headers: apiHeaders(),
          body: JSON.stringify({
            display_name: finalName,
            content: finalQuestions,
            folder_name: targetFolder
          })
        });
      } catch (err) {
        console.error('Preview save sync failed:', err);
      }
    }

    // Reset import inputs and return to menu
    setRawInput('');
    setModuleName('');
    setPreviewQuestions([]);
    setView('menu');
  };

  const handleDeleteConfirm = async () => {
    if (!showConfirm) return;
    const name = showConfirm;
    
    const newSections = { ...sections };
    delete newSections[name];
    setSections(newSections);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newSections));

    const newFolders = { ...moduleFolders };
    delete newFolders[name];
    setModuleFolders(newFolders);
    localStorage.setItem(FOLDER_STORAGE_KEY, JSON.stringify(newFolders));

    setShowConfirm(null);

    if (user && getToken()) {
      fetch('/api/modules', {
        method: 'DELETE',
        headers: apiHeaders(),
        body: JSON.stringify({ display_name: name })
      }).catch(err => console.error('Module delete sync failed:', err));
    }
  };

  const handleDeleteFolderConfirm = async () => {
    if (!showFolderDeleteConfirm) return;
    const folderName = showFolderDeleteConfirm;
    
    const modulesToDelete = Object.keys(sections).filter(modName => 
      (moduleFolders[modName] || 'Saved Modules') === folderName
    );

    const newSections = { ...sections };
    const newFolders = { ...moduleFolders };

    modulesToDelete.forEach(mod => {
      delete newSections[mod];
      delete newFolders[mod];
    });

    setSections(newSections);
    setModuleFolders(newFolders);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newSections));
    localStorage.setItem(FOLDER_STORAGE_KEY, JSON.stringify(newFolders));
    
    setShowFolderDeleteConfirm(null);

    if (user && getToken()) {
      fetch('/api/modules', {
        method: 'DELETE',
        headers: apiHeaders(),
        body: JSON.stringify({ modules: modulesToDelete })
      }).catch(err => console.error('Folder delete sync failed:', err));
    }
  };

  const checkCorrect = (q, val) => {
    if (!q || val === undefined || q.type === 'header') return false;
    try {
      if (q.type === 'mcq' || q.type === 'tf') {
        const correctText = Array.isArray(q.options) ? q.options[q.correctAnswerIndex] : null;
        if (typeof val === 'string') {
          return correctText !== null && val === correctText;
        }
        if (typeof val === 'object' && val !== null && val.optText !== undefined) {
          return val.optText === correctText;
        }
        if (typeof val === 'number') {
          // If stored as index, verify with options
          if (Array.isArray(q.options) && q.options[val] !== undefined) {
            return q.options[val] === correctText;
          }
          return Number(val) === Number(q.correctAnswerIndex);
        }
        return false;
      }
      if (q.type === 'fib') {
        const cleanInput = (str) => {
          if (typeof str !== 'string' && typeof str !== 'number') return '';
          return String(str).trim().toLowerCase().replace(/\s*,\s*/g, ',').replace(/\s+/g, ' ');
        };
        const userInput = cleanInput(val);
        const officialAnswer = cleanInput(q.answerText);
        if (!userInput || !officialAnswer) return false;
        const officialParts = officialAnswer.split(/\s+or\s+|\//);
        const userParts = userInput.split(/\s+or\s+|\//);
        return userParts.every(part => officialParts.includes(part));
      }
      if (q.type === 'matching') {
        if (!val || typeof val !== 'object' || Object.keys(val).length === 0) return false;
        if (!Array.isArray(q.colA) || !q.correctMatches) return false;
        return q.colA.every((_, aIdx) => val[aIdx] === q.correctMatches[aIdx] || val[aIdx] === q.correctMatches[String(aIdx)]);
      }
    } catch (err) {
      console.warn('checkCorrect safety error:', err);
      return false;
    }
    return false;
  };

  // Helper to safely render underlines (<u>...</u>) and blank tokens
  const renderFormattedQuestion = (text) => {
    if (!text) return "";
    const rawStr = typeof text === 'string' ? text : (text?.text || String(text || ''));
    const parts = rawStr.split(/(<u>[\s\S]*?<\/u>|___+)/gi);
    if (parts.length === 1) return rawStr;

    return parts.map((part, pIdx) => {
      if (typeof part === 'string' && part.toLowerCase().startsWith('<u>') && part.toLowerCase().endsWith('</u>')) {
        const word = part.replace(/<\/?u>/gi, '');
        return (
          <span 
            key={pIdx} 
            className="font-bold underline decoration-current decoration-2 underline-offset-4"
          >
            {word}
          </span>
        );
      }
      if (typeof part === 'string' && /^___+$/.test(part)) {
        return (
          <span 
            key={pIdx} 
            className="inline-block border-b-2 border-current min-w-[3rem] mx-1 align-baseline"
          />
        );
      }
      return part;
    });
  };

  // Helper to render reading passages with highlighted numbered blanks like (14)
  const renderPassageText = (text) => {
    if (!text) return "";
    const rawStr = typeof text === 'string' ? text : (text?.text || String(text || ''));
    const parts = rawStr.split(/([（(]\s*\d{1,3}\s*[）)])/g);
    if (parts.length === 1) return rawStr;

    return parts.map((part, pIdx) => {
      if (/^[（(]\s*\d{1,3}\s*[）)]$/.test(part)) {
        return (
          <span
            key={pIdx}
            className={`inline-flex items-center px-2 py-0.5 mx-0.5 rounded-md text-xs font-bold border ${
              isDark
                ? 'bg-blue-500/15 text-blue-300 border-blue-500/30'
                : 'bg-blue-50 text-blue-700 border-blue-200'
            }`}
          >
            {part.trim()}
          </span>
        );
      }
      return part;
    });
  };

  // Fisher-Yates Scramble function (Toggles between Scrambled and Original order)
  const handleScrambleCurrentQuiz = () => {
    if (!activeSection || !sections[activeSection]) return;
    const currentList = sections[activeSection];

    // Ensure baseline original order is preserved in memory with persistent UIDs
    if (!originalSectionsRef.current[activeSection]) {
      const cloned = JSON.parse(JSON.stringify(sections[activeSection]));
      cloned.forEach((q, idx) => {
        getQuestionId(q, idx);
      });
      originalSectionsRef.current[activeSection] = cloned;
    }

    // Ensure currentList items also have UIDs
    currentList.forEach((q, idx) => {
      getQuestionId(q, idx);
    });

    // If currently scrambled, restore original order
    if (isScrambled && originalSectionsRef.current[activeSection]) {
      const originalList = originalSectionsRef.current[activeSection];
      const restoredSections = {
        ...sections,
        [activeSection]: originalList
      };
      setSections(restoredSections);
      setIsScrambled(false);
      return;
    }

    // Scramble from original baseline to prevent cumulative skewing
    const sourceList = JSON.parse(JSON.stringify(originalSectionsRef.current[activeSection] || sections[activeSection]));

    // 1. Scramble options for all MCQs (guaranteeing a new shuffle each time)
    const processedList = sourceList.map((q, idx) => {
      getQuestionId(q, idx);
      if (q.type !== 'mcq' && q.type !== 'tf') return q;
      if (!Array.isArray(q.options) || q.options.length <= 1) return q;

      const correctOptText = q.options[q.correctAnswerIndex];
      const newOptions = [...q.options];

      // Fisher-Yates shuffle options
      for (let i = newOptions.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newOptions[i], newOptions[j]] = [newOptions[j], newOptions[i]];
      }

      const newCorrectIdx = newOptions.indexOf(correctOptText);

      return {
        ...q,
        options: newOptions,
        correctAnswerIndex: newCorrectIdx >= 0 ? newCorrectIdx : 0
      };
    }).map((q) => {
      // Also scramble Matching options (colB) on Scramble button click!
      if (q.type !== 'matching') return q;
      if (!Array.isArray(q.colA) || !Array.isArray(q.colB) || q.colB.length <= 1) return q;

      const pairs = q.colA.map((itemA, aIdx) => {
        const bIdx = q.correctMatches ? (q.correctMatches[aIdx] ?? q.correctMatches[String(aIdx)] ?? aIdx) : aIdx;
        return { itemA, itemB: q.colB[bIdx] };
      });

      // Guaranteed shuffle: Ensure colB is never in identical order
      let shuffledB = [...q.colB];
      let attempts = 0;
      let isSameOrder = true;

      while (isSameOrder && attempts < 20) {
        attempts++;
        for (let i = shuffledB.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [shuffledB[i], shuffledB[j]] = [shuffledB[j], shuffledB[i]];
        }
        isSameOrder = shuffledB.every((b, idx) => b && b.text === pairs[idx]?.itemB?.text);
      }

      if (isSameOrder && shuffledB.length === 2) {
        shuffledB = [shuffledB[1], shuffledB[0]];
      }

      const newMatches = {};
      pairs.forEach((pair, aIdx) => {
        const newBIdx = shuffledB.findIndex(b => b && b.text === pair.itemB?.text);
        newMatches[aIdx] = newBIdx >= 0 ? newBIdx : aIdx;
      });

      return {
        ...q,
        colB: shuffledB,
        correctMatches: newMatches
      };
    });

    // 2. Fisher-Yates shuffle questions within blocks between headers
    const result = [];
    let block = [];

    const flushBlock = () => {
      for (let i = block.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [block[i], block[j]] = [block[j], block[i]];
      }
      result.push(...block);
      block = [];
    };

    processedList.forEach((item) => {
      if (item.type === 'header') {
        flushBlock();
        result.push(item);
      } else {
        block.push(item);
      }
    });
    flushBlock();

    const updatedSections = {
      ...sections,
      [activeSection]: result
    };
    setSections(updatedSections);
    setIsScrambled(true);
  };

  const scrollToNext = (idx) => {
    const nextEl = document.getElementById(`q-card-${idx + 1}`);
    if (nextEl) {
      nextEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const input = document.getElementById(`fib-inp-${idx + 1}`);
      if (input) setTimeout(() => input.focus(), 400);
    }
  };

  const calculateScore = () => {
    let count = 0;
    questions.forEach((q, idx) => {
      if (q.type === 'header') return;
      const qId = getQuestionId(q, idx);
      const val = answers[qId] !== undefined ? answers[qId] : answers[idx];
      if (val !== undefined && checkCorrect(q, val)) {
        count++;
      }
    });
    return count;
  };

  const existingFolders = Array.from(new Set(Object.values(moduleFolders).filter(f => f && f.trim() !== '')));

  const groupedModules = Object.keys(sections).reduce((acc, modName) => {
    const folder = moduleFolders[modName] || "Saved Modules";
    if (!acc[folder]) acc[folder] = [];
    acc[folder].push(modName);
    return acc;
  }, {});

  const th = {
    bgMain: isDark ? 'bg-[#0B1120]' : 'bg-slate-50',
    textMain: isDark ? 'text-white' : 'text-slate-900',
    textMuted: isDark ? 'text-slate-400' : 'text-slate-500',
    card: isDark ? 'bg-[#111827] border-slate-800/60 shadow-lg' : 'bg-white border-slate-200 shadow-sm',
    cardHover: isDark ? 'hover:border-slate-700' : 'hover:border-slate-300 hover:shadow-md',
    navBg: isDark ? 'bg-[#0B1120]/80 border-white/5' : 'bg-white/80 border-slate-200 shadow-sm',
    btnDefault: isDark ? 'bg-slate-800/40 border-white/5 text-slate-400 hover:text-white' : 'bg-slate-100 border-slate-200 text-slate-600 hover:text-blue-600',
    btnActive: isDark ? 'bg-white/10 text-blue-400' : 'bg-blue-50 text-blue-600',
    inputBg: isDark ? 'bg-[#0B1120] border-slate-800 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-blue-500',
    pill: isDark ? 'bg-slate-800/60 border-slate-700/80 text-blue-400/90' : 'bg-blue-50 border-blue-200 text-blue-600',
    mcqOpt: isDark ? 'bg-[#1f2937]/40 border-slate-700/80 hover:bg-[#1f2937]/90 text-zinc-200' : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-700',
    matchCont: isDark ? 'bg-slate-800/50 border-slate-700/50' : 'bg-slate-100 border-slate-200',
    matchItem: isDark ? 'bg-[#111827] border-slate-800/50 hover:bg-slate-800/40 text-slate-200' : 'bg-white border-b-slate-100 hover:bg-slate-50 text-slate-700',
    matchActive: isDark ? 'bg-blue-900/30' : 'bg-blue-50',
    modalOverlay: isDark ? 'bg-black/80' : 'bg-slate-900/40',
  };
  if (showSplash) {
  return (
    <div className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center w-full h-full transition-opacity duration-1000 ${isDark ? 'bg-[#0B1120]' : 'bg-[#f8fafc]'}`}>
      <div className="w-[85vw] max-w-[500px] aspect-video animate-in zoom-in-95 fade-in duration-1000 ease-out">
        <img 
          src="/file.svg" 
          className="w-full h-full object-contain"
          style={{ imageRendering: '-webkit-optimize-contrast', shapeRendering: 'geometricPrecision' }}
        />
      </div>
      <div className="absolute bottom-12 animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-300">
        <p className={`text-[10px] font-black tracking-[0.2em] uppercase opacity-40 ${isDark ? 'text-white' : 'text-slate-900'}`}>
          Powered by Yadanar
        </p>
      </div>
    </div>
  );
}
  if (loading) return (
    <div className={`min-h-screen flex flex-col items-center justify-center gap-4 ${th.bgMain}`}>
      <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      <div className="text-blue-500 font-bold uppercase tracking-widest text-[10px]">{t[lang].loading}</div>
    </div>
  );

  let questionCounter = 0;
  const totalQuestions = questions.filter(q => q.type !== 'header').length;

  return (
    <div className={`min-h-screen font-sans selection:bg-blue-500/30 pt-24 transition-colors duration-300 ${th.bgMain}`}>
      
      <nav className={`fixed top-4 left-1/2 -translate-x-1/2 w-[95%] max-w-5xl z-[1000] backdrop-blur-xl border rounded-2xl px-4 py-2.5 flex justify-between items-center transition-all ${th.navBg}`}>
        <div className="flex items-center gap-1">
          <div className="flex items-center gap-2 mr-4 cursor-pointer group" onClick={() => setView('menu')}>
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-900/20 group-hover:bg-blue-500 transition-colors">
              <BookOpen className="text-white w-5 h-5" />
            </div>
            <h1 className={`hidden sm:block text-sm font-black tracking-widest uppercase italic ${th.textMain}`}>
              {t[lang].appTitle}
            </h1>
          </div>

          {view !== 'preview' && (
            <>
              <div className={`h-6 w-px mx-2 hidden sm:block ${isDark ? 'bg-white/10' : 'bg-slate-300'}`} />

              <button 
                onClick={startFolderSelection} 
                className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all text-xs font-bold uppercase tracking-tight ${view === 'import' ? th.btnActive : th.btnDefault}`}
              >
                <Plus className="w-4 h-4" />
                <span className="hidden md:block">{t[lang].addNewModule}</span>
              </button>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          {view === 'quiz' && (
            <>
              <button 
                onClick={handleScrambleCurrentQuiz}
                title={isScrambled ? (lang === 'en' ? 'Restore original order' : 'မူလအစဉ်အတိုင်း ပြန်ထားမည်') : t[lang].scramble}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition-all text-xs font-bold ${isScrambled ? (isDark ? 'bg-amber-500/15 border-amber-500/40 text-amber-300 hover:bg-amber-500/25' : 'bg-amber-50 border-amber-300 text-amber-700 hover:bg-amber-100') : (isDark ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400 hover:bg-indigo-500/20' : 'bg-indigo-50 border-indigo-200 text-indigo-600 hover:bg-indigo-100')}`}
              >
                <Shuffle className={`w-3.5 h-3.5 ${isScrambled ? 'rotate-180 transition-transform' : ''}`} />
                <span className="hidden sm:inline">
                  {isScrambled ? (lang === 'en' ? 'Unscramble' : 'မူလအစဉ်') : (lang === 'en' ? 'Scramble' : 'ရောမွှေမည်')}
                </span>
              </button>

              <button
                onClick={() => handleExportGoogleForm(activeSection, questions)}
                title="Export to Google Form"
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition-all text-xs font-bold ${isDark ? 'bg-purple-500/10 border-purple-500/30 text-purple-300 hover:bg-purple-500/20' : 'bg-purple-50 border-purple-200 text-purple-700 hover:bg-purple-100'}`}
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Google Form</span>
              </button>

              <div className={`mr-2 flex items-center gap-3 px-3 py-1.5 rounded-full ${isDark ? 'bg-green-500/10 border border-green-500/20' : 'bg-green-50 border border-green-200'}`}>
                <Target className={`w-3.5 h-3.5 ${isDark ? 'text-green-400' : 'text-green-600'}`} />
                <span className={`text-[10px] font-black uppercase tracking-tighter ${isDark ? 'text-green-400' : 'text-green-600'}`}>
                  {calculateScore()} / {totalQuestions}
                </span>
                <button 
                  onClick={() => {setAnswers({}); setFibInput({}); setRevealed({}); setMatchTemp({}); setMatchSelectedA({}); window.scrollTo(0,0);}} 
                  className={`transition-colors ml-1 p-0.5 ${isDark ? 'text-green-500 hover:text-green-300' : 'text-green-600 hover:text-green-800'}`}
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              </div>
            </>
          )}

          <button 
            onClick={() => setIsDark(!isDark)} 
            className={`h-9 w-9 flex items-center justify-center rounded-xl transition-all border ${th.btnDefault}`}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button 
            onClick={() => setLang(lang === 'en' ? 'mm' : 'en')} 
            className={`h-9 px-3 rounded-xl border text-[10px] font-black transition-all ${th.btnDefault}`}
          >
            {lang === 'en' ? 'မြန်မာ' : 'ENG'}
          </button>
          
          <button 
            onClick={() => setShowSettings(true)} 
            className={`h-9 w-9 flex items-center justify-center rounded-xl transition-all border ${showSettings ? 'bg-blue-600 border-blue-400 text-white shadow-lg' : th.btnDefault}`}
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto p-4 md:p-8 relative z-0 mt-4">
        
        {view === 'menu' && (
          <div className="space-y-12 animate-in fade-in duration-500">
            {Object.keys(groupedModules).length === 0 && (
              <div className="text-center py-20">
                <button onClick={startFolderSelection} className={`p-10 border-2 border-dashed rounded-3xl font-black uppercase text-xs transition-all flex flex-col items-center gap-4 mx-auto group ${isDark ? 'border-slate-800 text-slate-600 hover:text-blue-400 hover:border-blue-500/50' : 'border-slate-300 text-slate-400 hover:text-blue-600 hover:border-blue-400 hover:bg-blue-50'}`}>
                  <Plus className="w-8 h-8 group-hover:scale-110 transition-transform" /> {t[lang].addNewFolder}
                </button>
                <p className={`text-xs mt-4 opacity-50 italic ${th.textMuted}`}>
                   {t[lang].folderHint}
                </p>
              </div>
            )}
            
            {/* RENDER ACCORDION FOLDERS */}
            {Object.entries(groupedModules).map(([folderName, mods]) => {
              const isExpanded = expandedFolders[folderName] === true;
              
              return (
                <div key={folderName} className={`mb-10 rounded-[2rem] border transition-all duration-300 ${isDark ? 'border-slate-800/60 bg-[#0F1626]' : 'border-slate-200 bg-slate-50'}`}>
                  
                  {/* FOLDER HEADER */}
                  <div 
                    onClick={() => toggleFolder(folderName)}
                    className="flex items-center justify-between p-6 cursor-pointer select-none group"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-2xl transition-colors ${isExpanded ? 'bg-blue-600 text-white' : (isDark ? 'bg-slate-800 text-blue-500' : 'bg-blue-100 text-blue-600')}`}>
                        {isExpanded ? <FolderOpen className="w-6 h-6" /> : <Folder className="w-6 h-6" />}
                      </div>
                      
                      {/* EDIT FOLDER NAME */}
                      {editingFolder === folderName ? (
                         <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                           <input 
                              autoFocus 
                              value={editFolderInput} 
                              onChange={e => setEditFolderInput(e.target.value)} 
                              onKeyDown={(e) => {
                                 if(e.key === 'Enter') handleRenameFolder(folderName, editFolderInput); 
                                 if(e.key === 'Escape') setEditingFolder(null);
                              }} 
                              className={`px-3 py-1 rounded bg-transparent border-b outline-none font-black uppercase tracking-widest ${th.textMain} ${isDark ? 'border-blue-500 focus:bg-slate-800' : 'border-blue-600 focus:bg-white'}`} 
                           />
                           <button onClick={() => handleRenameFolder(folderName, editFolderInput)} className="p-1.5 text-green-500 hover:bg-green-500/10 rounded-lg transition-colors"><Check className="w-5 h-5"/></button>
                           <button onClick={() => setEditingFolder(null)} className="p-1.5 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"><X className="w-5 h-5"/></button>
                         </div>
                      ) : (
                         <div className="flex items-center gap-4">
                           <div>
                             <h2 className={`text-xl font-black uppercase tracking-widest ${th.textMain}`}>{folderName}</h2>
                             <p className={`text-[10px] font-bold mt-1 tracking-widest uppercase ${th.textMuted}`}>
                               {formatNumber(mods.length, lang)} {t[lang].moduleCount}
                             </p>
                           </div>
                           
                           {/* HEADER ACTION BUTTONS */}
                           <div className="flex gap-2 ml-4 opacity-0 group-hover:opacity-100 transition-all">
                              <button 
                                onClick={(e) => { e.stopPropagation(); setEditingFolder(folderName); setEditFolderInput(folderName); }} 
                                className={`p-2.5 rounded-xl transition-all ${isDark ? 'text-slate-500 hover:text-blue-500 hover:bg-blue-500/10' : 'text-slate-400 hover:text-blue-500 hover:bg-blue-50'}`}
                              >
                                <Pencil className="w-5 h-5" />
                              </button>
                              <button 
                                onClick={(e) => { e.stopPropagation(); setShowFolderDeleteConfirm(folderName); }} 
                                className={`p-2.5 rounded-xl transition-all ${isDark ? 'text-slate-500 hover:text-red-500 hover:bg-red-500/10' : 'text-slate-400 hover:text-red-500 hover:bg-red-50'}`}
                              >
                                <Trash2 className="w-5 h-5" />
                              </button>
                           </div>
                         </div>
                      )}
                    </div>
                    
                    <div className={`p-2 rounded-full transition-colors ${isDark ? 'group-hover:bg-slate-800' : 'group-hover:bg-slate-200'}`}>
                      {isExpanded ? 
                        <ChevronDown className={`w-5 h-5 ${th.textMuted}`} /> : 
                        <ChevronRight className={`w-5 h-5 ${th.textMuted}`} />
                      }
                    </div>
                  </div>
                  
                  {/* FOLDER CONTENTS */}
                  {isExpanded && (
                    <div className="px-6 pb-6 pt-2 grid grid-cols-1 sm:grid-cols-2 gap-4 animate-in slide-in-from-top-2 duration-300">
                      {mods.map(name => (
                        <div key={name} className={`relative group border rounded-3xl p-6 transition-all cursor-pointer ${th.card} ${th.cardHover}`} onClick={() => {setActiveSection(name); setIsScrambled(false); setAnswers({}); setView('quiz'); window.scrollTo(0,0);}}>
                          
                          {/* EDIT MODULE NAME */}
                          {editingModule === name ? (
                             <div className="mb-2 relative z-10" onClick={(e) => e.stopPropagation()}>
                               <input 
                                  autoFocus 
                                  value={editModuleInput} 
                                  onChange={e => setEditModuleInput(e.target.value)} 
                                  onKeyDown={(e) => {
                                     if(e.key === 'Enter') handleRenameModule(name, editModuleInput); 
                                     if(e.key === 'Escape') setEditingModule(null);
                                  }} 
                                  className={`w-full px-2 py-1.5 rounded bg-transparent border-b outline-none font-bold text-lg ${th.textMain} ${isDark ? 'border-blue-500 focus:bg-slate-800' : 'border-blue-600 focus:bg-slate-100'}`} 
                               />
                               <div className="flex gap-2 mt-3">
                                  <button onClick={() => handleRenameModule(name, editModuleInput)} className="p-1.5 text-green-500 hover:bg-green-500/10 rounded-lg transition-colors"><Check className="w-4 h-4"/></button>
                                  <button onClick={() => setEditingModule(null)} className="p-1.5 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"><X className="w-4 h-4"/></button>
                               </div>
                             </div>
                          ) : (
                             <>
                                <h3 className={`text-lg font-bold mb-1 pr-20 ${th.textMain}`}>{name}</h3>
                                <p className={`text-[10px] uppercase font-black tracking-widest ${th.textMuted}`}>{formatNumber(sections[name].filter(q => q.type !== 'header').length, lang)} {t[lang].questions}</p>
                             </>
                          )}

                          <div className="absolute top-4 right-4 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={(e) => { e.stopPropagation(); setEditingModule(name); setEditModuleInput(name); }} className={`p-2 rounded-xl border transition-all shadow-xl ${isDark ? 'bg-[#0B1120] border-slate-800 text-slate-400 hover:text-blue-500 hover:border-blue-500/50' : 'bg-white border-slate-200 text-slate-400 hover:text-blue-500 hover:bg-blue-50'}`}><Pencil className="w-4 h-4" /></button>
                              <button onClick={(e) => { e.stopPropagation(); setShowConfirm(name); }} className={`p-2 rounded-xl border transition-all shadow-xl ${isDark ? 'bg-[#0B1120] border-slate-800 text-slate-400 hover:text-red-500 hover:border-red-500/50' : 'bg-white border-slate-200 text-slate-400 hover:text-red-500 hover:bg-red-50'}`}><Trash2 className="w-4 h-4" /></button>
                          </div>
                        </div>
                      ))}
                      
                      {/* ADD TO THIS FOLDER BUTTON */}
                      <div 
                        onClick={() => {
                          setSelectedFolderForImport(folderName);
                          setRawInput(''); 
                          setModuleName('');
                          setView('import');
                          window.scrollTo(0,0);
                        }}
                        className={`relative flex flex-col items-center justify-center min-h-[120px] group border-2 border-dashed rounded-3xl p-6 transition-all cursor-pointer ${isDark ? 'border-slate-800 text-slate-500 hover:text-blue-400 hover:border-blue-500/50 hover:bg-blue-500/5' : 'border-slate-300 text-slate-400 hover:text-blue-600 hover:border-blue-400 hover:bg-blue-50'}`}
                      >
                        <Plus className="w-8 h-8 mb-2 group-hover:scale-110 transition-transform" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-center">Add to <br/>{folderName}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            
            {/* PERSISTENT 'ADD NEW FOLDER' BUTTON AT THE BOTTOM */}
            {Object.keys(groupedModules).length > 0 && (
              <div 
                onClick={startFolderSelection} 
                className={`mt-8 mb-20 rounded-[2rem] border-2 border-dashed transition-all duration-300 cursor-pointer flex flex-col items-center justify-center p-10 group ${isDark ? 'border-slate-800 text-slate-500 hover:text-blue-400 hover:border-blue-500/50 hover:bg-blue-500/5' : 'border-slate-300 text-slate-400 hover:text-blue-600 hover:border-blue-400 hover:bg-blue-50'}`}
              >
                <div className={`p-4 rounded-full mb-3 transition-transform duration-300 group-hover:scale-110 ${isDark ? 'bg-slate-800/50' : 'bg-slate-100'}`}>
                  <Plus className="w-8 h-8" />
                </div>
                <h3 className="text-sm font-black uppercase tracking-widest">{t[lang].addNewFolder}</h3>
                <p className={`text-[10px] mt-2 tracking-widest uppercase ${th.textMuted}`}>{t[lang].clickToStart}</p>
              </div>
            )}
          </div>
        )}

        {view === 'quiz' && (
          <div className="space-y-8 pb-40 animate-in slide-in-from-right-4 duration-300">
            <h2 className={`text-2xl font-black border-b pb-4 tracking-tight uppercase italic ${th.textMain} ${isDark ? 'border-slate-800/60' : 'border-slate-200'}`}>{activeSection}</h2>
            {questions.map((q, idx) => {
              if (q.type === 'header') {
                questionCounter = 0;
                const headerText = q.text || '';
                const isPassage = headerText.includes('\n') || headerText.length > 80;
                if (isPassage) {
                  return (
                    <div
                      key={idx}
                      className={`p-6 md:p-7 rounded-2xl border ${
                        isDark
                          ? 'bg-slate-900/70 border-slate-800/80'
                          : 'bg-slate-50/90 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-3">
                        <Layout className="text-blue-500 w-4 h-4 shrink-0" />
                        <span className="text-[11px] font-bold uppercase tracking-widest text-blue-500">
                          Reading Passage / Instructions
                        </span>
                      </div>
                      <div className={`text-sm md:text-base leading-relaxed whitespace-pre-line font-normal ${th.textMain}`}>
                        {renderPassageText(headerText)}
                      </div>
                    </div>
                  );
                }
                return (
                  <div key={idx} className="pt-8 pb-2 pl-4">
                    <div className="flex items-center gap-3">
                       <Layout className="text-blue-500 w-5 h-5" />
                       <h3 className={`text-xl font-black tracking-tight uppercase italic ${th.textMain}`}>{headerText}</h3>
                    </div>
                  </div>
                );
              }
              questionCounter++;
              const qId = getQuestionId(q, idx);
              const isAns = answers[qId] !== undefined || answers[idx] !== undefined;
              const isRev = revealed[qId] ?? revealed[idx] ?? false;
              const userVal = answers[qId] !== undefined ? answers[qId] : answers[idx];
              return (
                <div key={qId} id={`q-card-${idx}`} className={`p-6 md:p-8 rounded-[2rem] border transition-all duration-300 ${th.card} ${isAns ? (checkCorrect(q, userVal) ? (isDark ? 'border-green-500/30' : 'border-green-400 bg-green-50/30') : (isDark ? 'border-red-500/30' : 'border-red-400 bg-red-50/30')) : ''}`}>
                  <div className="mb-5 flex justify-between items-center">
                    <span className={`inline-block border px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${th.pill}`}>
                      {t[lang].questionLabel} {questionCounter}
                    </span>
                    {isAns && (
                      <span className={`text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 ${checkCorrect(q, userVal) ? 'text-green-500' : 'text-red-500'}`}>
                        {checkCorrect(q, userVal) ? <CheckCircle2 className="w-3 h-3"/> : <X className="w-3 h-3"/>}
                        {checkCorrect(q, userVal) ? t[lang].correct : t[lang].incorrect}
                      </span>
                    )}
                  </div>
                  <p className={`text-lg md:text-xl font-medium mb-6 whitespace-pre-line leading-relaxed ${th.textMain}`}>{renderFormattedQuestion(q.question)}</p>
                  {(q.type === 'mcq' || q.type === 'tf') && (
                    <div className="space-y-3">
                      {q.options.map((opt, oIdx) => {
                        const isCorrectOpt = q.correctAnswerIndex === oIdx;
                        const isSelected = (typeof userVal === 'string' && userVal === opt) || (typeof userVal === 'number' && userVal === oIdx);
                        let style = th.mcqOpt; 
                        if (isAns || isRev) {
                          if (isCorrectOpt) style = (q.type === 'tf' && !isSelected && isAns) ? (isDark ? "text-zinc-300 opacity-60 border-slate-700/60" : "text-slate-600 opacity-60") : (isDark ? "bg-green-900/30 border-green-500 text-green-400 font-bold" : "bg-green-100 border-green-500 text-green-700 font-bold");
                          else if (isAns && isSelected) style = isDark ? "bg-red-900/30 border-red-500 text-red-400 font-bold" : "bg-red-100 border-red-500 text-red-700 font-bold";
                          else style = isDark ? "bg-[#1f2937]/20 border-slate-700/50 text-white opacity-80" : "bg-slate-50 border-slate-200 text-slate-500 opacity-70";
                        }
                        return (
                          <button key={`${opt}-${oIdx}`} disabled={isAns} onClick={() => { setAnswers({...answers, [qId]: opt}); if(!isAns) setTimeout(() => scrollToNext(idx), 600); }} className={`w-full text-left p-4 rounded-2xl border transition-colors flex justify-between items-center group ${style}`}>
                            <span className="flex items-start text-sm md:text-base font-normal">
                              {q.type !== 'tf' && <span className="mr-2 opacity-60">{String.fromCharCode(65 + oIdx)})</span>}
                              {opt}
                            </span>
                            {(isAns || isRev) && isCorrectOpt && (q.type === 'mcq' || isSelected || isRev) && <CircleCheck className="w-5 h-5 text-green-500 ml-2 shrink-0" />}
                            {isAns && isSelected && !isCorrectOpt && <CircleX className="w-5 h-5 text-red-500 ml-2 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                  {q.type === 'matching' && (
                    <div className="space-y-4">
                      <div className={`grid grid-cols-1 sm:grid-cols-2 gap-px border rounded-2xl overflow-hidden ${th.matchCont}`}>
                        <div className="flex flex-col">
                          {q.colA.map((item, aIdx) => {
                            const currentMatchTemp = matchTemp[qId] || matchTemp[idx] || {};
                            const match = isAns ? (userVal ? userVal[aIdx] : undefined) : currentMatchTemp[aIdx];
                            const isSelectedA = matchSelectedA[qId] === aIdx || matchSelectedA[idx] === aIdx;
                            return (
                              <button key={aIdx} onClick={() => !isAns && setMatchSelectedA({...matchSelectedA, [qId]: isSelectedA ? null : aIdx})} className={`p-4 text-left border-b min-h-[70px] flex items-center justify-between transition-colors ${isSelectedA ? th.matchActive : th.matchItem}`}>
                                <span className="text-sm font-normal">{aIdx + 1}. {item.text}</span>
                                {match !== undefined && (
                                  <div className="flex items-center gap-2 ml-4">
                                    <span className="text-blue-500 font-bold text-sm">{String.fromCharCode(65 + Number(match))})</span>
                                    {!isAns && (
                                      <div onClick={(e) => { e.stopPropagation(); const updated = { ...currentMatchTemp }; delete updated[aIdx]; setMatchTemp({...matchTemp, [qId]: updated}); if (isSelectedA) setMatchSelectedA({...matchSelectedA, [qId]: null}); }} className="p-1 hover:bg-red-500/20 text-slate-400 hover:text-red-500 rounded-full transition-colors"><X className="w-3 h-3" /></div>
                                    )}
                                  </div>
                                )}
                              </button>
                            );
                          })}
                        </div>
                        <div className={`flex flex-col border-t sm:border-t-0 sm:border-l ${isDark ? 'border-slate-800/50' : 'border-slate-200'}`}>
                          {q.colB.map((item, bIdx) => {
                            const currentMatchTemp = matchTemp[qId] || matchTemp[idx] || {};
                            const isUsed = Object.values(currentMatchTemp).includes(bIdx);
                            const currentA = matchSelectedA[qId] !== undefined ? matchSelectedA[qId] : matchSelectedA[idx];
                            return (
                              <button key={bIdx} onClick={() => { if (isAns || currentA === null || currentA === undefined) return; const updated = { ...currentMatchTemp }; Object.keys(updated).forEach(k => { if(updated[k] === bIdx) delete updated[k]; }); updated[currentA] = bIdx; setMatchTemp({...matchTemp, [qId]: updated}); setMatchSelectedA({...matchSelectedA, [qId]: null}); }} className={`p-4 text-left border-b min-h-[70px] flex items-start transition-all ${isUsed && !isAns ? 'opacity-30 grayscale' : th.matchItem}`}>
                                <span className="text-sm font-bold text-blue-500 mr-2 shrink-0">{String.fromCharCode(65 + bIdx)})</span>
                                <span className="text-sm font-normal">{item.text}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      {!isAns && (
                        <div className="flex flex-col sm:flex-row gap-3 w-full mt-4">
                          <button onClick={() => { const currentMatchTemp = matchTemp[qId] || matchTemp[idx] || {}; setAnswers({...answers, [qId]: currentMatchTemp}); setTimeout(() => scrollToNext(idx), 600); }} className="flex-[2] py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold uppercase tracking-widest text-xs flex items-center justify-center gap-2 transition-all"><ClipboardCheck className="w-4 h-4" /> {t[lang].submitMatch}</button>
                          <button onClick={() => { setMatchTemp({...matchTemp, [qId]: {}}); setMatchSelectedA({...matchSelectedA, [qId]: null}); }} className={`flex-1 py-4 border rounded-xl font-bold uppercase tracking-widest text-xs flex items-center justify-center gap-2 transition-all ${isDark ? 'border-slate-700 hover:bg-slate-800/60 text-slate-300' : 'border-slate-300 hover:bg-slate-100 text-slate-600'}`}><RotateCcw className="w-4 h-4" /> {t[lang].clearAll}</button>
                        </div>
                      )}
                    </div>
                  )}
                  {q.type === 'fib' && (
                    <div className="space-y-4">
                      <form onSubmit={(e) => { e.preventDefault(); const currentFib = fibInput[qId] !== undefined ? fibInput[qId] : (fibInput[idx] || ""); const val = currentFib.trim(); if(val){ setAnswers({...answers, [qId]: val}); setTimeout(()=>scrollToNext(idx), 600); } else setRevealed({...revealed, [qId]: !isRev}); }}>
                        <input id={`fib-inp-${idx}`} type="text" disabled={isAns} value={fibInput[qId] !== undefined ? fibInput[qId] : (fibInput[idx] || "")} onChange={(e)=>setFibInput({...fibInput, [qId]: e.target.value})} placeholder={t[lang].typeAnswer} className={`w-full p-5 rounded-2xl border-2 outline-none transition-all text-lg font-medium placeholder:text-slate-400 ${isAns ? (checkCorrect(q, userVal) ? 'border-green-500 text-green-500 bg-green-500/5' : 'border-red-500 text-red-500 bg-red-500/5') : (isRev ? 'border-blue-500 bg-blue-500/5 text-blue-500' : th.inputBg)}`} />
                      </form>
                    </div>
                  )}
                  {/* Only show Official Answer if revealed, or if answered AND incorrect */}
                  {((isRev) || (isAns && !checkCorrect(q, userVal))) && (q.type === 'fib' || q.type === 'matching') && (
                    <div className={`p-4 mt-6 rounded-2xl border flex items-start gap-3 animate-in slide-in-from-top-2 ${isDark ? 'bg-[#0B1120] border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                      <div className="w-full">
                        <div className="flex justify-between items-center mb-3">
                           <p className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">{t[lang].officialAnswer}</p>
                           {q.type === 'matching' && isAns && (
                              <button onClick={() => {
                                 const newAns = {...answers}; delete newAns[qId]; delete newAns[idx]; setAnswers(newAns);
                                 const newTemp = {...matchTemp}; delete newTemp[qId]; delete newTemp[idx]; setMatchTemp(newTemp);
                                 setRevealed({...revealed, [qId]: false, [idx]: false});
                                 setMatchSelectedA({...matchSelectedA, [qId]: null, [idx]: null});
                              }} className="text-[10px] text-blue-500 hover:text-blue-400 font-bold uppercase flex items-center gap-1 transition-colors"><RotateCcw className="w-3 h-3" /> {t[lang].retry}</button>
                           )}
                        </div>
                        {q.type === 'matching' ? (
                          <div className="space-y-1">
                            {q.colA.map((item, aIdx) => {
                              const correctBIdx = q.correctMatches[aIdx] ?? q.correctMatches[String(aIdx)];
                              const correctB = q.colB[correctBIdx];
                              const isUserCorrect = isAns && userVal && userVal[aIdx] === correctBIdx;
                              return (
                                <div key={aIdx} className={`flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-sm p-3 rounded-xl border ${isAns ? (isUserCorrect ? (isDark ? 'bg-green-900/10 border-green-500/20' : 'bg-green-50 border-green-200') : (isDark ? 'bg-red-900/10 border-red-500/20' : 'bg-red-50 border-red-200')) : (isDark ? 'bg-transparent border-slate-800/50' : 'bg-white border-slate-200')}`}>
                                  <div className="flex items-center gap-2 flex-1">
                                     {isAns && (isUserCorrect ? <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" /> : <X className="w-4 h-4 text-red-500 shrink-0" />)}
                                     <span className={`font-normal ${isDark ? 'text-slate-300' : 'text-slate-700'}`}><span className="text-slate-400 mr-2">{aIdx + 1}.</span>{item.text}</span>
                                  </div>
                                  <ArrowRightLeft className="w-4 h-4 text-slate-400 shrink-0 hidden sm:block" />
                                  <div className="flex items-start gap-2 flex-1 pl-6 sm:pl-0">
                                     <span className="text-blue-500 font-bold shrink-0">{String.fromCharCode(65 + Number(correctBIdx))})</span>
                                     <span className={`font-normal ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{correctB?.text}</span>
                                  </div>
                                </div>
                              )
                            })}
                          </div>
                        ) : (
                          <span className={`font-mono text-base break-all ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{q.answerText}</span>
                        )}
                      </div>
                    </div>
                  )}
                  {!isAns && (
                    <div className="mt-4 flex justify-end">
                      <button onClick={() => setRevealed({...revealed, [qId]: !isRev})} className="text-[10px] font-bold text-slate-400 hover:text-slate-500 flex items-center gap-1 uppercase tracking-widest transition-colors">
                        <Eye className="w-3 h-3"/> {isRev ? t[lang].hideAnswer : t[lang].showAnswer}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
            <div className="flex justify-center pt-10">
              <button onClick={() => setView('results')} className="px-12 py-5 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-bold uppercase tracking-widest shadow-xl transition-all flex items-center gap-3">
                {t[lang].finishExam} <Trophy className="w-5 h-5 text-yellow-400" />
              </button>
            </div>
          </div>
        )}

        {view === 'results' && (
          <div className={`p-10 md:p-16 rounded-[2rem] text-center border shadow-2xl animate-in zoom-in ${th.card}`}>
            <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-6 drop-shadow-[0_0_20px_rgba(234,179,8,0.3)]" />
            <h2 className={`text-3xl font-black mb-8 tracking-tight italic uppercase leading-none ${th.textMain}`}>{t[lang].moduleComplete}</h2>
            <div className="grid grid-cols-2 gap-4 mb-10">
              <div className={`p-6 rounded-2xl border ${isDark ? 'bg-[#0B1120] border-slate-800/60 shadow-inner' : 'bg-slate-50 border-slate-200'}`}>
                <p className="text-[10px] font-bold text-slate-500 mb-2 uppercase tracking-widest">{t[lang].finalScore}</p>
                <p className={`text-4xl font-black ${th.textMain}`}>{calculateScore()} <span className="text-lg text-slate-500 font-medium">/ {totalQuestions}</span></p>
              </div>
              <div className={`p-6 rounded-2xl border ${isDark ? 'bg-[#0B1120] border-slate-800/60 shadow-inner' : 'bg-slate-50 border-slate-200'}`}>
                <p className="text-[10px] font-bold text-slate-500 mb-2 uppercase tracking-widest">{t[lang].accuracy}</p>
                <p className="text-4xl font-black text-blue-500">{totalQuestions > 0 ? Math.round((calculateScore()/totalQuestions)*100) : 0}%</p>
              </div>
            </div>
            <button onClick={() => {
              setView('menu');
              setAnswers({});
              setFibInput({});
              setRevealed({});
              setMatchTemp({});
              setMatchSelectedA({});
              setIsScrambled(false);
              window.scrollTo(0,0);
            }} className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold uppercase tracking-widest shadow-xl transition-all">
              {t[lang].modulesHome}
            </button>

            {/* Smartlink Placement 1: Quiz Results */}
            <div className="mt-8 pt-6 border-t border-slate-200/40 dark:border-slate-800/60 flex flex-col items-center">
              <a 
                href={SMARTLINK_URL} 
                target="_blank" 
                rel="noopener noreferrer"
                className={`w-full py-3.5 px-6 rounded-xl border flex items-center justify-between group transition-all ${
                  isDark 
                    ? 'bg-[#0B1120] border-slate-800 hover:border-amber-500/50 hover:bg-amber-500/5' 
                    : 'bg-amber-50/50 border-amber-200/70 hover:bg-amber-50 hover:border-amber-300'
                }`}
              >
                <div className="text-left">
                  <p className={`text-xs font-bold leading-tight ${th.textMain}`}>
                    {t[lang].supportDev}
                  </p>
                  <p className="text-[10px] text-slate-500 tracking-wide uppercase font-semibold">
                    {t[lang].specialOffers}
                  </p>
                </div>
                <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-amber-500 transition-colors" />
              </a>
            </div>
          </div>
        )}

        {/* UNIFIED COMBOBOX FOLDER MODAL */}
        {showFolderModal && (
          <div className={`fixed inset-0 z-[2000] backdrop-blur-sm flex items-center justify-center p-6 bg-black/80`}>
            <div className={`border p-8 rounded-3xl max-w-md w-full shadow-2xl animate-in zoom-in duration-200 ${th.card}`}>
              <h3 className={`text-xl font-black italic uppercase mb-6 tracking-tight ${th.textMain}`}>{t[lang].selectFolderTitle}</h3>
              
              <div className="relative mb-8" ref={dropdownRef}>
                <div className="relative">
                  <input
                    type="text"
                    value={tempFolderInput}
                    onChange={(e) => {
                      setTempFolderInput(e.target.value);
                      setIsDropdownOpen(true);
                    }}
                    onFocus={() => setIsDropdownOpen(true)}
                    placeholder={t[lang].folderPlaceholder}
                    className={`w-full p-4 rounded-xl border font-medium outline-none transition-all pr-12 ${th.inputBg}`}
                  />
                  <button
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className={`absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg transition-colors ${isDark ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-200 text-slate-500'}`}
                  >
                    <ChevronDown className="w-5 h-5" />
                  </button>
                </div>

                {isDropdownOpen && (
                  <div className={`absolute top-full left-0 right-0 mt-2 rounded-xl border shadow-2xl overflow-hidden z-50 animate-in slide-in-from-top-2 ${isDark ? 'bg-[#111827] border-slate-700' : 'bg-white border-slate-200'}`}>
                    <div className="max-h-48 overflow-y-auto">
                      {existingFolders.length > 0 ? (
                        existingFolders.filter(f => f.toLowerCase().includes(tempFolderInput.toLowerCase())).map(f => (
                          <div
                            key={f}
                            onClick={() => {
                              setTempFolderInput(f);
                              setIsDropdownOpen(false);
                            }}
                            className={`px-4 py-3 cursor-pointer flex items-center gap-3 transition-colors ${isDark ? 'hover:bg-blue-600/20 text-slate-200' : 'hover:bg-blue-50 text-slate-700'}`}
                          >
                            <Folder className="w-4 h-4 text-blue-500" />
                            <span className="font-medium text-sm">{f}</span>
                          </div>
                        ))
                      ) : null}

                      {/* CREATE NEW OPTION */}
                      {tempFolderInput.trim() && !existingFolders.some(f => f.toLowerCase() === tempFolderInput.trim().toLowerCase()) && (
                        <div
                          onClick={() => setIsDropdownOpen(false)}
                          className={`px-4 py-3 cursor-pointer flex items-center gap-3 border-t transition-colors ${isDark ? 'border-slate-800 hover:bg-green-600/20 text-green-400' : 'border-slate-100 hover:bg-green-50 text-green-600'}`}
                        >
                          <Plus className="w-4 h-4" />
                          <span className="font-bold text-sm">Create "{tempFolderInput.trim()}"</span>
                        </div>
                      )}
                      
                      {/* EMPTY STATE */}
                      {existingFolders.length === 0 && !tempFolderInput.trim() && (
                        <div className={`px-4 py-3 text-sm text-center italic opacity-50 ${th.textMuted}`}>
                          Type to create your first folder
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-3">
                <button onClick={() => setShowFolderModal(false)} className={`flex-1 py-3 border rounded-xl font-bold uppercase text-xs transition-colors ${isDark ? 'border-slate-700 hover:bg-slate-800/60 text-slate-300' : 'border-slate-300 hover:bg-slate-100 text-slate-700'}`}>{t[lang].cancelBtn}</button>
                <button 
                  disabled={!tempFolderInput.trim()}
                  onClick={() => {
                   const f = tempFolderInput.trim();
                   if(!f) return;
                   setSelectedFolderForImport(f);
                   setShowFolderModal(false);
                   setRawInput(''); 
                   setModuleName('');
                   setView('import');
                }} className={`flex-1 py-3 rounded-xl font-bold uppercase text-xs text-white transition-colors ${tempFolderInput.trim() ? 'bg-blue-600 hover:bg-blue-500' : 'bg-slate-500 cursor-not-allowed opacity-50'}`}>
                   {t[lang].continueBtn}
                </button>
              </div>
            </div>
          </div>
        )}

        {view === 'import' && (
          <div className={`p-8 rounded-[2rem] border shadow-2xl animate-in slide-in-from-bottom duration-500 ${th.card}`}>
            
            {/* LOCKED FOLDER INDICATOR */}
            <div className={`mb-6 p-4 rounded-2xl border flex items-center justify-between ${isDark ? 'bg-[#0B1120] border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
               <div className="flex items-center gap-3">
                 <div className={`p-2 rounded-lg ${isDark ? 'bg-blue-500/10' : 'bg-blue-100'}`}><Folder className="w-5 h-5 text-blue-500"/></div>
                 <div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{t[lang].folderLabel}</p>
                    <p className={`text-sm font-black tracking-wide ${th.textMain}`}>{selectedFolderForImport}</p>
                 </div>
               </div>
               <button onClick={() => { 
                  setTempFolderInput(selectedFolderForImport);
                  setIsDropdownOpen(false);
                  setShowFolderModal(true); 
               }} className="px-3 py-1.5 rounded-lg border border-slate-300 text-[10px] font-bold text-slate-500 hover:text-blue-500 hover:border-blue-500 uppercase tracking-widest transition-all">
                  {t[lang].changeFolder}
               </button>
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
              <div className="flex items-center gap-3">
                <div className={`p-3 rounded-xl ${isDark ? 'bg-blue-500/10' : 'bg-blue-100'}`}><Wand2 className="text-blue-600 w-5 h-5" /></div>
                <div>
                  <h2 className={`text-xl font-black uppercase italic leading-none mb-1 ${th.textMain}`}>{t[lang].textImport}</h2>
                  <p className="text-slate-500 text-[10px] font-bold tracking-tight italic flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-green-500" />
                    {t[lang].poweredBy}
                  </p>
                </div>
              </div>
            </div>
            
            <div className={`mb-4 border p-4 rounded-xl flex gap-3 items-start ${isDark ? 'bg-blue-900/20 border-blue-500/20' : 'bg-blue-50 border-blue-200'}`}>
               <FileSearch className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
               <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                  <strong className="text-blue-500">{t[lang].aiParserActive}</strong> {t[lang].aiParserDesc}
               </p>
            </div>
            
            <input type="text" value={moduleName} onChange={(e)=>setModuleName(e.target.value)} placeholder={t[lang].moduleNamePlaceholder} className={`w-full p-4 rounded-xl border mb-6 font-medium outline-none transition-all ${th.inputBg}`} />

            {/* SEPARATED IMPORT MODE TABS */}
            <div className={`p-1.5 rounded-2xl border mb-6 flex gap-2 ${isDark ? 'bg-[#0B1120] border-slate-800' : 'bg-slate-100 border-slate-200'}`}>
              <button
                type="button"
                onClick={() => setImportMode('file')}
                className={`flex-1 py-3 px-4 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                  importMode === 'file'
                    ? 'bg-blue-600 text-white shadow-md'
                    : isDark
                      ? 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/80'
                }`}
              >
                <UploadCloud className="w-4 h-4" />
                {t[lang].tabUploadDoc}
              </button>

              <button
                type="button"
                onClick={() => setImportMode('text')}
                className={`flex-1 py-3 px-4 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                  importMode === 'text'
                    ? 'bg-blue-600 text-white shadow-md'
                    : isDark
                      ? 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/80'
                }`}
              >
                <FileText className="w-4 h-4" />
                {t[lang].tabManualPaste}
              </button>
            </div>

            {/* OPTION 1: FILE UPLOAD MODE */}
            {importMode === 'file' && (
              <div className="animate-in fade-in duration-300">
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      handleFileUpload(e.target.files[0]);
                    }
                  }} 
                  accept=".doc,.docx,.pdf,.txt" 
                  className="hidden" 
                />

                {!uploadedFileName ? (
                  // Initial Normal Upload State (Dropzone)
                  <div
                    onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                    onDragLeave={() => setIsDragOver(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragOver(false);
                      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                        handleFileUpload(e.dataTransfer.files[0]);
                      }
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    className={`py-12 px-6 rounded-2xl border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center text-center group ${
                      isDragOver
                        ? 'border-blue-500 bg-blue-500/10 scale-[1.01]'
                        : isDark 
                          ? 'border-slate-700/80 hover:border-blue-500/50 hover:bg-slate-800/40 bg-[#0B1120]' 
                          : 'border-slate-300 hover:border-blue-400 hover:bg-blue-50/50 bg-slate-50/50'
                    }`}
                  >
                    <div className={`p-4 rounded-2xl mb-3.5 transition-transform group-hover:scale-110 ${
                      isDark ? 'bg-blue-500/10 text-blue-400' : 'bg-blue-100 text-blue-600'
                    }`}>
                      {isFileReading ? (
                        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                      ) : (
                        <UploadCloud className="w-8 h-8" />
                      )}
                    </div>

                    <h4 className={`text-base font-bold mb-1.5 ${th.textMain}`}>
                      {isFileReading ? t[lang].readingFile : (lang === 'en' ? 'Click to upload or drag and drop' : 'ဖိုင်တင်ရန် နှိပ်ပါ သို့မဟုတ် ဆွဲထည့်ပါ')}
                    </h4>

                    <p className="text-xs text-slate-500 font-medium">
                      DOCX, PDF, or TXT (MAX. 10MB)
                    </p>
                  </div>
                ) : (
                  // Normal File Uploaded Card (Clean, standard file chip with replace / remove)
                  <div className={`p-5 rounded-2xl border transition-all ${isDark ? 'bg-[#0B1120] border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-12 h-12 rounded-xl bg-blue-600/10 text-blue-500 flex items-center justify-center shrink-0">
                          <FileText className="w-6 h-6" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h4 className={`text-sm font-bold truncate ${th.textMain}`}>
                              {uploadedFileName}
                            </h4>
                            <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-bold shrink-0 flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" />
                              Ready
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 font-medium mt-0.5 flex items-center gap-2">
                            <span>
                              {uploadedFileSize > 0 ? (
                                uploadedFileSize >= 1024 * 1024
                                  ? `${(uploadedFileSize / (1024 * 1024)).toFixed(2)} MB`
                                  : `${Math.round(uploadedFileSize / 1024)} KB`
                              ) : ''}
                            </span>
                            {uploadedFileSize > 0 && <span>•</span>}
                            <span>
                              {fileExtractedText ? `${fileExtractedText.length.toLocaleString()} characters extracted` : (uploadedPdfBase64 ? 'Document ready for AI scan' : 'Extracted')}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className={`px-3 py-2 rounded-xl border text-xs font-bold transition-all ${
                            isDark 
                              ? 'border-slate-700 hover:bg-slate-800 text-slate-300' 
                              : 'border-slate-300 hover:bg-white text-slate-700 shadow-sm'
                          }`}
                        >
                          Change File
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setUploadedFileName('');
                            setUploadedFileSize(0);
                            setUploadedFileObj(null);
                            setUploadedPdfBase64(null);
                            setFileExtractedText('');
                            setIsScannedFileNotice(false);
                            if (fileInputRef.current) fileInputRef.current.value = '';
                          }}
                          className={`p-2 rounded-xl border text-slate-400 hover:text-red-500 transition-all ${
                            isDark ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-300 hover:bg-white shadow-sm'
                          }`}
                          title="Remove file"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {isScannedFileNotice && (
                      <div className="mt-4 px-3.5 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500 text-xs font-medium flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span>{t[lang].scannedPdfWarn}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* OPTION 2: MANUAL COPY & PASTE MODE */}
            {importMode === 'text' && (
              <div className="animate-in fade-in duration-300">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5" />
                    {t[lang].pasteAreaHint}
                  </label>
                  {manualRawInput && (
                    <button
                      type="button"
                      onClick={() => { setManualRawInput(''); }}
                      className="text-[10px] font-bold text-slate-400 hover:text-red-500 uppercase tracking-widest transition-colors"
                    >
                      Clear Text
                    </button>
                  )}
                </div>
                
                <textarea 
                  value={manualRawInput} 
                  onChange={(e)=>setManualRawInput(e.target.value)} 
                  onPaste={(e) => {
                    const htmlData = e.clipboardData.getData('text/html');
                    if (htmlData && (htmlData.includes('text-decoration:underline') || htmlData.includes('text-decoration: underline') || htmlData.includes('<u') || htmlData.includes('style="text-decoration:underline'))) {
                      try {
                        const parser = new DOMParser();
                        const doc = parser.parseFromString(htmlData, 'text/html');

                        // Find all underline nodes (Word spans with text-decoration or <u> elements)
                        const underlineNodes = doc.querySelectorAll('u, [style*="text-decoration: underline"], [style*="text-decoration:underline"]');
                        underlineNodes.forEach(node => {
                          const text = node.textContent;
                          if (text && text.trim().length > 0) {
                            const uTag = doc.createElement('u');
                            uTag.textContent = text;
                            node.parentNode?.replaceChild(uTag, node);
                          }
                        });

                        // Convert HTML to clean plain text keeping <u> tags
                        let processedText = doc.body.innerHTML
                          .replace(/<br\s*\/?>/gi, '\n')
                          .replace(/<\/p>/gi, '\n')
                          .replace(/<\/div>/gi, '\n')
                          .replace(/<(?!\/?u\b)[^>]+>/gi, '') // strip all tags EXCEPT <u> and </u>
                          .replace(/&nbsp;/g, ' ')
                          .replace(/&amp;/g, '&')
                          .replace(/&lt;/g, '<')
                          .replace(/&gt;/g, '>');

                        if (processedText.includes('<u>')) {
                          e.preventDefault();
                          const target = e.target;
                          const start = target.selectionStart || 0;
                          const end = target.selectionEnd || 0;
                          const currentVal = manualRawInput || '';
                          const nextVal = currentVal.substring(0, start) + processedText + currentVal.substring(end);
                          setManualRawInput(nextVal);
                        }
                      } catch (err) {
                        console.warn('Rich paste handler error:', err);
                      }
                    }
                  }}
                  placeholder={t[lang].pasteRawTextPlaceholder} 
                  className={`w-full h-80 p-5 rounded-xl border font-mono text-sm mb-2 outline-none transition-all leading-relaxed ${th.inputBg}`} 
                />

                <div className="flex justify-between items-center text-[10px] text-slate-500 font-medium mb-4">
                  <span>{manualRawInput ? `${manualRawInput.length.toLocaleString()} characters` : 'Empty'}</span>
                  <span>Word underline styling is preserved automatically</span>
                </div>
              </div>
            )}
            
            {(isProcessing || isSuccess) && (
              <div className="w-full mb-6 animate-in fade-in duration-500">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[10px] font-bold text-blue-500 uppercase tracking-widest animate-pulse">
                    {isSuccess ? t[lang].processingComplete : statusMsg}
                  </span>
                  <span className="text-[10px] font-bold text-slate-500 uppercase">
                    {Math.round(progress)}%
                  </span>
                </div>
                <div className={`h-1.5 w-full rounded-full overflow-hidden border ${isDark ? 'bg-[#0B1120] border-slate-800' : 'bg-slate-200 border-slate-300'}`}>
                  <div 
                    className={`h-full transition-all duration-500 ease-out ${isSuccess ? 'bg-green-500' : 'bg-blue-500'}`}
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}
            
            <div className="flex flex-col md:flex-row gap-3 mt-4">
              <button 
                onClick={handleAI_Import} 
                disabled={isProcessing || isSuccess || (importMode === 'file' ? (!fileExtractedText && !uploadedPdfBase64) : !manualRawInput)}
                className={`flex-[2] py-4 text-white rounded-xl font-bold uppercase text-sm tracking-wide shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 ${isSuccess ? 'bg-green-600 hover:bg-green-500' : 'bg-blue-600 hover:bg-blue-500'}`}
              >
                {isProcessing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    {t[lang].generateBtn}
                  </>
                ) : isSuccess ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-white" />
                    {t[lang].processingComplete}
                  </>
                ) : (
                  <>{t[lang].generateBtn}</>
                )}
              </button>
              <button 
                onClick={() => {
                  if (abortControllerRef.current) {
                      abortControllerRef.current.abort(); 
                  }
                  setIsProcessing(false);
                  setStatusMsg('');
                  setProgress(0);
                  setView('menu');
                }} 
                className={`flex-1 py-4 border rounded-xl font-bold uppercase text-sm tracking-wide transition-all ${isDark ? 'border-slate-700 hover:bg-slate-800/60 text-slate-300' : 'border-slate-300 hover:bg-slate-100 text-slate-600'}`}
              >
                {t[lang].cancelBtn}
              </button>
            </div>

            {/* Adsterra Banner Placement: Text Import Bottom */}
            <AdBanner width={300} height={250} />
          </div>
        )}

        {/* PHASE 2: PREVIEW & EDIT VIEW */}
        {view === 'preview' && (
          <div className="space-y-6 pb-48 animate-in fade-in duration-300">
            {/* Top Header Card: Title, Count, Module Name & Folder Selection */}
            <div className={`p-4 md:p-5 rounded-2xl md:rounded-3xl border shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4 backdrop-blur-xl ${isDark ? 'bg-[#0B1120]/95 border-slate-800' : 'bg-white/95 border-slate-200'}`}>
              <div className="min-w-0">
                <h2 className={`text-base md:text-lg font-black uppercase italic tracking-tight leading-tight ${th.textMain}`}>
                  {t[lang].previewTitle}
                </h2>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-0.5">
                  {previewQuestions.filter(q => q.type !== 'header').length} {t[lang].questions.toLowerCase()}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <input
                  type="text"
                  value={previewModuleName}
                  onChange={(e) => setPreviewModuleName(e.target.value)}
                  placeholder={t[lang].moduleNamePlaceholder}
                  className={`h-9 px-3.5 rounded-xl border text-xs font-bold outline-none transition-all flex-1 sm:w-48 ${th.inputBg}`}
                />

                <select
                  value={previewFolderName}
                  onChange={(e) => setPreviewFolderName(e.target.value)}
                  className={`h-9 px-3 rounded-xl border text-xs font-bold outline-none cursor-pointer transition-all ${th.inputBg}`}
                >
                  {existingFolders.map(f => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                  {previewFolderName && !existingFolders.includes(previewFolderName) && (
                    <option value={previewFolderName}>{previewFolderName}</option>
                  )}
                </select>
              </div>
            </div>

            {/* Questions List */}
            <div className="space-y-6">
              {previewQuestions.map((q, qIdx) => {
                const questionNumber = q.type === 'header'
                  ? null
                  : previewQuestions.slice(0, qIdx + 1).filter(item => item.type !== 'header').length;
                const hasEmptyAnswer = 
                  (q.type === 'mcq' && (!q.options || q.options.length === 0 || q.correctAnswerIndex >= q.options.length)) ||
                  (q.type === 'fib' && (!q.answerText || q.answerText.trim() === '')) ||
                  (q.type === 'matching' && (!q.colA || q.colA.length === 0 || !q.colB || q.colB.length === 0));

                return (
                  <div 
                    key={qIdx} 
                    className={`p-6 rounded-3xl border shadow-md transition-all ${th.card} ${hasEmptyAnswer ? (isDark ? 'border-amber-500/40 bg-amber-500/5' : 'border-amber-400 bg-amber-50/40') : ''}`}
                  >
                    {/* Header Row */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${th.pill}`}>
                          {q.type === 'header' ? 'Section / Passage' : `${t[lang].questionLabel} ${questionNumber}`}
                        </span>

                        <select
                          value={q.type}
                          onChange={(e) => {
                            const newType = e.target.value;
                            const updated = [...previewQuestions];
                            let newOptions = updated[qIdx].options || [];
                            let newCorrectIdx = updated[qIdx].correctAnswerIndex ?? 0;
                            let newText = updated[qIdx].text || '';
                            let newQuestion = updated[qIdx].question || '';

                            if (newType === 'tf') {
                              newOptions = ['True', 'False'];
                              newCorrectIdx = 0;
                            } else if (newType === 'mcq') {
                              if (!newOptions || newOptions.length < 2 || (newOptions.length === 2 && newOptions[0] === 'True' && newOptions[1] === 'False')) {
                                newOptions = ['', '', '', ''];
                              }
                              newCorrectIdx = 0;
                            } else if (newType === 'header' && !newText && newQuestion) {
                              newText = newQuestion;
                            }

                            if (newType !== 'header' && !newQuestion && newText) {
                              newQuestion = newText;
                            }

                            updated[qIdx] = {
                              ...updated[qIdx],
                              type: newType,
                              text: newText,
                              question: newQuestion,
                              options: newOptions,
                              correctAnswerIndex: newCorrectIdx
                            };
                            setPreviewQuestions(updated);
                          }}
                          className={`px-3 py-1 rounded-lg border text-xs font-bold uppercase tracking-wider outline-none cursor-pointer ${th.inputBg}`}
                        >
                          <option value="mcq">MCQ</option>
                          <option value="fib">Fill-in-the-Blank</option>
                          <option value="matching">Matching</option>
                          <option value="tf">True / False</option>
                          <option value="header">Section / Passage</option>
                        </select>

                        {hasEmptyAnswer && (
                          <span className="text-[10px] font-bold text-amber-500 uppercase tracking-widest flex items-center gap-1">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            {t[lang].missingAnswerWarn}
                          </span>
                        )}
                      </div>

                      <button
                        onClick={() => {
                          const updated = previewQuestions.filter((_, idx) => idx !== qIdx);
                          setPreviewQuestions(updated);
                        }}
                        className={`p-2 rounded-xl text-slate-400 hover:text-red-500 transition-colors ${isDark ? 'hover:bg-red-500/10' : 'hover:bg-red-50'}`}
                        title="Delete question"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Question / Header Text Input */}
                    <div className="mb-4">
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
                        {q.type === 'header' ? 'Section Title / Reading Passage' : t[lang].questionPrompt}
                      </label>
                      <textarea
                        rows={q.type === 'header' ? 3 : 2}
                        value={q.type === 'header' ? (q.text || '') : (q.question || '')}
                        onChange={(e) => {
                          const updated = [...previewQuestions];
                          if (q.type === 'header') {
                            updated[qIdx] = { ...updated[qIdx], text: e.target.value };
                          } else {
                            updated[qIdx] = { ...updated[qIdx], question: e.target.value };
                          }
                          setPreviewQuestions(updated);
                        }}
                        className={`w-full p-3.5 rounded-xl border text-sm font-medium outline-none leading-relaxed ${th.inputBg}`}
                      />
                      {q.type !== 'header' && q.question && q.question.includes('<u>') && (
                        <div className="mt-2 text-xs text-slate-500 flex items-center gap-2">
                          <span className="font-semibold uppercase text-[10px] tracking-wider">Preview:</span>
                          <span className={th.textMain}>{renderFormattedQuestion(q.question)}</span>
                        </div>
                      )}
                    </div>

                    {/* True / False Options */}
                    {q.type === 'tf' && (
                      <div className="space-y-2 mt-4">
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">
                          {t[lang].optionsLabel}
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                          {['True', 'False'].map((tfVal, tfIdx) => {
                            const isCorrect = (q.options && q.options[q.correctAnswerIndex] === tfVal) || q.correctAnswerIndex === tfIdx;
                            return (
                              <button
                                key={tfVal}
                                type="button"
                                onClick={() => {
                                  const updated = [...previewQuestions];
                                  updated[qIdx] = {
                                    ...updated[qIdx],
                                    options: ['True', 'False'],
                                    correctAnswerIndex: tfIdx
                                  };
                                  setPreviewQuestions(updated);
                                }}
                                className={`p-4 rounded-2xl border text-sm font-bold flex items-center justify-between transition-all ${isCorrect ? (isDark ? 'border-green-500 bg-green-500/20 text-green-400 font-black' : 'border-green-500 bg-green-100 text-green-700 font-black') : (isDark ? 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700' : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300')}`}
                              >
                                <span>{tfVal}</span>
                                {isCorrect && <Check className="w-5 h-5 text-green-500 stroke-[3]" />}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* MCQ Options */}
                    {q.type === 'mcq' && (
                      <div className="space-y-2 mt-4">
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">
                          {t[lang].optionsLabel}
                        </label>
                        {(q.options || []).map((opt, oIdx) => {
                          const isCorrect = q.correctAnswerIndex === oIdx;
                          return (
                            <div key={oIdx} className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = [...previewQuestions];
                                  updated[qIdx] = { ...updated[qIdx], correctAnswerIndex: oIdx };
                                  setPreviewQuestions(updated);
                                }}
                                className={`w-8 h-8 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${isCorrect ? 'border-green-500 bg-green-500 text-white' : (isDark ? 'border-slate-700 hover:border-slate-500' : 'border-slate-300 hover:border-slate-400')}`}
                                title="Click to mark as correct answer"
                              >
                                {isCorrect ? <Check className="w-4 h-4 stroke-[3]" /> : <span className="text-[10px] font-bold opacity-60">{String.fromCharCode(65 + oIdx)}</span>}
                              </button>

                              <input
                                type="text"
                                value={opt}
                                onChange={(e) => {
                                  const updated = [...previewQuestions];
                                  const nextOptions = [...(updated[qIdx].options || [])];
                                  nextOptions[oIdx] = e.target.value;
                                  updated[qIdx] = { ...updated[qIdx], options: nextOptions };
                                  setPreviewQuestions(updated);
                                }}
                                className={`flex-1 p-3 rounded-xl border text-sm outline-none transition-colors ${isCorrect ? (isDark ? 'border-green-500/50 bg-green-500/5 text-green-400' : 'border-green-400 bg-green-50/50 text-green-800') : th.inputBg}`}
                              />

                              {q.type === 'mcq' && (q.options || []).length > 2 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const updated = [...previewQuestions];
                                    const nextOptions = (updated[qIdx].options || []).filter((_, i) => i !== oIdx);
                                    let nextCorrectIdx = updated[qIdx].correctAnswerIndex;
                                    if (nextCorrectIdx >= nextOptions.length) nextCorrectIdx = Math.max(0, nextOptions.length - 1);
                                    updated[qIdx] = { ...updated[qIdx], options: nextOptions, correctAnswerIndex: nextCorrectIdx };
                                    setPreviewQuestions(updated);
                                  }}
                                  className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                                  title="Remove option"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          );
                        })}

                        {q.type === 'mcq' && (
                          <button
                            type="button"
                            onClick={() => {
                              const updated = [...previewQuestions];
                              const nextOptions = [...(updated[qIdx].options || []), ''];
                              updated[qIdx] = { ...updated[qIdx], options: nextOptions };
                              setPreviewQuestions(updated);
                            }}
                            className={`mt-2 px-3 py-1.5 rounded-lg border text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${th.btnDefault}`}
                          >
                            <Plus className="w-3.5 h-3.5" />
                            {t[lang].addOption}
                          </button>
                        )}
                      </div>
                    )}

                    {/* FIB Answer */}
                    {q.type === 'fib' && (
                      <div className="space-y-1.5 mt-4">
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                          {t[lang].officialAnswer}
                        </label>
                        <input
                          type="text"
                          value={q.answerText || ''}
                          onChange={(e) => {
                            const updated = [...previewQuestions];
                            updated[qIdx] = { ...updated[qIdx], answerText: e.target.value };
                            setPreviewQuestions(updated);
                          }}
                          placeholder="e.g. goes / travels or walks"
                          className={`w-full p-3.5 rounded-xl border text-sm font-mono outline-none ${th.inputBg}`}
                        />
                        <p className="text-[10px] text-slate-500 italic">
                          {t[lang].answersHint}
                        </p>
                      </div>
                    )}

                    {/* Matching Pairs */}
                    {q.type === 'matching' && (
                      <div className="space-y-3 mt-4">
                        <p className={`text-[11px] font-medium italic ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                          {t[lang].matchingSideBySideHint}
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                            {t[lang].colALabel} (Item)
                          </label>
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest hidden sm:block">
                            {t[lang].colBLabel} (Correct Match)
                          </label>
                        </div>

                        {(q.colA || []).map((itemA, pIdx) => {
                          const correctBIdx = q.correctMatches ? (q.correctMatches[pIdx] ?? q.correctMatches[String(pIdx)] ?? pIdx) : pIdx;
                          const itemB = (q.colB && q.colB[correctBIdx]) ? q.colB[correctBIdx] : { text: '' };

                          return (
                            <div key={pIdx} className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-center">
                              <input
                                type="text"
                                value={itemA.text || ''}
                                onChange={(e) => {
                                  const updated = [...previewQuestions];
                                  const nextColA = [...(updated[qIdx].colA || [])];
                                  nextColA[pIdx] = { text: e.target.value };
                                  updated[qIdx] = { ...updated[qIdx], colA: nextColA };
                                  setPreviewQuestions(updated);
                                }}
                                placeholder={`Item ${pIdx + 1}`}
                                className={`p-3 rounded-xl border text-sm outline-none ${th.inputBg}`}
                              />

                              <div className="flex items-center gap-2">
                                <input
                                  type="text"
                                  value={itemB.text || ''}
                                  onChange={(e) => {
                                    const updated = [...previewQuestions];
                                    const nextColB = [...(updated[qIdx].colB || [])];
                                    nextColB[correctBIdx] = { text: e.target.value };
                                    updated[qIdx] = { ...updated[qIdx], colB: nextColB };
                                    setPreviewQuestions(updated);
                                  }}
                                  placeholder={`Matching answer for ${pIdx + 1}`}
                                  className={`flex-1 p-3 rounded-xl border text-sm outline-none ${th.inputBg}`}
                                />

                                {(q.colA || []).length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const updated = [...previewQuestions];
                                      const origColA = updated[qIdx].colA || [];
                                      const origColB = updated[qIdx].colB || [];
                                      const origMatches = updated[qIdx].correctMatches || {};
                                      const nextColA = origColA.filter((_, i) => i !== pIdx);
                                      const nextColB = origColB.filter((_, i) => i !== correctBIdx);
                                      const nextMatches = {};
                                      origColA.forEach((_, oldAIdx) => {
                                        if (oldAIdx === pIdx) return;
                                        const newAIdx = oldAIdx > pIdx ? oldAIdx - 1 : oldAIdx;
                                        const oldBIdx = origMatches[oldAIdx] ?? oldAIdx;
                                        const newBIdx = oldBIdx > correctBIdx ? oldBIdx - 1 : oldBIdx;
                                        nextMatches[newAIdx] = newBIdx;
                                      });
                                      updated[qIdx] = { ...updated[qIdx], colA: nextColA, colB: nextColB, correctMatches: nextMatches };
                                      setPreviewQuestions(updated);
                                    }}
                                    className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                                    title="Remove pair"
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}

                        <button
                          type="button"
                          onClick={() => {
                            const updated = [...previewQuestions];
                            const nextColA = [...(updated[qIdx].colA || []), { text: '' }];
                            const nextColB = [...(updated[qIdx].colB || []), { text: '' }];
                            const nextMatches = { ...(updated[qIdx].correctMatches || {}) };
                            const newIdx = nextColA.length - 1;
                            nextMatches[newIdx] = newIdx;
                            updated[qIdx] = { ...updated[qIdx], colA: nextColA, colB: nextColB, correctMatches: nextMatches };
                            setPreviewQuestions(updated);
                          }}
                          className={`mt-2 px-3 py-1.5 rounded-lg border text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${th.btnDefault}`}
                        >
                          <Plus className="w-3.5 h-3.5" />
                          {t[lang].addPair}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Sticky Floating Bottom Bar: Matches top navigation bar theme */}
            <div className="fixed bottom-5 left-1/2 -translate-x-1/2 w-[95%] max-w-xl z-50 animate-in slide-in-from-bottom-4 duration-300">
              <div className={`p-2 rounded-2xl border shadow-2xl backdrop-blur-xl flex items-center justify-between gap-2.5 transition-all ${th.navBg}`}>
                {/* 1. Cancel Button */}
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(t[lang].discardConfirm)) {
                      setView('import');
                    }
                  }}
                  className={`h-9 px-4 rounded-xl border flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wider transition-all ${isDark ? 'border-white/5 bg-slate-800/40 text-slate-400 hover:text-red-400 hover:bg-red-500/10' : 'border-slate-200 bg-slate-100 text-slate-600 hover:text-red-600 hover:bg-red-50'}`}
                >
                  <X className="w-3.5 h-3.5" />
                  <span>{t[lang].cancelBtn}</span>
                </button>

                {/* 2. Add Question Button */}
                <button
                  type="button"
                  onClick={() => {
                    setPreviewQuestions([
                      ...previewQuestions,
                      {
                        type: 'mcq',
                        question: '',
                        options: ['', '', '', ''],
                        correctAnswerIndex: 0,
                        answerText: '',
                        colA: [],
                        colB: [],
                        correctMatches: {}
                      }
                    ]);
                  }}
                  className={`h-9 px-4 rounded-xl border font-bold uppercase tracking-wider text-xs flex items-center justify-center gap-1.5 transition-all ${th.btnDefault}`}
                >
                  <Plus className="w-3.5 h-3.5 text-blue-500" />
                  <span>{t[lang].addQuestion}</span>
                </button>

                {/* 3. Export to Google Form Button */}
                <button
                  type="button"
                  onClick={() => handleExportGoogleForm(previewModuleName || 'Quiz Lab Pro Export', previewQuestions)}
                  className={`h-9 px-4 rounded-xl border font-bold uppercase tracking-wider text-xs flex items-center justify-center gap-1.5 transition-all ${isDark ? 'bg-purple-500/15 border-purple-500/40 text-purple-300 hover:bg-purple-500/25' : 'bg-purple-50 border-purple-300 text-purple-700 hover:bg-purple-100'}`}
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Google Form</span>
                </button>

                {/* 4. Save Module Button */}
                <button
                  type="button"
                  onClick={handleSavePreview}
                  className="h-9 px-5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold uppercase tracking-wider text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-900/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{t[lang].saveAndPublish}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* GOOGLE FORM EXPORT MODAL */}
        {googleFormModal && (
          <div className={`fixed inset-0 z-[2100] backdrop-blur-sm flex items-center justify-center p-6 pointer-events-auto ${th.modalOverlay}`}>
            <div className={`border p-8 rounded-3xl max-w-md w-full text-center shadow-2xl animate-in zoom-in duration-200 ${th.card}`}>
              {googleFormModal.status === 'loading' && (
                <>
                  <Loader2 className="w-10 h-10 text-purple-500 mx-auto mb-4 animate-spin" />
                  <h3 className={`text-xl font-bold mb-2 ${th.textMain}`}>Creating Google Form...</h3>
                  <p className={`text-sm ${th.textMuted}`}>Mapping questions and answer keys for "{googleFormModal.title}"</p>
                </>
              )}

              {googleFormModal.status === 'ready' && (
                <>
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                  </div>
                  <h3 className={`text-xl font-bold mb-1 ${th.textMain}`}>Google Form Ready</h3>
                  <p className={`text-xs font-medium mb-4 truncate ${th.textMuted}`}>{googleFormModal.title}</p>

                  {googleFormModal.summary && (
                    <div className="flex flex-wrap items-center justify-center gap-1.5 mb-4">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${isDark ? 'bg-slate-800/80 border-slate-700 text-slate-200' : 'bg-slate-100 border-slate-200 text-slate-700'}`}>
                        {googleFormModal.summary.total} Questions
                      </span>
                      {googleFormModal.summary.mcq > 0 && (
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${isDark ? 'bg-purple-500/10 border-purple-500/30 text-purple-300' : 'bg-purple-50 border-purple-200 text-purple-700'}`}>
                          {googleFormModal.summary.mcq} MCQ
                        </span>
                      )}
                      {googleFormModal.summary.fib > 0 && (
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${isDark ? 'bg-blue-500/10 border-blue-500/30 text-blue-300' : 'bg-blue-50 border-blue-200 text-blue-700'}`}>
                          {googleFormModal.summary.fib} Short Answer
                        </span>
                      )}
                      {googleFormModal.summary.matching > 0 && (
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${isDark ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-emerald-50 border-emerald-200 text-emerald-700'}`}>
                          {googleFormModal.summary.matching} Matching
                        </span>
                      )}
                    </div>
                  )}

                  <div className={`text-left rounded-2xl p-4 mb-5 border space-y-2 text-xs ${isDark ? 'bg-slate-900/60 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'}`}>
                    <p className={`font-bold ${th.textMain}`}>How to save to your Drive:</p>
                    <p>1. Click <strong className={th.textMain}>Open &amp; Copy</strong> below to open Google&apos;s copy prompt.</p>
                    <p>2. Click the blue <strong className="text-blue-500">Make a copy</strong> button to save an editable quiz with answer keys.</p>
                    <p className="text-[11px] text-amber-500 font-semibold pt-1">
                      One-time link • Auto-deletes in 24h
                    </p>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => setGoogleFormModal(null)}
                      className={`flex-1 py-3 border rounded-xl font-bold uppercase text-xs transition-colors ${isDark ? 'border-slate-700 hover:bg-slate-800/60 text-slate-300' : 'border-slate-300 hover:bg-slate-100 text-slate-700'}`}
                    >
                      Close
                    </button>
                    <button
                      onClick={() => {
                        const url = googleFormModal.copyUrl;
                        setGoogleFormModal({ ...googleFormModal, status: 'used', copyUrl: null });
                        if (url) window.open(url, '_blank', 'noopener,noreferrer');
                      }}
                      className="flex-1 py-3 bg-purple-600 hover:bg-purple-500 rounded-xl font-bold uppercase text-xs text-white flex items-center justify-center gap-1.5 transition-colors shadow-lg shadow-purple-600/20"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Open &amp; Copy</span>
                    </button>
                  </div>
                </>
              )}

              {googleFormModal.status === 'used' && (
                <>
                  <CheckCircle2 className="w-10 h-10 text-purple-500 mx-auto mb-4" />
                  <h3 className={`text-xl font-bold mb-2 ${th.textMain}`}>Link Opened</h3>
                  <p className={`text-sm mb-6 leading-relaxed ${th.textMuted}`}>
                    One-time link cleared. Click <strong className={th.textMain}>Make a copy</strong> in the new tab (expires in 24h).
                  </p>
                  <button
                    onClick={() => setGoogleFormModal(null)}
                    className="w-full py-3 bg-purple-600 hover:bg-purple-500 rounded-xl font-bold uppercase text-xs text-white transition-colors"
                  >
                    Done
                  </button>
                </>
              )}

              {googleFormModal.status === 'error' && (
                <>
                  <AlertTriangle className="w-10 h-10 text-red-500 mx-auto mb-4" />
                  <h3 className={`text-xl font-bold mb-2 ${th.textMain}`}>Export Failed</h3>
                  <p className={`text-sm mb-6 leading-relaxed ${th.textMuted}`}>{googleFormModal.error}</p>
                  <button
                    onClick={() => setGoogleFormModal(null)}
                    className={`w-full py-3 border rounded-xl font-bold uppercase text-xs transition-colors ${isDark ? 'border-slate-700 hover:bg-slate-800/60 text-slate-300' : 'border-slate-300 hover:bg-slate-100 text-slate-700'}`}
                  >
                    Close
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {/* MODULE DELETE MODAL */}
        {showConfirm && (
          <div className={`fixed inset-0 z-[2000] backdrop-blur-sm flex items-center justify-center p-6 pointer-events-auto ${th.modalOverlay}`}>
            <div className={`border p-8 rounded-3xl max-w-sm w-full text-center shadow-2xl animate-in zoom-in duration-200 ${th.card}`}>
              <Trash2 className="w-10 h-10 text-red-500 mx-auto mb-4" />
              <h3 className={`text-xl font-bold mb-2 ${th.textMain}`}>{t[lang].deleteModule}</h3>
              <p className={`text-sm mb-8 ${th.textMuted}`}>{t[lang].deleteWarning} <br/><span className={`font-bold mt-2 inline-block ${th.textMain}`}>"{showConfirm}"</span></p>
              <div className="flex gap-3">
                <button onClick={() => setShowConfirm(null)} className={`flex-1 py-3 border rounded-xl font-bold uppercase text-xs transition-colors ${isDark ? 'border-slate-700 hover:bg-slate-800/60 text-slate-300' : 'border-slate-300 hover:bg-slate-100 text-slate-700'}`}>{t[lang].cancelBtn}</button>
                <button onClick={handleDeleteConfirm} className="flex-1 py-3 bg-red-600 hover:bg-red-500 rounded-xl font-bold uppercase text-xs text-white transition-colors">{t[lang].deleteBtn}</button>
              </div>
            </div>
          </div>
        )}

        {/* FOLDER DELETE MODAL */}
        {showFolderDeleteConfirm && (
          <div className={`fixed inset-0 z-[2000] backdrop-blur-sm flex items-center justify-center p-6 pointer-events-auto ${th.modalOverlay}`}>
            <div className={`border p-8 rounded-3xl max-w-sm w-full text-center shadow-2xl animate-in zoom-in duration-200 ${th.card}`}>
              <Trash2 className="w-10 h-10 text-red-500 mx-auto mb-4" />
              <h3 className={`text-xl font-bold mb-2 ${th.textMain}`}>{t[lang].deleteFolderTitle}</h3>
              <p className={`text-sm mb-8 leading-relaxed ${th.textMuted}`}>{t[lang].deleteFolderWarning} <br/><span className={`font-bold mt-3 inline-block ${th.textMain}`}>"{showFolderDeleteConfirm}"</span></p>
              <div className="flex gap-3">
                <button onClick={() => setShowFolderDeleteConfirm(null)} className={`flex-1 py-3 border rounded-xl font-bold uppercase text-xs transition-colors ${isDark ? 'border-slate-700 hover:bg-slate-800/60 text-slate-300' : 'border-slate-300 hover:bg-slate-100 text-slate-700'}`}>{t[lang].cancelBtn}</button>
                <button onClick={handleDeleteFolderConfirm} className="flex-1 py-3 bg-red-600 hover:bg-red-500 rounded-xl font-bold uppercase text-xs text-white transition-colors">{t[lang].deleteBtn}</button>
              </div>
            </div>
          </div>
        )}
        
        {/* --- SETTINGS MODAL (USER FRIENDLY & SCROLLABLE) --- */}
        {showSettings && (
          <div 
            className={`fixed inset-0 z-[2000] backdrop-blur-sm overflow-y-auto flex justify-center items-start pt-12 pb-12 px-4 animate-in fade-in duration-200 pointer-events-auto ${th.modalOverlay}`}
            onClick={() => setShowSettings(false)}
          >
            <div 
              onClick={(e) => e.stopPropagation()} 
              className={`relative border p-6 md:p-8 rounded-3xl w-full max-w-[600px] shadow-2xl animate-in zoom-in-95 duration-200 my-auto ${th.card}`}
            >
              <button 
                onClick={() => setShowSettings(false)} 
                className={`absolute top-4 right-4 sm:top-6 sm:right-6 p-2 rounded-full transition-all z-10 ${isDark ? 'bg-slate-800 hover:bg-slate-700 text-slate-300' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'}`}
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3 mb-8 pr-8">
                <div className={`p-2.5 rounded-xl ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                  <Settings className={`w-5 h-5 ${isDark ? 'text-slate-300' : 'text-slate-600'}`} />
                </div>
                <h3 className={`text-xl font-black uppercase italic tracking-tight ${th.textMain}`}>{t[lang].settings}</h3>
              </div>

              {/* ACCOUNT SYNC SECTION */}
              <div className={`mb-8 border-b pb-6 ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3 ml-1 flex items-center gap-2">
                  <Cloud className="w-3 h-3 text-blue-500" /> {t[lang].cloudSyncTitle}
                </label>
                
                {user ? (
                  <div className={`p-4 rounded-xl border flex items-center justify-between ${isDark ? 'bg-green-900/10 border-green-500/30' : 'bg-green-50 border-green-200'}`}>
                    <div>
                      <p className="text-[10px] font-black text-green-500 uppercase tracking-widest">{t[lang].accountLinked}</p>
                      <p className={`text-xs mt-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{user.email || "Google Account"}</p>
                    </div>
                    <button onClick={handleLogout} className="px-4 py-2 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-colors rounded-lg text-xs font-bold uppercase tracking-widest">
                      {t[lang].logoutBtn}
                    </button>
                  </div>
                ) : (
                  <button onClick={handleGoogleLogin} className={`w-full py-4 border rounded-xl font-bold uppercase text-xs transition-colors flex items-center justify-center gap-3 shadow-sm ${isDark ? 'bg-[#111827] text-white border-slate-700 hover:bg-slate-800' : 'bg-white text-slate-900 border-slate-300 hover:bg-slate-50'}`}>
                    <svg className="w-4 h-4" viewBox="0 0 24 24"><path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                    {t[lang].signInGoogle}
                  </button>
                )}
              </div>
              
              <div className="mb-8 group">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3 ml-1 flex items-center gap-2">
                  <Wand2 className="w-3 h-3 text-blue-500" /> {t[lang].videoGuideTitle}
                </label>
                <div className={`rounded-2xl overflow-hidden border shadow-xl transition-all ${isDark ? 'border-slate-800 bg-slate-900 group-hover:border-blue-500/30' : 'border-slate-200 bg-slate-100 group-hover:border-blue-300'}`}>
                  <LiteYouTubeEmbed 
                    id="A4NZB-ebU38" 
                    title="How to get Gemini API Key"
                    poster="maxresdefault"
                    noCookie={true}
                    params="rel=0"
                  />
                </div>
              </div>

              {userCustomKey && (
                <div className={`border p-5 rounded-2xl mb-6 shadow-inner ${isDark ? 'bg-green-900/10 border-green-500/20' : 'bg-green-50 border-green-200'}`}>
                  <div className="flex items-center gap-2 mb-2">
                    <ShieldCheck className="w-4 h-4 text-green-500" />
                    <span className="text-[10px] font-black text-green-500 uppercase tracking-widest">
                      {t[lang].privateLimitsActive}
                    </span>
                  </div>
                  <p className={`text-[10px] font-medium leading-relaxed ${isDark ? 'text-green-500/80' : 'text-green-700'}`}>
                    {t[lang].privateKeyActiveDesc}
                  </p>
                </div>
              )}
              
              <div>
                <div className="flex items-center justify-between mb-3 ml-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                    <Key className="w-3 h-3 text-blue-500" /> {t[lang].privateApiKey}
                  </label>
                  {userCustomKey && (
                    <button 
                      onClick={removeCustomKey} 
                      className="text-[10px] font-bold text-red-500 hover:text-red-600 uppercase tracking-widest transition-colors"
                    >
                      {t[lang].removeKey}
                    </button>
                  )}
                </div>
                <input 
                  type="password" 
                  value={userCustomKey}
                  onChange={(e) => saveCustomKey(e.target.value)}
                  onBlur={(e) => persistCustomKey(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') persistCustomKey(e.currentTarget.value);
                  }}
                  placeholder={t[lang].pasteKey}
                  className={`w-full p-4 rounded-xl border text-sm font-mono outline-none transition-all shadow-inner ${userCustomKey ? (isDark ? 'bg-[#0B1120] border-green-500/50 text-green-400 focus:border-green-400' : 'bg-slate-50 border-green-400 text-green-700 focus:border-green-500') : th.inputBg}`}
                />
                {!userCustomKey && (
                  <p className="text-[10px] text-slate-500 mt-3 leading-relaxed ml-1">
                    {t[lang].keyPrivacyDesc}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}