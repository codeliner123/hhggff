import { useCallback, useEffect, useState } from "react";
import { loadTeam, saveTeam } from "../store/storage";

export default function useTeam() {
  const [team, setTeam] = useState(() => {
    const t = loadTeam();
    return Array.isArray(t) ? t : [];
  });

  useEffect(() => {
    saveTeam(team);
  }, [team]);

  const addMember = useCallback((member) => {
    const name = String(member?.name || "").trim();
    const email = String(member?.email || "").trim();
    const role = String(member?.role || "").trim();
    if (!name) throw new Error("Name is required");
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Valid email is required");
    const m = { id: String(Date.now()), name, email, role };
    setTeam((prev) => [...(Array.isArray(prev) ? prev : []), m]);
    return m;
  }, []);

  const deleteMember = useCallback((id) => {
    setTeam((prev) => (Array.isArray(prev) ? prev.filter((m) => m.id !== id) : []));
  }, []);

  return { team, addMember, deleteMember };
}

