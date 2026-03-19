import { useCallback, useEffect, useState } from "react";
import { loadSettings, saveSettings } from "../store/storage";

export default function useSettings() {
  const [settings, setSettings] = useState(() => {
    const s = loadSettings();
    return {
      emailjsPublicKey: String(s?.emailjsPublicKey || ""),
      emailjsServiceId: String(s?.emailjsServiceId || ""),
      emailjsTemplateId: String(s?.emailjsTemplateId || ""),
    };
  });

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const updateSettings = useCallback((patch) => {
    setSettings((prev) => ({
      ...prev,
      ...patch,
    }));
  }, []);

  return { settings, updateSettings };
}

