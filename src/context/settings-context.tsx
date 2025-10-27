"use client"

import * as React from "react";
import createPersistedState from 'use-local-storage-state';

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

const useSettingsState = createPersistedState<AppSettings>('app-settings', {
    useTabs: true,
    useAlerts: true
});

const defaultSettings: AppSettings = {
  targetCountry: "",
  defaultExportFormat: "csv",
};

export const SettingsContext = React.createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useSettingsState(defaultSettings);

  const setSetting = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    setSettings((prevSettings) => ({
      ...prevSettings,
      [key]: value,
    }));
  };

  const clearSettings = () => {
    setSettings(defaultSettings);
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
