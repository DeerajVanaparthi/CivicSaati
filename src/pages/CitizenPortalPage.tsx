import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CalendarClock,
  CheckCircle2,
  Edit3,
  Globe,
  ImagePlus,
  Loader2,
  MapPin,
  Mic,
  Send,
  Sparkles,
  Tag,
  Trash2,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AIExtractedDetails,
  CATEGORY_DEPARTMENT_MAP,
  ComplaintCategory,
  ComplaintPriority,
  DEPARTMENT_CODE_MAP,
  SupportedLanguage,
} from '../types/complaint';
import { useCivic } from '../context/CivicContext';
import { VoiceRecorder } from '../components/VoiceRecorder';
import { PriorityBadge } from '../components/PriorityBadge';
import { api, BackendAnalysis } from '../api/client';

const LANGUAGES: { code: SupportedLanguage; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'te', label: 'తెలుగు' },
  { code: 'hi', label: 'हिन्दी' },
];

const CATEGORIES: ComplaintCategory[] = [
  'Road Damage',
  'Streetlight Issue',
  'Garbage Collection',
  'Drainage Problem',
  'Water Leakage',
  'General Civic Issue',
];

const PRIORITIES: ComplaintPriority[] = ['Critical', 'High', 'Normal', 'Low'];

type PortalStage = 'compose' | 'analyzing' | 'missing-location' | 'preview';

const categoryMap: Record<string, ComplaintCategory> = {
  ROAD_DAMAGE: 'Road Damage',
  STREETLIGHT: 'Streetlight Issue',
  GARBAGE: 'Garbage Collection',
  DRAINAGE: 'Drainage Problem',
  WATER_LEAKAGE: 'Water Leakage',
  OTHER: 'General Civic Issue',
};

const priorityMap: Record<string, ComplaintPriority> = {
  CRITICAL: 'Critical',
  HIGH: 'High',
  NORMAL: 'Normal',
  LOW: 'Low',
};

const toExtracted = (analysis: BackendAnalysis): AIExtractedDetails => ({
  category: categoryMap[analysis.category] ?? 'General Civic Issue',
  summary: analysis.description,
  location: analysis.location.text ?? 'Location pending',
  duration: analysis.duration ?? 'Not specified',
  department: analysis.department_name,
  departmentCode: analysis.department_code,
  priority: priorityMap[analysis.priority] ?? 'Normal',
  confidence: 96,
  detectedLanguage:
    analysis.language === 'te'
      ? 'Telugu (తెలుగు)'
      : analysis.language === 'hi'
      ? 'Hindi (हिन्दी)'
      : 'English',
});

export const CitizenPortalPage: React.FC = () => {
  const { language, setLanguage, t, registerConfirmedComplaint } = useCivic();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [transcript, setTranscript] = useState('');
  const [textInput, setTextInput] = useState('');
  const [locationInput, setLocationInput] = useState('');
  const [imagePreview, setImagePreview] = useState<string | undefined>(undefined);
  const [inputMode, setInputMode] = useState<'Voice' | 'Text'>('Voice');

  const [stage, setStage] = useState<PortalStage>('compose');
  const [analysisStep, setAnalysisStep] = useState(0);
  const [missingLocationReply, setMissingLocationReply] = useState('');
  const [extracted, setExtracted] = useState<AIExtractedDetails | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [conversationId, setConversationId] = useState<string | null>(null);

  useEffect(() => {
    const catParam = searchParams.get('category');
    if (catParam && !transcript && !textInput) {
      setTextInput(`Reporting an issue related to ${catParam}: `);
      setInputMode('Text');
    }
  }, [searchParams]);

  const combinedText = (transcript || textInput).trim();

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImagePreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const runAIAnalysis = (overrideLocation?: string) => {
    if (!combinedText) {
      setErrorMsg('Please speak using the microphone or describe your problem in the text box.');
      return;
    }
    setErrorMsg('');
    setStage('analyzing');
    setAnalysisStep(1);

    window.setTimeout(() => setAnalysisStep(2), 450);
    window.setTimeout(() => setAnalysisStep(3), 900);

    api
      .analyze(combinedText, language, overrideLocation ?? locationInput)
      .then((result) => {
        window.setTimeout(() => {
          setConversationId(result.conversation_id);
          setExtracted(toExtracted(result.analysis));
          setIsEditing(false);
          setStage(
            result.analysis.missing_fields.includes('location')
              ? 'missing-location'
              : 'preview'
          );
        }, 1150);
      })
      .catch((error: Error) => {
        setErrorMsg(error.message);
        setStage('compose');
      });
  };

  const handleProvideMissingLocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!missingLocationReply.trim() || !extracted || !conversationId) return;
    setLocationInput(missingLocationReply.trim());
    api
      .followUp(conversationId, missingLocationReply.trim())
      .then((result) => {
        setExtracted(toExtracted(result.analysis));
        setStage(
          result.analysis.missing_fields.includes('location')
            ? 'missing-location'
            : 'preview'
        );
      })
      .catch((error: Error) => setErrorMsg(error.message));
  };

  const handleConfirmComplaint = async () => {
    if (!extracted || !conversationId || submitting) return;
    setSubmitting(true);
    try {
      const created = await registerConfirmedComplaint(conversationId, {
        extracted,
        originalTranscript: combinedText,
        language,
        inputMode,
        imagePreview,
      });
      navigate(`/confirmation/${created.id}`);
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : 'Could not register your complaint.');
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] py-8 sm:py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* Welcome Heading with Smooth Language Crossfade */}
        <AnimatePresence mode="wait">
          <motion.div
            key={language}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="text-center mb-8"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF7ED] border border-[#FED7AA] text-[#C2410C] text-xs font-bold mb-3">
              <Mic className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Citizen Grievance Portal</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1C1917] tracking-tight">
              {t.portal.welcomeHeading}
            </h1>
            <p className="mt-2.5 text-base sm:text-lg text-[#57534E] max-w-2xl mx-auto">
              {t.portal.welcomeSubtext}
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Language Selector with Sliding Pill */}
        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-4 sm:p-5 shadow-physical mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#FFF7ED] text-[#C2410C] border border-[#FED7AA] flex items-center justify-center">
                <Globe className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#1C1917]">{t.portal.selectLanguageLabel}</p>
                <p className="text-xs text-[#57534E]">Switch speech & interface language anytime</p>
              </div>
            </div>

            <div
              className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#F8F7F4] border border-[#E5E2DC]"
              role="group"
              aria-label="Language selection"
            >
              {LANGUAGES.map((lang) => {
                const active = language === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => setLanguage(lang.code)}
                    aria-pressed={active}
                    className={`relative px-4 py-2 rounded-lg text-sm font-bold transition-colors ${
                      active ? 'text-white' : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="portal-lang-pill"
                        transition={{ type: 'spring', stiffness: 430, damping: 30 }}
                        className="absolute inset-0 rounded-lg bg-[#C2410C] shadow-sm"
                      />
                    )}
                    <span className="relative z-10">{lang.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* STAGE 1: COMPOSE */}
        {stage === 'compose' && (
          <div className="space-y-6">
            <VoiceRecorder
              transcript={transcript}
              onTranscriptChange={(val) => setTranscript(val)}
              onInputModeVoice={() => setInputMode('Voice')}
            />

            <section
              aria-label="Text reporting alternative"
              className="bg-white rounded-3xl border border-[#E5E2DC] p-6 sm:p-8 shadow-physical space-y-5"
            >
              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-[#E5E2DC]" />
                <span className="text-xs font-bold uppercase tracking-wider text-[#57534E]">
                  {t.portal.textDivider}
                </span>
                <div className="h-px flex-1 bg-[#E5E2DC]" />
              </div>

              <div>
                <label
                  htmlFor="complaint-textarea"
                  className="block text-sm font-bold text-[#1C1917] mb-2"
                >
                  Written Description (Optional if using voice)
                </label>
                <textarea
                  id="complaint-textarea"
                  rows={4}
                  value={textInput}
                  onChange={(e) => {
                    setTextInput(e.target.value);
                    setInputMode('Text');
                  }}
                  placeholder={t.portal.textareaPlaceholder}
                  className="w-full rounded-2xl border border-[#E5E2DC] bg-[#F8F7F4] focus:bg-white p-4 text-sm sm:text-base text-[#1C1917] placeholder:text-[#78716C] focus:border-[#C2410C] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="location-input"
                    className="block text-sm font-bold text-[#1C1917] mb-2"
                  >
                    {t.portal.locationLabel}
                  </label>
                  <div className="relative">
                    <MapPin
                      className="w-4 h-4 text-[#C2410C] absolute left-3.5 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      id="location-input"
                      type="text"
                      value={locationInput}
                      onChange={(e) => setLocationInput(e.target.value)}
                      placeholder={t.portal.locationPlaceholder}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#E5E2DC] bg-[#F8F7F4] focus:bg-white text-sm text-[#1C1917] focus:border-[#C2410C] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="issue-photo-upload"
                    className="block text-sm font-bold text-[#1C1917] mb-2"
                  >
                    {t.portal.photoLabel}
                  </label>
                  {!imagePreview ? (
                    <label
                      htmlFor="issue-photo-upload"
                      className="flex items-center gap-3 px-4 py-2.5 rounded-xl border border-dashed border-[#D6D3D1] bg-[#F8F7F4] hover:bg-[#FFF7ED] hover:border-[#C2410C] cursor-pointer transition-colors"
                    >
                      <ImagePlus className="w-5 h-5 text-[#C2410C] shrink-0" aria-hidden="true" />
                      <span className="text-xs sm:text-sm text-[#57534E] truncate">
                        {t.portal.photoHint}
                      </span>
                      <input
                        id="issue-photo-upload"
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="sr-only"
                      />
                    </label>
                  ) : (
                    <div className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl border border-[#BBF7D0] bg-[#DCFCE7]/50">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={imagePreview}
                          alt="Uploaded civic issue preview"
                          className="w-9 h-9 rounded-lg object-cover border border-[#E5E2DC]"
                        />
                        <span className="text-xs font-semibold text-[#15803D] truncate">
                          Photo attached
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setImagePreview(undefined)}
                        aria-label="Remove attached photo"
                        className="p-1.5 rounded-lg text-[#57534E] hover:text-[#B91C1C] hover:bg-[#FEE2E2]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-xl bg-[#FEE2E2] border border-[#FECACA] px-4 py-3 text-sm font-medium text-[#B91C1C] flex items-center gap-2"
                >
                  <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-xs text-[#57534E]">
                  Next: CivicSaathi structures category, department routing, and verifies location.
                </p>
                <button
                  type="button"
                  onClick={() => runAIAnalysis()}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl bg-[#1C1917] hover:bg-[#C2410C] text-white text-base font-bold shadow-physical transition-colors"
                >
                  <span>{t.portal.continueBtn}</span>
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            </section>
          </div>
        )}

        {/* STAGE 2: ANALYZING */}
        {stage === 'analyzing' && (
          <section
            aria-live="polite"
            className="bg-white rounded-3xl border border-[#E5E2DC] p-10 text-center shadow-physical space-y-6"
          >
            <div className="mx-auto w-20 h-20 rounded-full bg-[#C2410C] flex items-center justify-center text-white shadow-terracotta">
              <Loader2 className="w-10 h-10 animate-spin" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-[#1C1917]">
                Structuring your civic grievance...
              </h2>
              <p className="mt-2 text-sm text-[#57534E]">
                Extracting key infrastructure details for rapid department routing.
              </p>
            </div>

            <div className="max-w-md mx-auto space-y-3 text-left">
              {[
                'Detecting language & verifying statement',
                'Identifying service category, duration & urgency',
                'Checking location landmark & municipal department',
              ].map((label, idx) => {
                const done = analysisStep > idx + 1;
                const active = analysisStep === idx + 1;
                return (
                  <div
                    key={label}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-sm font-medium transition-all ${
                      done
                        ? 'bg-[#DCFCE7] border-[#BBF7D0] text-[#15803D]'
                        : active
                        ? 'bg-[#FFF7ED] border-[#FED7AA] text-[#C2410C]'
                        : 'bg-[#F8F7F4] border-[#E5E2DC] text-[#78716C]'
                    }`}
                  >
                    {done ? (
                      <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" />
                    ) : active ? (
                      <Loader2 className="w-4 h-4 text-[#C2410C] animate-spin shrink-0" />
                    ) : (
                      <Sparkles className="w-4 h-4 shrink-0" />
                    )}
                    <span>{label}</span>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* STAGE 3: MISSING LOCATION */}
        {stage === 'missing-location' && extracted && (
          <section className="bg-white rounded-3xl border-2 border-[#FDE68A] p-6 sm:p-8 shadow-physical space-y-5">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#FEF3C7] border border-[#FDE68A] text-[#B45309] flex items-center justify-center shrink-0">
                <MapPin className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#B45309] bg-[#FEF3C7] px-2.5 py-0.5 rounded-full mb-2">
                  One Quick Detail Needed
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-[#1C1917]">
                  {t.portal.missingLocPrompt}
                </h2>
                <p className="mt-1 text-sm text-[#57534E]">
                  Identified under <strong>{extracted.category}</strong>. Adding a street name or
                  nearby landmark helps the field unit locate the site promptly.
                </p>
              </div>
            </div>

            <form onSubmit={handleProvideMissingLocation} className="space-y-4">
              <div>
                <label htmlFor="missing-location-field" className="sr-only">
                  Street name or nearby landmark
                </label>
                <input
                  id="missing-location-field"
                  type="text"
                  required
                  autoFocus
                  value={missingLocationReply}
                  onChange={(e) => setMissingLocationReply(e.target.value)}
                  placeholder={t.portal.missingLocPlaceholder}
                  className="w-full px-4 py-3.5 rounded-2xl border border-[#E5E2DC] focus:border-[#C2410C] focus:outline-none text-base text-[#1C1917]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setStage('compose')}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-[#57534E] hover:bg-[#F8F7F4]"
                >
                  ← Back to Report
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#C2410C] hover:bg-[#9A3412] text-white text-sm sm:text-base font-bold shadow-sm transition-colors"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </form>
          </section>
        )}

        {/* STAGE 4: PREVIEW */}
        {stage === 'preview' && extracted && (
          <section className="bg-white rounded-3xl border border-[#E5E2DC] p-6 sm:p-8 shadow-physical space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E5E2DC]">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#C2410C] text-white flex items-center justify-center">
                  <Sparkles className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-[#1C1917]">{t.portal.aiSummaryTitle}</h2>
                  <p className="text-xs sm:text-sm text-[#57534E]">
                    Verify the structured details below before registering your grievance.
                  </p>
                </div>
              </div>
              <span className="tabular-mono inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F1F5F9] border border-[#CBD5E1] text-[#334155] text-xs font-bold">
                {extracted.departmentCode}
              </span>
            </div>

            <div className="rounded-2xl bg-[#F8F7F4] border border-[#E5E2DC] p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1">
                Your Statement ({extracted.detectedLanguage})
              </p>
              <p className="text-sm text-[#1C1917] italic">"{combinedText}"</p>
            </div>

            {!isEditing ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-[#E5E2DC] p-4 bg-white">
                  <p className="text-xs font-semibold text-[#57534E] flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-[#C2410C]" aria-hidden="true" />
                    Complaint Category
                  </p>
                  <p className="mt-1.5 text-base font-bold text-[#1C1917]">{extracted.category}</p>
                </div>

                <div className="rounded-2xl border border-[#E5E2DC] p-4 bg-white">
                  <p className="text-xs font-semibold text-[#57534E] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#C2410C]" aria-hidden="true" />
                    Location
                  </p>
                  <p className="mt-1.5 text-base font-bold text-[#1C1917]">{extracted.location}</p>
                </div>

                <div className="sm:col-span-2 rounded-2xl border border-[#E5E2DC] p-4 bg-white">
                  <p className="text-xs font-semibold text-[#57534E]">Description</p>
                  <p className="mt-1.5 text-base font-medium text-[#1C1917]">{extracted.summary}</p>
                </div>

                <div className="rounded-2xl border border-[#E5E2DC] p-4 bg-white">
                  <p className="text-xs font-semibold text-[#57534E] flex items-center gap-1.5">
                    <CalendarClock className="w-3.5 h-3.5 text-[#57534E]" aria-hidden="true" />
                    Duration
                  </p>
                  <p className="mt-1.5 text-base font-bold text-[#1C1917]">{extracted.duration}</p>
                </div>

                <div className="rounded-2xl border border-[#E5E2DC] p-4 bg-white">
                  <p className="text-xs font-semibold text-[#57534E] flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-[#334155]" aria-hidden="true" />
                    Department
                  </p>
                  <p className="mt-1.5 text-base font-bold text-[#1C1917]">
                    {extracted.department}
                  </p>
                </div>

                <div className="sm:col-span-2 rounded-2xl border border-[#E5E2DC] p-4 bg-white flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#57534E]">Priority Level</p>
                    <p className="text-xs text-[#78716C] mt-0.5">
                      Urgency classification based on public safety impact
                    </p>
                  </div>
                  <PriorityBadge priority={extracted.priority} />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#FFF7ED]/50 p-5 rounded-2xl border border-[#FED7AA]">
                <div>
                  <label className="block text-xs font-bold text-[#1C1917] mb-1">
                    Complaint Category
                  </label>
                  <select
                    value={extracted.category}
                    onChange={(e) => {
                      const newCat = e.target.value as ComplaintCategory;
                      const deptName = CATEGORY_DEPARTMENT_MAP[newCat];
                      setExtracted({
                        ...extracted,
                        category: newCat,
                        department: deptName,
                        departmentCode: DEPARTMENT_CODE_MAP[deptName] ?? 'CIVIC_HELPDESK',
                      });
                    }}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E5E2DC] bg-white text-sm font-medium"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1C1917] mb-1">Location</label>
                  <input
                    type="text"
                    value={extracted.location}
                    onChange={(e) =>
                      setExtracted({ ...extracted, location: e.target.value })
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E5E2DC] bg-white text-sm font-medium"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[#1C1917] mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={extracted.summary}
                    onChange={(e) =>
                      setExtracted({ ...extracted, summary: e.target.value })
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E5E2DC] bg-white text-sm font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1C1917] mb-1">Duration</label>
                  <input
                    type="text"
                    value={extracted.duration}
                    onChange={(e) =>
                      setExtracted({ ...extracted, duration: e.target.value })
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E5E2DC] bg-white text-sm font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1C1917] mb-1">Priority</label>
                  <select
                    value={extracted.priority}
                    onChange={(e) =>
                      setExtracted({
                        ...extracted,
                        priority: e.target.value as ComplaintPriority,
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E5E2DC] bg-white text-sm font-medium"
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl bg-[#FEE2E2] border border-[#FECACA] px-4 py-3 text-sm font-medium text-[#B91C1C]"
              >
                {errorMsg}
              </div>
            )}

            <div className="pt-4 border-t border-[#E5E2DC] flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setStage('compose')}
                  className="px-4 py-3 rounded-xl text-sm font-semibold text-[#57534E] hover:bg-[#F8F7F4]"
                >
                  ← Start Over
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditing((prev) => !prev)}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-[#E5E2DC] hover:border-[#C2410C] bg-white text-[#1C1917] text-sm font-bold transition-colors"
                >
                  <Edit3 className="w-4 h-4 text-[#C2410C]" aria-hidden="true" />
                  <span>{isEditing ? 'Done Editing' : t.portal.editBtn}</span>
                </button>
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmComplaint}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-[#15803D] hover:bg-[#166534] disabled:opacity-60 text-white text-base font-bold shadow-physical transition-colors"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>{submitting ? 'Submitting...' : t.portal.confirmBtn}</span>
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
