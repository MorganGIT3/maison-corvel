// Logique commune de l'écran d'entrée (code d'accès, puis choix de l'agent côté agence).
// Chaque design dessine son propre écran autour de ce crochet.
import { useCallback, useEffect, useState } from "react";
import { useSession } from "@/lib/session";
import { verifierCode } from "@/lib/acces";
import { attendre } from "@/demo/flux";
import type { Agent } from "@/lib/types";

export const TOUCHES = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "effacer", "0", "valider"] as const;
export type Touche = (typeof TOUCHES)[number];
/** Le code d'accès fait exactement 4 chiffres : on ne peut pas en saisir davantage. */
export const LONGUEUR_CODE = 4;

export function usePorte(mode: "agence" | "public") {
  const { verifierPin, ouvrir } = useSession();
  const [pin, setPin] = useState("");
  const [etape, setEtape] = useState<"code" | "agents">("code");
  const [agents, setAgents] = useState<Agent[]>([]);
  const [chargement, setChargement] = useState(false);
  const [agentEnCours, setAgentEnCours] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  /** S'incrémente à chaque code refusé : de quoi déclencher une secousse. */
  const [refus, setRefus] = useState(0);
  /** S'incrémente à chaque chiffre tapé : de quoi animer la touche ou l'affichage. */
  const [frappes, setFrappes] = useState(0);

  const valider = useCallback(async () => {
    if (chargement) return;
    if (pin.length < LONGUEUR_CODE) {
      if (pin.length > 0) setErreur("Le code fait 4 chiffres.");
      return;
    }
    setChargement(true);
    setErreur(null);
    try {
      if (mode === "public") {
        const [ok] = await Promise.all([verifierCode(pin), attendre(380)]);
        if (!ok) throw new Error("Code incorrect.");
      } else {
        const liste = await verifierPin(pin);
        setAgents(liste);
        setEtape("agents");
      }
    } catch (e) {
      setErreur((e as Error).message || "Code incorrect.");
      setPin("");
      setRefus((n) => n + 1);
    } finally {
      setChargement(false);
    }
  }, [pin, chargement, mode, verifierPin]);

  const toucher = useCallback(
    (t: Touche) => {
      if (t === "effacer") return setPin((p) => p.slice(0, -1));
      if (t === "valider") return void valider();
      setErreur(null);
      setFrappes((n) => n + 1);
      setPin((p) => (p.length >= LONGUEUR_CODE ? p : p + t));
    },
    [valider],
  );

  useEffect(() => {
    if (etape !== "code") return;
    const clavier = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      // Clavier AZERTY : sans Maj, la rangée du haut tape « à & é " ' ( - è _ ç ».
      // On lit donc la touche physique (Digit0…Digit9, Numpad0…Numpad9) en plus du caractère.
      const chiffre = /^(?:Digit|Numpad)(\d)$/.exec(e.code)?.[1] ?? (/^[0-9]$/.test(e.key) ? e.key : null);
      if (chiffre) {
        e.preventDefault();
        toucher(chiffre as Touche);
      } else if (e.key === "Backspace") {
        e.preventDefault();
        toucher("effacer");
      } else if (e.key === "Enter") {
        // sinon Entrée « clique » aussi la touche du pavé qui a le focus et ajoute un chiffre
        e.preventDefault();
        toucher("valider");
      }
    };
    window.addEventListener("keydown", clavier);
    return () => window.removeEventListener("keydown", clavier);
  }, [etape, toucher]);

  const choisir = useCallback(
    async (a: Agent) => {
      setAgentEnCours(a.id);
      setErreur(null);
      try {
        await ouvrir(a);
      } catch (e) {
        setErreur((e as Error).message);
        setAgentEnCours(null);
      }
    },
    [ouvrir],
  );

  const retour = useCallback(() => {
    setEtape("code");
    setPin("");
    setErreur(null);
  }, []);

  return { pin, etape, agents, chargement, agentEnCours, erreur, refus, frappes, toucher, choisir, retour, pret: pin.length === LONGUEUR_CODE };
}
