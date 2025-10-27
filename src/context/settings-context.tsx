
"use client"

import * as React from "react";

export type ExportFormat = "csv" | "xlsx" | "pdf" | "docx";

export type AppSettings = {
  targetCountry: string;
  defaultExportFormat: ExportFormat;
};

export type SettingsContextType = {
  settings: AppSettings;
  setSetting: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void;
  clearSettings: () => void;
};

const defaultSettings: AppSettings = {
  targetCountry: "global",
  defaultExportFormat: "csv",
};

const LOCAL_STORAGE_KEY = 'app-settings';

export const SettingsContext = React.createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = React.useState<AppSettings>(defaultSettings);
  const [isInitialized, setIsInitialized] = React.useState(false);

  React.useEffect(() => {
    try {
      const storedSettings = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (storedSettings) {
        setSettings(JSON.parse(storedSettings));
      }
    } catch (error) {
      console.error("Failed to load settings from local storage", error);
    }
    setIsInitialized(true);
  }, []);

  React.useEffect(() => {
    if (isInitialized) {
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(settings));
      } catch (error) {
        console.error("Failed to save settings to local storage", error);
      }
    }
  }, [settings, isInitialized]);


  const setSetting = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    setSettings((prevSettings) => ({
      ...prevSettings,
      [key]: value,
    }));
  };

  const clearSettings = () => {
    try {
      localStorage.removeItem(LOCAL_STORAGE_KEY);
      setSettings(defaultSettings);
    } catch (error) {
      console.error("Failed to clear settings from local storage", error);
    }
  };

  const value = {
    settings,
    setSetting,
    clearSettings
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

export const useSettings = (): SettingsContextType => {
  const context = React.useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
