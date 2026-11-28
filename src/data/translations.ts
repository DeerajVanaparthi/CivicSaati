import { SupportedLanguage } from '../types/complaint';

export interface LanguagePack {
  code: SupportedLanguage;
  name: string;
  nativeName: string;
  nav: {
    home: string;
    howItWorks: string;
    services: string;
    track: string;
    authorityPortal: string;
    getStarted: string;
  };
  hero: {
    badge: string;
    headline: string;
    subtext: string;
    primaryCta: string;
    secondaryCta: string;
    trust1: string;
    trust2: string;
    trust3: string;
  };
  portal: {
    welcomeHeading: string;
    welcomeSubtext: string;
    selectLanguageLabel: string;
    voiceBadge: string;
    tapToSpeak: string;
    listeningLabel: string;
    voiceSupport: string;
    stopRecording: string;
    transcriptionTitle: string;
    textDivider: string;
    textareaPlaceholder: string;
    locationLabel: string;
    locationPlaceholder: string;
    photoLabel: string;
    photoHint: string;
    continueBtn: string;
    missingLocPrompt: string;
    missingLocPlaceholder: string;
    aiSummaryTitle: string;
    confirmBtn: string;
    editBtn: string;
  };
}

export const TRANSLATIONS: Record<SupportedLanguage, LanguagePack> = {
  en: {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    nav: {
      home: 'Home',
      howItWorks: 'How It Works',
      services: 'Services',
      track: 'Track Complaint',
      authorityPortal: 'Officer Console',
      getStarted: 'Report Issue',
    },
    hero: {
      badge: 'National Civic Grievance & Voice Triage Platform',
      headline: 'Your Voice. Your City. Your Change.',
      subtext:
        'Report civic problems in your own language. CivicSaathi structures your voice or text report and routes it directly to the responsible municipal department.',
      primaryCta: 'Report a Problem',
      secondaryCta: 'Track Complaint',
      trust1: 'Multilingual Support',
      trust2: 'Voice-First Filing',
      trust3: 'Transparent Tracking',
    },
    portal: {
      welcomeHeading: 'Hello! How can we improve your community today?',
      welcomeSubtext:
        "Tell us what's happening around you. Speak using your microphone or type in your preferred language.",
      selectLanguageLabel: 'Choose Your Language',
      voiceBadge: 'Voice Grievance Intake',
      tapToSpeak: 'Tap to Speak',
      listeningLabel: 'Listening... Speak naturally',
      voiceSupport: 'Describe your civic problem naturally.',
      stopRecording: 'Stop Recording',
      transcriptionTitle: 'Captured Speech Transcript',
      textDivider: 'Or type your complaint manually',
      textareaPlaceholder: 'Describe the issue, landmark, and how long it has persisted...',
      locationLabel: 'Location / Landmark (Optional)',
      locationPlaceholder: 'e.g. Near Government School, Ward 12',
      photoLabel: 'Attach Photo (Optional)',
      photoHint: 'Upload a street or infrastructure photo',
      continueBtn: 'Analyze & Continue',
      missingLocPrompt: 'Could you tell us the street name or a nearby landmark?',
      missingLocPlaceholder: 'Enter street name, ward, or nearby landmark...',
      aiSummaryTitle: 'Structured Grievance Summary',
      confirmBtn: 'Confirm & Submit',
      editBtn: 'Edit Details',
    },
  },
  te: {
    code: 'te',
    name: 'Telugu',
    nativeName: 'తెలుగు',
    nav: {
      home: 'హోమ్',
      howItWorks: 'ఎలా పనిచేస్తుంది',
      services: 'సేవలు',
      track: 'ఫిర్యాదు ట్రాక్',
      authorityPortal: 'అధికారుల పోర్టల్',
      getStarted: 'ఫిర్యాదు చేయండి',
    },
    hero: {
      badge: 'వాయిస్-ఫస్ట్ పౌర సేవా మరియు ఫిర్యాదు వేదిక',
      headline: 'Your Voice. Your City. Your Change.',
      subtext:
        'మీ స్వంత భాషలో పౌర సమస్యలను నివేదించండి. మీ వాయిస్ లేదా టెక్స్ట్ నివేదికను సంబంధిత మున్సిపల్ విభాగానికి తక్షణమే పంపుతుంది.',
      primaryCta: 'సమస్యను నివేదించండి',
      secondaryCta: 'ఫిర్యాదును ట్రాక్ చేయండి',
      trust1: 'బహుభాషా మద్దతు',
      trust2: 'సులభమైన నివేదన',
      trust3: 'ఫిర్యాదు ట్రాకింగ్',
    },
    portal: {
      welcomeHeading: 'Hello! How can we improve your community today?',
      welcomeSubtext:
        'మీ చుట్టూ జరుగుతున్న సమస్యను మాకు చెప్పండి. మీరు మీకు నచ్చిన భాషలో మాట్లాడవచ్చు లేదా టైప్ చేయవచ్చు.',
      selectLanguageLabel: 'మీ భాషను ఎంచుకోండి',
      voiceBadge: 'వాయిస్ ఫిర్యాదు సహాయకుడు',
      tapToSpeak: 'మాట్లాడటానికి నొక్కండి',
      listeningLabel: 'వింటున్నాము... సహజంగా మాట్లాడండి',
      voiceSupport: 'మీ పౌర సమస్యను సహజంగా వివరించండి.',
      stopRecording: 'రికార్డింగ్ ఆపండి',
      transcriptionTitle: 'నమోదైన వాయిస్ టెక్స్ట్',
      textDivider: 'లేదా మీ ఫిర్యాదును టైప్ చేయండి',
      textareaPlaceholder: 'సమస్య వివరాలు, ప్రాంతం మరియు ఎన్ని రోజులుగా ఉందో రాయండి...',
      locationLabel: 'ప్రాంతం / గుర్తు (ఐచ్ఛికం)',
      locationPlaceholder: 'ఉదా. ప్రభుత్వ పాఠశాల దగ్గర, వార్డ్ 12',
      photoLabel: 'ఫోటో జతచేయండి (ఐచ్ఛికం)',
      photoHint: 'సమస్య ఫోటోను అప్‌లోడ్ చేయండి',
      continueBtn: 'విశ్లేషించి కొనసాగించండి',
      missingLocPrompt: 'Could you tell us the street name or a nearby landmark?',
      missingLocPlaceholder: 'వీధి పేరు లేదా సమీప గుర్తును నమోదు చేయండి...',
      aiSummaryTitle: 'ఫిర్యాదు సారాంశం',
      confirmBtn: 'ఫిర్యాదును నిర్ధారించండి',
      editBtn: 'వివరాలను సవరించండి',
    },
  },
  hi: {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    nav: {
      home: 'होम',
      howItWorks: 'यह कैसे काम करता है',
      services: 'सेवाएं',
      track: 'शिकायत ट्रैक करें',
      authorityPortal: 'अधिकारी पोर्टल',
      getStarted: 'शिकायत दर्ज करें',
    },
    hero: {
      badge: 'वॉयस-फर्स्ट नागरिक शिकायत एवं सेवा मंच',
      headline: 'Your Voice. Your City. Your Change.',
      subtext:
        'अपनी भाषा में नागरिक समस्याओं की रिपोर्ट करें। आपकी आवाज या लिखित शिकायत को सीधे संबंधित नगर विभाग तक पहुंचाया जाता है।',
      primaryCta: 'समस्या की रिपोर्ट करें',
      secondaryCta: 'शिकायत ट्रैक करें',
      trust1: 'बहुभाषी सहायता',
      trust2: 'आसान रिपोर्टिंग',
      trust3: 'शिकायत ट्रैकिंग',
    },
    portal: {
      welcomeHeading: 'Hello! How can we improve your community today?',
      welcomeSubtext:
        'अपने आस-पास की समस्या बताएं। आप अपनी पसंदीदा भाषा में बोलकर या लिखकर शिकायत दर्ज कर सकते हैं।',
      selectLanguageLabel: 'अपनी भाषा चुनें',
      voiceBadge: 'वॉयस शिकायत पंजीकरण',
      tapToSpeak: 'बोलने के लिए टैप करें',
      listeningLabel: 'सुन रहे हैं... सहजता से बोलें',
      voiceSupport: 'अपनी नागरिक समस्या को सहजता से बताएं।',
      stopRecording: 'रिकॉर्डिंग रोकें',
      transcriptionTitle: 'दर्ज की गई वाणी पाठ',
      textDivider: 'या अपनी शिकायत लिखकर दर्ज करें',
      textareaPlaceholder: 'समस्या का विवरण, स्थान और अवधि लिखें...',
      locationLabel: 'स्थान / लैंडमार्क (वैकल्पिक)',
      locationPlaceholder: 'जैसे: सरकारी स्कूल के पास, वार्ड 12',
      photoLabel: 'फोटो संलग्न करें (वैकल्पिक)',
      photoHint: 'समस्या की फोटो अपलोड करें',
      continueBtn: 'विश्लेषण करें और आगे बढ़ें',
      missingLocPrompt: 'Could you tell us the street name or a nearby landmark?',
      missingLocPlaceholder: 'गली का नाम या पास का लैंडमार्क लिखें...',
      aiSummaryTitle: 'शिकायत का सारांश',
      confirmBtn: 'शिकायत की पुष्टि करें',
      editBtn: 'विवरण संपादित करें',
    },
  },
};
