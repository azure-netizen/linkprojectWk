import { createContext, useState, useEffect, useMemo } from "react";
import type { ReactNode } from "react";

interface TranslationContextType {
  language: string;
  setLanguage: (lang: string) => void;
  translations: Record<string, string>;
}

export const TranslationContext = createContext<TranslationContextType | null>(null);

export const TranslationProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguage] = useState(() => {
    const savedLang = localStorage.getItem("appLang");
    if (savedLang) return savedLang;
  
    const browserLang = navigator.language.startsWith("hi") ? "hi" : "en";
    return browserLang;
  });
  const [translations, setTranslations] = useState<Record<string, string>>({});

  useEffect(() => {
    localStorage.setItem("appLang", language);
  }, [language]);

  useEffect(() => {
    const fetchTranslations = async () => {
      try {
        const response = await fetch(`/content/GlobalSetting/${language}.json`, { cache: "no-store" }  );
  
        if (!response.ok) {
          throw new Error("Failed to load translations");
        }
  
        const data = await response.json();
        setTranslations(data);
      } catch (error) {
        console.error("Error loading translations:", error);
      }
    };
  
    fetchTranslations();
  }, [language]);

  const contextValue = useMemo(
    () => ({
      language,
      setLanguage,
      translations,
    }),
    [language, translations]
  );

  return (
    <TranslationContext.Provider value={contextValue}>
      {children}
    </TranslationContext.Provider>
  );
};