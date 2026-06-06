"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Flame,
  Sparkles,
  Upload,
  Globe,
  FileText,
  Trash2,
  Gauge,
  Lightbulb,
  Code,
  Hammer,
  HelpCircle,
  AlertTriangle,
  CheckCircle,
  User,
  Layers,
  ArrowRight,
  History,
  TrendingDown,
  Quote,
  Zap,
  RefreshCw,
  Copy,
  Check,
  Search,
  Keyboard,
} from "lucide-react";

import { ScoreDial } from "@/components/ScoreDial";
import { PersonaCard } from "@/components/PersonaCard";
import { IntensityCard } from "@/components/IntensityCard";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { EmptyState } from "@/components/EmptyState";
import { HistoryItem } from "@/components/HistoryItem";
import { ShareButton } from "@/components/ShareButton";
import { TemplateCard } from "@/components/TemplateCard";
import { SearchInput } from "@/components/SearchInput";

import { RoastResult, Template } from "@/lib/types";
import { PERSONAS, INTENSITIES, TEMPLATES } from "@/lib/constants";

// Form validation
interface FormErrors {
  url?: string;
  description?: string;
  image?: string;
}

function validateForm(
  url: string,
  description: string,
  image: string | null
): FormErrors {
  const errors: FormErrors = {};

  if (url && !url.match(/^https?:\/\/.+/)) {
    errors.url = "Please enter a valid URL starting with http:// or https://";
  }

  if (description && description.length > 1000) {
    errors.description = "Description must be less than 1000 characters";
  }

  if (image) {
    const sizeInMB = (image.length * 3) / 4 / (1024 * 1024);
    if (sizeInMB > 8) {
      errors.image = "Image file size must be less than 8MB";
    }
  }

  return errors;
}

export default function Home() {
  // Navigation tabs / state
  const [url, setUrl] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [intensity, setIntensity] = useState("welldone");
  const [persona, setPersona] = useState("designer");

  // App logic state
  const [loading, setLoading] = useState(false);
  const [errorString, setErrorString] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [result, setResult] = useState<RoastResult | null>(null);
  const [history, setHistory] = useState<RoastResult[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("website_roast_history");
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error("LocalStorage history error:", e);
        }
      }
    }
    return [];
  });
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<
    "rant" | "critique" | "actionable" | "tailwind"
  >("rant");
  const [dragActive, setDragActive] = useState(false);
  const [historySearch, setHistorySearch] = useState("");
  const [showKeyboardShortcuts, setShowKeyboardShortcuts] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Save to history helper
  const saveToHistory = useCallback(
    (newRoast: RoastResult) => {
      const updated = [
        newRoast,
        ...history.filter((h) => h.id !== newRoast.id),
      ].slice(0, 15);
      setHistory(updated);
      localStorage.setItem("website_roast_history", JSON.stringify(updated));
    },
    [history]
  );

  // Remove from history helper
  const deleteHistoryItem = useCallback(
    (id: string, e: React.MouseEvent) => {
      e.stopPropagation();
      const updated = history.filter((h) => h.id !== id);
      setHistory(updated);
      localStorage.setItem("website_roast_history", JSON.stringify(updated));
      if (result && result.id === id) {
        setResult(null);
      }
    },
    [history, result]
  );

  // Convert File to Base64 Image
  const handleImageFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) {
        setFormErrors((prev) => ({
          ...prev,
          image: "Please upload an image file (PNG, JPG, WebP) of your website mockup.",
        }));
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setFormErrors((prev) => ({ ...prev, image: undefined }));
      };
      reader.readAsDataURL(file);
    },
    []
  );

  // Input Drag Handle
  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleImageFile(e.dataTransfer.files[0]);
      }
    },
    [handleImageFile]
  );

  // Trigger file dialog
  const onFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
        handleImageFile(e.target.files[0]);
      }
    },
    [handleImageFile]
  );

  // Apply template inputs
  const applyTemplate = useCallback((t: Template) => {
    setUrl(t.url);
    setDescription(t.description);
    setIntensity(t.intensity);
    setPersona(t.persona);
    setImage(null);
    setFormErrors({});
    setErrorString(null);
  }, []);

  // Reset inputs
  const resetForm = useCallback(() => {
    setUrl("");
    setDescription("");
    setImage(null);
    setFormErrors({});
    setErrorString(null);
  }, []);

  // Copy code utility
  const copyToClipboard = useCallback((text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  }, []);

  // Submit Roast
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate form
    const errors = validateForm(url, description, image);
    setFormErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    if (!url && !description && !image) {
      setErrorString(
        "Give us something to roast! Enter a URL, write a description, or upload a website screenshot."
      );
      return;
    }

    setLoading(true);
    setErrorString(null);
    setResult(null);

    try {
      const response = await fetch("/api/roast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: url || "Localhost Draft",
          description:
            description ||
            "No description provided. The user trusts their layout can speak for itself.",
          image: image,
          intensity,
          persona,
        }),
      });

      const data = await response.json();

      if (!response.ok || data.error) {
        throw new Error(
          data.error || "Server ran out of roasting fuel. Try again!"
        );
      }

      const completedRoast: RoastResult = {
        ...data,
        id: Math.random().toString(36).slice(2, 9),
        timestamp:
          new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }) +
          " " +
          new Date().toLocaleDateString([], { month: "short", day: "numeric" }),
        url: url || "Screenshot Only",
        description: description || "No description loaded.",
        image,
        intensity,
        persona,
      };

      setResult(completedRoast);
      saveToHistory(completedRoast);
      setActiveTab("rant");

      // Auto scroll down to look at results smoothly
      setTimeout(() => {
        const resElement = document.getElementById(
          "roast-panel-scroll-anchor"
        );
        if (resElement) {
          resElement.scrollIntoView({ behavior: "smooth" });
        }
      }, 300);
    } catch (err: any) {
      setErrorString(
        err?.message ||
          "Something crashed in our roasting server. Make sure your internet is live and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + Enter to submit
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        const form = document.getElementById("roaster-form");
        if (form) {
          form.dispatchEvent(new Event("submit", { cancelable: true }));
        }
      }

      // Escape to close modals
      if (e.key === "Escape") {
        setShowKeyboardShortcuts(false);
      }

      // ? to show keyboard shortcuts
      if (e.key === "?" && !e.metaKey && !e.ctrlKey) {
        const activeElement = document.activeElement;
        if (
          activeElement?.tagName !== "INPUT" &&
          activeElement?.tagName !== "TEXTAREA"
        ) {
          setShowKeyboardShortcuts((prev) => !prev);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Selected persona config
  const currentPersonaData =
    PERSONAS.find((p) => p.id === (result?.persona || persona)) ||
    PERSONAS[0];

  // Filter history
  const filteredHistory = history.filter(
    (h) =>
      h.url.toLowerCase().includes(historySearch.toLowerCase()) ||
      h.description.toLowerCase().includes(historySearch.toLowerCase())
  );

  return (
    <div
      id="website-roaster"
      className="min-h-screen bg-[#08080a] text-slate-100 font-sans selection:bg-amber-500 selection:text-black"
    >
      {/* Decorative gradient overlay */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[400px] bg-gradient-to-b from-orange-950/20 via-transparent to-transparent pointer-events-none filter blur-3xl rounded-full" />

      {/* Header Bar */}
      <header
        id="roast-header"
        className="relative border-b border-slate-900 bg-[#08080a]/80 backdrop-blur-md z-30 sticky top-0"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center shadow-lg shadow-orange-950/20">
              <Flame className="w-5.5 h-5.5 text-[#08080a] fill-current animate-pulse" />
            </div>
            <div>
              <span className="font-sans font-bold tracking-tight text-lg bg-gradient-to-r from-slate-100 to-slate-300 bg-clip-text text-transparent">
                Website Roaster
              </span>
              <p className="font-mono text-[10px] text-orange-500/80 tracking-wider uppercase font-semibold">
                AI UI/UX Critic
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowKeyboardShortcuts(true)}
              className="font-mono text-xs text-slate-500 hover:text-slate-300 bg-slate-950/50 px-3 py-1.5 rounded-lg border border-slate-900 transition-colors hidden sm:flex items-center gap-1.5"
              aria-label="Keyboard shortcuts"
            >
              <Keyboard className="w-3 h-3" />
              <span className="hidden md:inline">Shortcuts</span>
            </button>
            <span className="font-mono text-xs text-slate-500 bg-slate-950/50 px-3 py-1.5 rounded-lg border border-slate-900">
              v1.1.0
            </span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main
        id="main-content"
        className="relative max-w-6xl mx-auto px-4 sm:px-6 py-8 z-20"
      >
        {/* Intro Hero Box */}
        <section id="hero" className="mb-12 text-center max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/15 text-orange-400 text-xs font-semibold uppercase tracking-wider mb-5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Instant Multimodal Layout Roasts
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-100 leading-tight"
          >
            Your UI is{" "}
            <span className="bg-gradient-to-r from-orange-500 via-amber-400 to-amber-500 bg-clip-text text-transparent underline decoration-orange-500/30">
              not ready
            </span>{" "}
            for prime time.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mt-4 text-slate-400 text-base sm:text-lg max-w-2xl mx-auto font-sans font-medium"
          >
            Upload a screenshot, paste your dev link, choose a witty AI
            persona, and get a brutal yet surprisingly constructive layout
            critique in seconds.
          </motion.p>
        </section>

        {/* Dashboard Grid */}
        <div
          id="roast-dashboard"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          {/* LEFT: Config Panel (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Template shortcuts */}
            <div
              id="template-shortcuts"
              className="bg-[#0e0f12] rounded-2xl border border-slate-900 p-5 shadow-sm"
            >
              <span className="font-mono text-xs uppercase tracking-wider text-slate-400 font-semibold flex items-center gap-2 mb-3">
                <Layers className="w-3.5 h-3.5 text-orange-500" />
                Or Try with a classic design cliché:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {TEMPLATES.map((t, idx) => (
                  <TemplateCard
                    key={idx}
                    template={t}
                    onSelect={applyTemplate}
                  />
                ))}
              </div>
            </div>

            {/* Main Form */}
            <form
              id="roaster-form"
              onSubmit={handleSubmit}
              className="bg-[#0e0f12] rounded-2xl border border-slate-900 p-6 space-y-6 shadow-md relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-2 h-full bg-gradient-to-b from-orange-500 to-amber-500" />

              <div className="flex items-center justify-between">
                <h2 className="font-sans font-semibold text-lg text-slate-100 flex items-center gap-2">
                  <Flame className="w-5 h-5 text-orange-500" />
                  Configure Roast Settings
                </h2>
                <button
                  type="button"
                  onClick={resetForm}
                  className="font-mono text-xs text-slate-500 hover:text-slate-300 transition-colors flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" />
                  Clear Form
                </button>
              </div>

              {/* URL & Description inputs */}
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="url-input"
                    className="block font-mono text-xs text-slate-400 uppercase tracking-wider font-semibold mb-2 flex items-center gap-1.5"
                  >
                    <Globe className="w-3.5 h-3.5 text-slate-500" />
                    Website URL{" "}
                    <span className="text-slate-600 font-normal">
                      (Optional)
                    </span>
                  </label>
                  <input
                    id="url-input"
                    type="text"
                    placeholder="e.g. https://my-amazing-unicorn-project.vercel.app"
                    value={url}
                    onChange={(e) => {
                      setUrl(e.target.value);
                      setFormErrors((prev) => ({ ...prev, url: undefined }));
                    }}
                    className={`w-full bg-[#050506]/90 border rounded-xl px-4 py-3 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-amber-500/50 transition-colors font-mono ${
                      formErrors.url
                        ? "border-red-500/50"
                        : "border-slate-800"
                    }`}
                    aria-invalid={!!formErrors.url}
                    aria-describedby={formErrors.url ? "url-error" : undefined}
                  />
                  {formErrors.url && (
                    <p
                      id="url-error"
                      className="mt-1.5 text-xs text-red-400 flex items-center gap-1"
                    >
                      <AlertTriangle className="w-3 h-3" />
                      {formErrors.url}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="description-input"
                    className="block font-mono text-xs text-slate-400 uppercase tracking-wider font-semibold mb-2 flex items-center gap-1.5"
                  >
                    <FileText className="w-3.5 h-3.5 text-slate-500" />
                    Audience & Purpose{" "}
                    <span className="text-slate-600 font-normal">
                      (Optional but helps)
                    </span>
                  </label>
                  <textarea
                    id="description-input"
                    rows={3}
                    placeholder="e.g. A personal developer portfolio targeting tech hiring managers. Supposed to look modern and aesthetic."
                    value={description}
                    onChange={(e) => {
                      setDescription(e.target.value);
                      setFormErrors((prev) => ({
                        ...prev,
                        description: undefined,
                      }));
                    }}
                    className={`w-full bg-[#050506]/90 border rounded-xl px-4 py-3 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-amber-500/50 transition-colors resize-none ${
                      formErrors.description
                        ? "border-red-500/50"
                        : "border-slate-800"
                    }`}
                    aria-invalid={!!formErrors.description}
                    aria-describedby={
                      formErrors.description ? "description-error" : undefined
                    }
                  />
                  {formErrors.description && (
                    <p
                      id="description-error"
                      className="mt-1.5 text-xs text-red-400 flex items-center gap-1"
                    >
                      <AlertTriangle className="w-3 h-3" />
                      {formErrors.description}
                    </p>
                  )}
                </div>
              </div>

              {/* Image Drag & Drop Upload */}
              <div id="screenshot-uploader">
                <span className="block font-mono text-xs text-slate-400 uppercase tracking-wider font-semibold mb-2 flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5 text-slate-500" />
                  Website Screenshot{" "}
                  <span className="text-orange-500/80 font-bold">
                    *Recommended for full roast*
                  </span>
                </span>

                <div
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all duration-200 ${
                    dragActive
                      ? "border-amber-500 bg-amber-500/5"
                      : image
                      ? "border-orange-500/30 bg-orange-500/5"
                      : "border-slate-800 bg-[#050506]/70 hover:border-slate-700"
                  } ${formErrors.image ? "border-red-500/50" : ""}`}
                  aria-describedby={
                    formErrors.image ? "image-error" : "image-upload-hint"
                  }
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={onFileChange}
                    aria-label="Upload website screenshot"
                  />

                  {image ? (
                    <div className="space-y-3">
                      <div className="relative inline-block mx-auto max-w-[200px] h-[100px] rounded-lg overflow-hidden border border-orange-500/20 group">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={image}
                          alt="Layout preview"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <Trash2 className="w-5 h-5 text-red-400" />
                        </div>
                      </div>
                      <div className="flex items-center justify-center gap-2">
                        <span className="font-mono text-xs text-green-400 bg-green-950/20 px-2 py-1 rounded">
                          ✓ Screenshot Loaded
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setImage(null);
                            setFormErrors((prev) => ({
                              ...prev,
                              image: undefined,
                            }));
                          }}
                          className="font-mono text-xs text-slate-400 hover:text-red-400 transition-colors underline"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <div className="w-10 h-10 rounded-full bg-slate-900/60 flex items-center justify-center mx-auto text-slate-400">
                        <Upload className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-sans font-semibold text-sm text-slate-300">
                          Drag and drop screenshot here, or{" "}
                          <span className="text-amber-500">browse</span>
                        </p>
                        <p
                          id="image-upload-hint"
                          className="font-mono text-[10px] text-slate-500 mt-1"
                        >
                          PNG, JPG, WebP (Max 8MB File Size)
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {formErrors.image && (
                  <p
                    id="image-error"
                    className="mt-1.5 text-xs text-red-400 flex items-center gap-1"
                  >
                    <AlertTriangle className="w-3 h-3" />
                    {formErrors.image}
                  </p>
                )}
              </div>

              {/* Persona Selector */}
              <div id="persona-selector">
                <span className="block font-mono text-xs text-slate-400 uppercase tracking-wider font-semibold mb-3 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-slate-500" />
                  Select Roast Persona
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {PERSONAS.map((p) => (
                    <PersonaCard
                      key={p.id}
                      persona={p}
                      isSelected={persona === p.id}
                      onSelect={setPersona}
                    />
                  ))}
                </div>
              </div>

              {/* Intensity Selector */}
              <div id="heat-settings">
                <span className="block font-mono text-xs text-slate-400 uppercase tracking-wider font-semibold mb-3 flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-orange-500" />
                  Roast Intensity
                </span>
                <div className="space-y-2">
                  {INTENSITIES.map((item) => (
                    <IntensityCard
                      key={item.id}
                      intensity={item}
                      isSelected={intensity === item.id}
                      onSelect={setIntensity}
                    />
                  ))}
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full relative group bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 text-black font-sans font-bold text-sm tracking-wide uppercase py-4 rounded-xl shadow-lg transition-all duration-200 active:scale-[0.99] hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 z-10 overflow-hidden"
                >
                  {loading ? (
                    <>
                      <Flame className="w-5 h-5 text-black animate-spin" />
                      Roasting Website Layout...
                    </>
                  ) : (
                    <>
                      <Flame className="w-5 h-5 text-black fill-current" />
                      Roast My Website!
                    </>
                  )}
                  <div className="absolute inset-0 w-full h-full bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-out pointer-events-none" />
                </button>
                <p className="mt-2 text-center text-[10px] text-slate-600 font-mono">
                  Press ⌘+Enter to submit
                </p>
              </div>

              {/* Error Display */}
              <AnimatePresence>
                {errorString && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="p-3.5 bg-red-950/20 border border-red-900/30 rounded-xl flex items-start gap-2.5 text-red-300 text-xs leading-relaxed"
                    role="alert"
                  >
                    <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                    <span>{errorString}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
          </div>

          {/* RIGHT: History & Quick Instructions (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Past Roasts History (Local Storage) */}
            <div
              id="roast-history"
              className="bg-[#0e0f12] rounded-2xl border border-slate-900 p-5 shadow-sm"
            >
              <span className="font-mono text-xs uppercase tracking-wider text-slate-400 font-semibold flex items-center justify-between mb-4">
                <span className="flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5 text-orange-500" />
                  Your Past Roasts ({filteredHistory.length})
                </span>
                {history.length > 0 && (
                  <span className="text-[10px] text-slate-600">
                    click to load
                  </span>
                )}
              </span>

              {history.length > 3 && (
                <div className="mb-3">
                  <SearchInput
                    value={historySearch}
                    onChange={setHistorySearch}
                    placeholder="Search history..."
                  />
                </div>
              )}

              {history.length === 0 ? (
                <div className="text-center py-8 text-slate-600">
                  <span className="text-2xl block mb-2">🐾</span>
                  <p className="font-sans text-xs">
                    No roasts conducted yet. Your designs are safe... for now.
                  </p>
                </div>
              ) : filteredHistory.length === 0 ? (
                <div className="text-center py-8 text-slate-600">
                  <span className="text-2xl block mb-2">🔍</span>
                  <p className="font-sans text-xs">
                    No matching roasts found. Try a different search term.
                  </p>
                </div>
              ) : (
                <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
                  {filteredHistory.map((h) => {
                    const hPersona =
                      PERSONAS.find((p) => p.id === h.persona) || PERSONAS[0];
                    return (
                      <HistoryItem
                        key={h.id}
                        item={h}
                        persona={hPersona}
                        isSelected={result?.id === h.id}
                        onSelect={(item) => {
                          setResult(item);
                          setActiveTab("rant");
                          setTimeout(() => {
                            document
                              .getElementById("roast-panel-scroll-anchor")
                              ?.scrollIntoView({ behavior: "smooth" });
                          }, 100);
                        }}
                        onDelete={deleteHistoryItem}
                      />
                    );
                  })}
                </div>
              )}
            </div>

            {/* Design Ethics Box */}
            <div
              id="ethics"
              className="bg-[#0e0f12] rounded-2xl border border-slate-900 p-5 space-y-4"
            >
              <span className="font-mono text-xs uppercase tracking-wider text-slate-400 font-semibold flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                Why Website Roaster?
              </span>
              <p className="font-sans text-xs text-slate-400 leading-relaxed">
                Good design builds trust, leads your user naturally down the
                page, and keeps them engaged. Terrible design, however, makes
                for hilarious comedy.
              </p>
              <div className="space-y-2.5 text-xs">
                <div className="flex gap-2">
                  <CheckCircle className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                  <span className="text-slate-300">
                    <strong>Constructive Guidance</strong> Behind every sharp
                    insult lies high-fidelity analysis of standard usability
                    guidelines.
                  </span>
                </div>
                <div className="flex gap-2">
                  <CheckCircle className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                  <span className="text-slate-300">
                    <strong>Multimodal Analysis</strong> Gemini reviews
                    alignment, layout, copywriting tone, and color directly
                    from uploaded images.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Results Sections */}
        <div id="roast-panel-scroll-anchor" className="pt-8">
          <AnimatePresence mode="wait">
            {/* Loading state visual indicator */}
            {loading && <LoadingSpinner key="loading-panel" />}

            {/* Results Output Component */}
            {result && !loading && (
              <motion.div
                key="results-panel"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="my-10 space-y-8"
              >
                {/* Hero Header Score Card */}
                <div className="bg-slate-950 rounded-3xl border border-slate-900 p-6 sm:p-8 relative overflow-hidden shadow-2xl">
                  {/* Persona visual sticker */}
                  <div className="absolute -right-10 -top-10 w-44 h-44 bg-gradient-to-br from-orange-500/10 to-red-500/5 filter blur-2xl rounded-full" />

                  <div className="absolute top-0 right-0 p-4 font-mono text-[10px] text-slate-600 flex items-center gap-1.5">
                    <User className="w-3 h-3" />
                    Critic: {currentPersonaData.name} ({result.intensity})
                  </div>

                  {/* Share button */}
                  <div className="absolute top-4 left-4">
                    <ShareButton result={result} />
                  </div>

                  <div className="flex flex-col md:flex-row items-center md:items-start gap-8 relative z-10 mt-8 md:mt-0">
                    {/* Score Dial */}
                    <div className="shrink-0">
                      <ScoreDial score={result.overallScore} />
                    </div>

                    {/* Headline and Rant */}
                    <div className="flex-1 text-center md:text-left space-y-4">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-orange-500/5 border border-orange-500/10 text-orange-400 font-mono text-xs">
                        <Quote className="w-3 h-3 fill-current" />
                        The Critic Verdict
                      </div>

                      <h2 className="font-sans font-black text-2xl sm:text-3xl text-slate-100 leading-tight">
                        &ldquo;{result.wittyOneLiner}&rdquo;
                      </h2>

                      <p className="font-sans italic text-slate-400 text-sm leading-relaxed border-l-2 border-slate-800 pl-4 py-1">
                        {result.critiqueIntro}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Interactive Roast Content Tabs */}
                <div className="bg-[#0e0f12] rounded-3xl border border-slate-900 overflow-hidden shadow-lg">
                  {/* Tabs List */}
                  <div className="flex border-b border-slate-900 bg-slate-950/60 p-1.5 overflow-x-auto">
                    <button
                      type="button"
                      onClick={() => setActiveTab("rant")}
                      className={`flex-1 sm:flex-none justify-center font-mono text-xs font-bold uppercase py-3.5 px-6 rounded-xl flex items-center gap-2 transition-all duration-200 ${
                        activeTab === "rant"
                          ? "bg-[#0e0f12] text-amber-400 font-extrabold border border-slate-900"
                          : "text-slate-500 hover:text-slate-300"
                      }`}
                    >
                      <User className="w-4 h-4" />
                      The Rant
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("critique")}
                      className={`flex-1 sm:flex-none justify-center font-mono text-xs font-bold uppercase py-3.5 px-6 rounded-xl flex items-center gap-2 transition-all duration-200 ${
                        activeTab === "critique"
                          ? "bg-[#0e0f12] text-amber-400 font-extrabold border border-slate-900"
                          : "text-slate-500 hover:text-slate-300"
                      }`}
                    >
                      <AlertTriangle className="w-4 h-4" />
                      Visual Heuristics ({result.categorisedCritiques.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("actionable")}
                      className={`flex-1 sm:flex-none justify-center font-mono text-xs font-bold uppercase py-3.5 px-6 rounded-xl flex items-center gap-2 transition-all duration-200 ${
                        activeTab === "actionable"
                          ? "bg-[#0e0f12] text-amber-400 font-extrabold border border-slate-900"
                          : "text-slate-500 hover:text-slate-300"
                      }`}
                    >
                      <Hammer className="w-4 h-4" />
                      Action plan ({result.actionablePlan.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("tailwind")}
                      className={`flex-1 sm:flex-none justify-center font-mono text-xs font-bold uppercase py-3.5 px-6 rounded-xl flex items-center gap-2 transition-all duration-200 ${
                        activeTab === "tailwind"
                          ? "bg-[#0e0f12] text-amber-400 font-extrabold border border-slate-900"
                          : "text-slate-500 hover:text-slate-300"
                      }`}
                    >
                      <Code className="w-4 h-4" />
                      Tailwind Fixes
                    </button>
                  </div>

                  {/* Tab Panels with animations */}
                  <div className="p-6 sm:p-8 min-h-[250px]">
                    <AnimatePresence mode="wait">
                      {/* TAB 1: RANT */}
                      {activeTab === "rant" && (
                        <motion.div
                          key="panel-rant"
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -5 }}
                          className="space-y-6"
                        >
                          <div className="flex gap-4 items-start bg-slate-950/40 border border-slate-900 p-5 rounded-2xl relative">
                            <span className="text-4xl select-none leading-none mt-1 shrink-0 bg-slate-900 w-14 h-14 rounded-full flex items-center justify-center border border-slate-800">
                              {currentPersonaData.icon}
                            </span>
                            <div className="space-y-3.5">
                              <span className="font-mono text-xs text-amber-500 font-bold block">
                                {currentPersonaData.name} writes:
                              </span>
                              <div className="font-sans text-sm text-slate-300 leading-relaxed space-y-4 prose prose-invert max-w-none">
                                {result.criticalRant
                                  .split("\n\n")
                                  .map((para, pIdx) => (
                                    <p key={pIdx}>{para}</p>
                                  ))}
                              </div>
                            </div>
                          </div>

                          {/* Extra funny disclaimer sticker */}
                          <div className="bg-slate-950 border border-slate-900/60 p-4 rounded-xl flex gap-3 text-[11px] text-slate-500 italic mt-4">
                            <span className="text-lg">🛎️</span>
                            <span>
                              &ldquo;Constructive guidance follows in the
                              subsequent sections of your report. Tap on the
                              other menus to explore precise pixel updates,
                              typography templates, and code ideas.&rdquo;
                            </span>
                          </div>
                        </motion.div>
                      )}

                      {/* TAB 2: CATEGORISED HEURISTICS */}
                      {activeTab === "critique" && (
                        <motion.div
                          key="panel-critique"
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -5 }}
                          className="space-y-4"
                        >
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {result.categorisedCritiques.map((crit, cIdx) => {
                              const sevBadge =
                                crit.severity === "critical"
                                  ? "bg-red-950/30 text-red-400 border-red-900/30 font-bold"
                                  : crit.severity === "medium"
                                  ? "bg-amber-950/20 text-amber-400 border-amber-900/20"
                                  : "bg-blue-950/20 text-blue-400 border-blue-900/15";

                              return (
                                <div
                                  key={cIdx}
                                  className="p-5 rounded-2xl bg-slate-950/40 border border-slate-900 flex flex-col justify-between hover:border-slate-800 transition-colors"
                                >
                                  <div>
                                    <div className="flex items-center justify-between gap-2 mb-3.5">
                                      <span className="font-mono text-[10px] uppercase font-semibold text-slate-400 tracking-wider bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-lg">
                                        {crit.category}
                                      </span>
                                      <span
                                        className={`font-mono text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-md border ${sevBadge}`}
                                      >
                                        {crit.severity}
                                      </span>
                                    </div>

                                    <h4 className="font-sans font-bold text-sm text-slate-100 flex items-center gap-1.5 leading-snug">
                                      <AlertTriangle className="w-4 h-4 text-orange-500 shrink-0" />
                                      {crit.bulletPoint}
                                    </h4>

                                    <p className="font-sans text-xs text-slate-400 leading-relaxed mt-2.5">
                                      {crit.explanation}
                                    </p>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}

                      {/* TAB 3: ACTION PLANS */}
                      {activeTab === "actionable" && (
                        <motion.div
                          key="panel-actionable"
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -5 }}
                          className="space-y-4"
                        >
                          <div className="border border-slate-900 bg-slate-950/40 rounded-2xl p-4 mb-4 flex gap-3 text-xs text-amber-400 font-sans">
                            <Lightbulb className="w-5 h-5 text-amber-500 shrink-0" />
                            <span>
                              <strong>Layout Diagnosis Done!</strong> We
                              extracted standard design heuristics and organized
                              a simple roadmap to fix these interface
                              shortcomings.
                            </span>
                          </div>

                          <div className="space-y-3">
                            {result.actionablePlan.map((action, aIdx) => {
                              const difficultyColor =
                                action.difficulty === "quick-fix"
                                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                  : action.difficulty === "medium-effort"
                                  ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                                  : "bg-indigo-500/10 text-indigo-400 border-indigo-500/20";

                              return (
                                <div
                                  key={aIdx}
                                  className="p-5 rounded-2xl bg-slate-950/20 border border-slate-900 hover:bg-slate-950/40 hover:border-slate-800 transition-colors flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between"
                                >
                                  <div className="space-y-1">
                                    <h4 className="font-sans font-bold text-sm text-slate-200 flex items-center gap-2">
                                      <span className="w-6 h-6 rounded-full bg-slate-900 border border-slate-800 text-slate-400 flex items-center justify-center font-mono text-[10px]">
                                        {aIdx + 1}
                                      </span>
                                      {action.step}
                                    </h4>
                                    <p className="font-sans text-xs text-slate-400 leading-relaxed pl-8">
                                      {action.details}
                                    </p>
                                  </div>

                                  <span
                                    className={`font-mono text-[9px] uppercase tracking-wider px-2.5 py-1 rounded-full border shrink-0 text-center self-end sm:self-center ${difficultyColor}`}
                                  >
                                    {action.difficulty}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}

                      {/* TAB 4: TAILWIND TIPS AND UTILITIES */}
                      {activeTab === "tailwind" && (
                        <motion.div
                          key="panel-tailwind"
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -5 }}
                          className="space-y-4"
                        >
                          <p className="font-sans text-xs text-slate-400 mb-2">
                            Quick tailwind layouts and typography presets from
                            your critic to save you from writing raw CSS
                            horrors:
                          </p>

                          <div className="grid grid-cols-1 gap-3">
                            {result.tailwindsInsults.map((tInsult, tIdx) => (
                              <div
                                key={tIdx}
                                className="bg-slate-950 border border-slate-900 rounded-xl p-4 overflow-hidden relative group/code"
                              >
                                <div className="flex justify-between items-center bg-slate-900/60 p-2 px-3 rounded-lg border border-slate-800 mb-2">
                                  <span className="font-mono text-[10px] text-orange-400/80 font-bold uppercase tracking-wider">
                                    Aesthetic Guideline #{tIdx + 1}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      copyToClipboard(tInsult, tIdx)
                                    }
                                    className="font-mono text-[10px] text-slate-500 hover:text-slate-300 transition-colors flex items-center gap-1 bg-[#050506] px-2 py-1 rounded border border-slate-800"
                                  >
                                    {copiedIndex === tIdx ? (
                                      <>
                                        <Check className="w-3 h-3 text-emerald-400" />
                                        Copied!
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="w-3 h-3" />
                                        Copy Code
                                      </>
                                    )}
                                  </button>
                                </div>

                                <pre className="font-mono text-xs text-slate-300 overflow-x-auto whitespace-pre-wrap leading-relaxed py-1">
                                  <code>{tInsult}</code>
                                </pre>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Empty Screen Visualizer */}
            {!result && !loading && <EmptyState key="empty-state" />}
          </AnimatePresence>
        </div>
      </main>

      {/* Aesthetic Footer */}
      <footer
        id="roast-footer"
        className="border-t border-slate-950 bg-[#060608] mt-20 py-8 relative z-20"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-mono text-[11px] text-slate-500">
            © 2026 Website Roaster. Built with Gemini 3.5 Flash and
            server-side Multimodality.
          </p>
          <div className="flex gap-4 font-mono text-[11px] text-slate-600">
            <span>Usability first, comedy second.</span>
          </div>
        </div>
      </footer>

      {/* Keyboard Shortcuts Modal */}
      <AnimatePresence>
        {showKeyboardShortcuts && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
              onClick={() => setShowKeyboardShortcuts(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#0e0f12] border border-slate-800 rounded-2xl p-6 w-[90%] max-w-md z-50 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-sans font-bold text-lg text-slate-100 flex items-center gap-2">
                  <Keyboard className="w-5 h-5 text-orange-500" />
                  Keyboard Shortcuts
                </h3>
                <button
                  type="button"
                  onClick={() => setShowKeyboardShortcuts(false)}
                  className="text-slate-500 hover:text-slate-300 transition-colors"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between py-2 border-b border-slate-800">
                  <span className="text-sm text-slate-300">Submit form</span>
                  <kbd className="font-mono text-xs bg-slate-900 px-2 py-1 rounded border border-slate-800 text-slate-400">
                    ⌘ + Enter
                  </kbd>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-slate-800">
                  <span className="text-sm text-slate-300">
                    Toggle shortcuts
                  </span>
                  <kbd className="font-mono text-xs bg-slate-900 px-2 py-1 rounded border border-slate-800 text-slate-400">
                    ?
                  </kbd>
                </div>
                <div className="flex items-center justify-between py-2">
                  <span className="text-sm text-slate-300">
                    Close modal
                  </span>
                  <kbd className="font-mono text-xs bg-slate-900 px-2 py-1 rounded border border-slate-800 text-slate-400">
                    Esc
                  </kbd>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
