import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { lireEtat } from "@/demo/store";
import { attendre } from "@/demo/flux";
import { verifierCode } from "@/lib/acces";
import type { Agent } from "@/lib/types";

// Espace agence : le code d'accès de l'app (voir lib/acces) ouvre la session, puis l'agent se choisit.
const CLE = "corvel.session";
const DUREE = 12 * 60 * 60 * 1000;

export interface Session {
  agent: Agent;
  expire: number;
}

interface ContexteSession {
  session: Session | null;
  verifierPin(pin: string): Promise<Agent[]>;
  ouvrir(agent: Agent): Promise<void>;
  fermer(): void;
}

const Ctx = createContext<ContexteSession | null>(null);

function lire(): Session | null {
  try {
    const s = JSON.parse(localStorage.getItem(CLE) ?? "null") as Session | null;
    return s && s.expire > Date.now() ? s : null;
  } catch {
    return null;
  }
}

function ecrire(s: Session | null) {
  try {
    if (s) localStorage.setItem(CLE, JSON.stringify(s));
    else localStorage.removeItem(CLE);
  } catch {
    /* navigation privée */
  }
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(() => lire());

  useEffect(() => {
    const t = setInterval(() => setSession(lire()), 60_000);
    return () => clearInterval(t);
  }, []);

  const verifierPin = useCallback(async (pin: string) => {
    const [ok] = await Promise.all([verifierCode(pin), attendre(420)]);
    if (!ok) throw new Error("Code incorrect.");
    return lireEtat().agents;
  }, []);

  const ouvrir = useCallback(async (agent: Agent) => {
    await attendre(380);
    const s = { agent, expire: Date.now() + DUREE };
    ecrire(s);
    setSession(s);
  }, []);

  const fermer = useCallback(() => {
    ecrire(null);
    setSession(null);
  }, []);

  const valeur = useMemo(() => ({ session, verifierPin, ouvrir, fermer }), [session, verifierPin, ouvrir, fermer]);
  return <Ctx.Provider value={valeur}>{children}</Ctx.Provider>;
}

export function useSession() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useSession hors SessionProvider");
  return c;
}

/** Agent connecté (ou Élise par défaut). */
export function useAgent(): Agent {
  const { session } = useSession();
  return session?.agent ?? lireEtat().agents[0];
}
