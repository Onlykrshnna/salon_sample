"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Heart, MessageCircle, RotateCcw, Sparkles } from "lucide-react";
import {
  type Aesthetic,
  type FaceShape,
  type HairDensity,
  type HairType,
  type PreferredLength,
  type QuizAnswers,
  type StylingTime,
  scoreHairstyles,
} from "@/data/hairstyles";
import { useBooking } from "@/components/booking/BookingContext";
import { formatINR } from "@/lib/pricing";
import { buildQuickWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

const INITIAL_ANSWERS: QuizAnswers = {
  faceShape: "oval",
  hairType: "wavy",
  density: "medium",
  length: "short",
  stylingTime: "5-10",
  aesthetic: "classic",
};

const STEP_CONFIG = [
  {
    key: "faceShape" as const,
    question: "What best describes your face shape?",
    options: [
      { value: "oval", label: "Oval", hint: "Balanced proportions" },
      { value: "round", label: "Round", hint: "Soft curves & width" },
      { value: "square", label: "Square", hint: "Defined strong jawline" },
      { value: "heart", label: "Heart", hint: "Wider brow, tapered chin" },
      { value: "diamond", label: "Diamond", hint: "High cheekbones" },
      { value: "oblong", label: "Oblong", hint: "Longer refined frame" },
      { value: "unsure", label: "Not Sure", hint: "Let stylists guide" },
    ],
  },
  {
    key: "hairType" as const,
    question: "What is your natural hair texture?",
    options: [
      { value: "straight", label: "Straight", hint: "Minimal natural bend" },
      { value: "wavy", label: "Wavy", hint: "Soft S-shaped movement" },
      { value: "curly", label: "Curly", hint: "Defined loops & volume" },
      { value: "coily", label: "Coily", hint: "Tight springy texture" },
    ],
  },
  {
    key: "density" as const,
    question: "How dense does your hair feel?",
    options: [
      { value: "fine", label: "Fine / Thin", hint: "Lighter natural volume" },
      { value: "medium", label: "Medium", hint: "Balanced everyday fullness" },
      { value: "thick", label: "Thick", hint: "Heavy abundant growth" },
      { value: "unsure", label: "Not Sure", hint: "Show versatile picks" },
    ],
  },
  {
    key: "length" as const,
    question: "What length feels most like you?",
    options: [
      { value: "short", label: "Short", hint: "Crisp & breezy" },
      { value: "medium", label: "Medium", hint: "Versatile texture" },
      { value: "long", label: "Long", hint: "Flow & movement" },
      { value: "open", label: "Open to Suggestions", hint: "Surprise me" },
    ],
  },
  {
    key: "stylingTime" as const,
    question: "How much morning time do you spend styling?",
    options: [
      { value: "under-5", label: "Under 5 min", hint: "Wash & go ease" },
      { value: "5-10", label: "5–10 min", hint: "Quick matte finish" },
      { value: "10-20", label: "10–20 min", hint: "Blow-dry & shape" },
      { value: "detailed", label: "I enjoy styling", hint: "Refined grooming ritual" },
    ],
  },
  {
    key: "aesthetic" as const,
    question: "Which aesthetic resonates most?",
    options: [
      { value: "professional", label: "Professional", hint: "Clean & sharp" },
      { value: "minimal", label: "Minimal", hint: "Understated ease" },
      { value: "trendy", label: "Trendy", hint: "Modern edge" },
      { value: "classic", label: "Classic", hint: "Timeless refinement" },
      { value: "bold", label: "Bold", hint: "Confident statement" },
      { value: "wedding", label: "Wedding Ready", hint: "Event & ceremony polish" },
    ],
  },
];

export function SignatureLookQuiz() {
  const { openBooking, toggleSavedLook, isLookSaved } = useBooking();
  const [started, setStarted] = useState(false);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswers>(INITIAL_ANSWERS);
  const [showResults, setShowResults] = useState(false);

  const results = showResults ? scoreHairstyles(answers) : [];
  const currentStep = STEP_CONFIG[step];

  const handleSelect = (val: string) => {
    setAnswers((prev) => ({
      ...prev,
      [currentStep.key]: val as FaceShape & HairType & HairDensity & PreferredLength & StylingTime & Aesthetic,
    }));
  };

  const handleNext = () => {
    if (step < STEP_CONFIG.length - 1) setStep((s) => s + 1);
    else setShowResults(true);
  };

  const handleReset = () => {
    setStep(0);
    setShowResults(false);
    setAnswers(INITIAL_ANSWERS);
  };

  if (!started) {
    return (
      <div className="bg-warm-white border border-border-light p-8 sm:p-12 text-center space-y-5">
        <p className="text-[11px] uppercase tracking-[0.26em] text-dark-gold inline-flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5" /> Interactive Style Matcher
        </p>
        <h3 className="font-serif text-3xl sm:text-4xl text-luxury-black leading-tight">
          Not sure what to ask for at the chair?
        </h3>
        <p className="text-sm text-muted-grey max-w-xl mx-auto leading-relaxed">
          Answer six quick questions about your hair texture, routine, and aesthetic. Our
          client-side matching guide suggests three tailored cuts — no photos or sign-up required.
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => setStarted(true)}
            className="btn-luxury btn-luxury-dark h-12 px-8 text-xs uppercase tracking-[0.18em] font-medium inline-flex items-center gap-2.5 rounded-[2px] cursor-pointer"
          >
            <span>Discover Your Style</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-warm-white border border-border-light p-6 sm:p-10">
      <AnimatePresence mode="wait">
        {!showResults ? (
          <motion.div
            key={`step-${step}`}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-7"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-dark-gold">
                <span>Step {step + 1} of {STEP_CONFIG.length}</span>
                <button
                  type="button"
                  onClick={handleReset}
                  className="text-muted-grey hover:text-luxury-black cursor-pointer"
                >
                  Restart
                </button>
              </div>
              <div className="h-[2px] bg-border-light overflow-hidden">
                <div
                  className="h-full bg-gold transition-all duration-500"
                  style={{ width: `${((step + 1) / STEP_CONFIG.length) * 100}%` }}
                />
              </div>
              <h3 className="font-serif text-3xl sm:text-[34px] text-luxury-black pt-2">
                {currentStep.question}
              </h3>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {currentStep.options.map((opt) => {
                const active = answers[currentStep.key] === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleSelect(opt.value)}
                    className={cn(
                      "p-4 border text-left transition-all cursor-pointer",
                      active
                        ? "border-luxury-black bg-luxury-black text-warm-white"
                        : "border-border-light bg-ivory hover:border-gold text-luxury-black"
                    )}
                  >
                    <p className="font-serif text-xl leading-snug">{opt.label}</p>
                    <p
                      className={cn(
                        "text-[11px] mt-1",
                        active ? "text-gold" : "text-muted-grey"
                      )}
                    >
                      {opt.hint}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-border-light">
              <button
                type="button"
                onClick={() => (step === 0 ? setStarted(false) : setStep((s) => s - 1))}
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-muted-grey hover:text-luxury-black cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="btn-luxury btn-luxury-dark h-11 px-7 text-xs uppercase tracking-[0.16em] font-medium inline-flex items-center gap-2 rounded-[2px] cursor-pointer"
              >
                <span>{step === STEP_CONFIG.length - 1 ? "Reveal Recommendations" : "Next Question"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="results"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-7"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border-light pb-5">
              <div>
                <p className="text-[11px] uppercase tracking-[0.22em] text-dark-gold">
                  Curated For Your Profile
                </p>
                <h3 className="font-serif text-3xl sm:text-4xl text-luxury-black mt-1">
                  Your Three <em className="italic text-dark-gold">Signature</em> Matches
                </h3>
                <p className="text-xs text-muted-grey mt-1">
                  Rule-based style suggestions — confirm final suitability with your stylist during consultation.
                </p>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-muted-grey hover:text-luxury-black cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retake Quiz</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {results.map((style, idx) => {
                const saved = isLookSaved(style.id);
                return (
                  <article
                    key={style.id}
                    className="border border-border-light bg-ivory flex flex-col overflow-hidden"
                  >
                    <div className="relative aspect-[3/4] overflow-hidden">
                      <Image
                        src={style.image}
                        alt={style.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 320px"
                        className="object-cover object-top"
                      />
                      <span className="absolute top-3 left-3 bg-luxury-black/85 text-gold text-[10px] uppercase tracking-[0.18em] px-2.5 py-1">
                        Match 0{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleSavedLook(style.id)}
                        aria-label={saved ? "Remove from saved looks" : "Save look"}
                        className="absolute top-3 right-3 w-9 h-9 bg-warm-white/95 flex items-center justify-center border border-border-light cursor-pointer"
                      >
                        <Heart
                          className={cn(
                            "w-4 h-4 transition-colors",
                            saved ? "fill-dark-gold text-dark-gold" : "text-luxury-black"
                          )}
                        />
                      </button>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-2.5">
                        <h4 className="font-serif text-2xl text-luxury-black">{style.name}</h4>
                        <p className="text-xs text-muted-grey leading-relaxed">{style.whyItSuits}</p>
                        <div className="pt-2 border-t border-border-light space-y-1 text-[11.5px] text-luxury-black">
                          <p><span className="text-muted-grey">Maintenance:</span> {style.maintenance} · {style.maintenanceInterval}</p>
                          <p><span className="text-muted-grey">Styling Time:</span> {style.stylingTimeLabel}</p>
                          <p><span className="text-muted-grey">Product:</span> {style.productCategory}</p>
                          <p><span className="text-muted-grey">Suggested Service:</span> {style.suggestedServiceName} ({formatINR(style.estimatedPrice)})</p>
                        </div>
                      </div>

                      <div className="space-y-2 pt-2">
                        <button
                          type="button"
                          onClick={() =>
                            openBooking({
                              serviceIds: [style.suggestedServiceId],
                              lookRef: { id: style.id, name: style.name },
                              step: 1,
                            })
                          }
                          className="btn-luxury btn-luxury-dark w-full h-10 text-[11px] uppercase tracking-[0.16em] font-medium rounded-[2px] cursor-pointer"
                        >
                          <span>Book This Look</span>
                        </button>
                        <a
                          href={buildWhatsAppUrl(
                            buildQuickWhatsAppMessage("hairstyle", { lookName: style.name })
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full h-9 text-[11px] uppercase tracking-[0.14em] text-dark-gold hover:text-luxury-black inline-flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Share on WhatsApp</span>
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
