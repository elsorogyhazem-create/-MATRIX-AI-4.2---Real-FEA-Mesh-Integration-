/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * LanguageContext
 *
 * The centralized, reusable localization mechanism for the whole
 * platform. Any component calls `useLanguage()` to get the current
 * language, a `setLanguage` setter, and a `t(key)` translation function
 * — no component needs its own translation logic or duplicated strings.
 * Adding a new language later means adding one more object to
 * `translations.ts`; no component changes are required.
 */

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { translations, type Language, type TranslationKey } from "./translations";

const STORAGE_KEY = "matrix_language";

interface LanguageApi {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey) => string;
  dir: "ltr" | "rtl";
  /** Locale-aware numeral formatting — DISPLAY LAYER ONLY. Never mutates
   *  the underlying numeric value; only changes how it is rendered
   *  (Western 0-9 digits with English-style separators for "en", or
   *  Arabic-Indic ٠-٩ digits with Arabic-style separators for "ar").
   *  Use this for UI-facing counts/stages/percentages/quantities —
   *  never for technical identifiers (material grades, standards,
   *  serial numbers, file names), which must always stay exactly as
   *  they are regardless of language, per the explicit requirement. */
  formatNumber: (value: number, options?: Intl.NumberFormatOptions) => string;
}

const LanguageContext = createContext<LanguageApi | null>(null);

function getInitialLanguage(): Language {
  if (typeof window === "undefined") return "en";
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return stored === "ar" ? "ar" : "en";
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(getInitialLanguage);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // localStorage unavailable (e.g. private browsing) - language still
      // works for the current session via React state, just won't persist.
    }
  }, []);

  const dir: "ltr" | "rtl" = language === "ar" ? "rtl" : "ltr";

  // Real browser-level RTL: sets the actual document direction, which
  // gives correct native behavior for text flow, form inputs, and
  // scrollbars without needing to hand-mirror every component's layout.
  useEffect(() => {
    document.documentElement.dir = dir;
    document.documentElement.lang = language;
  }, [dir, language]);

  const t = useCallback(
    (key: TranslationKey): string => {
      return translations[language][key] ?? translations.en[key] ?? key;
    },
    [language]
  );

  const formatNumber = useCallback(
    (value: number, options?: Intl.NumberFormatOptions): string => {
      // en-US -> Western 0-9 digits, English-style separators.
      // ar-EG -> Arabic-Indic ٠-٩ digits, Arabic-style separators —
      // "ar-EG" specifically for professional Egyptian engineering
      // presentation, per the explicit requirement (not a generic "ar"
      // locale, which does not reliably default to Arabic-Indic digits
      // in every environment).
      const locale = language === "ar" ? "ar-EG" : "en-US";
      return new Intl.NumberFormat(locale, options).format(value);
    },
    [language]
  );

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, dir, formatNumber }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageApi {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}
