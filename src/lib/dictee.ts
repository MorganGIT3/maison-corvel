// Dictée vocale : la vraie (Web Speech API, fr-FR) quand le navigateur la permet,
// sinon une dictée simulée qui « entend » un texte de démonstration mot à mot.
// En réglage « Dictée simulée », on peut filmer sans parler au téléphone.
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

type Reco = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
};

function constructeur(): (new () => Reco) | null {
  const w = window as unknown as { SpeechRecognition?: new () => Reco; webkitSpeechRecognition?: new () => Reco };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

// ── Préférence « dictée simulée » (propre à l'appareil) ──
const CLE = "corvel.dictee-simulee";
const abonnes = new Set<() => void>();
function lirePreference(): boolean {
  try {
    return localStorage.getItem(CLE) === "1";
  } catch {
    return false;
  }
}
export function definirDicteeSimulee(actif: boolean) {
  try {
    localStorage.setItem(CLE, actif ? "1" : "0");
  } catch {
    /* navigation privée : la préférence vit le temps de la session */
  }
  abonnes.forEach((f) => f());
}
export function useDicteeSimulee(): boolean {
  return useSyncExternalStore(
    (f) => {
      abonnes.add(f);
      return () => abonnes.delete(f);
    },
    lirePreference,
    () => false,
  );
}

// Erreurs pour lesquelles on bascule sans bruit sur la dictée simulée.
const BASCULE = new Set(["not-allowed", "service-not-allowed", "audio-capture", "network", "language-not-supported"]);

export function useDictee(initial = "", secours = "") {
  const [texte, setTexte] = useState(initial);
  const [provisoire, setProvisoire] = useState("");
  const [ecoute, setEcoute] = useState(false);
  const [erreur, setErreur] = useState("");
  const reco = useRef<Reco | null>(null);
  const minuteurs = useRef<number[]>([]);
  const base = useRef(initial);
  const simulee = useDicteeSimulee();

  const couperSimulation = useCallback(() => {
    minuteurs.current.forEach((t) => window.clearTimeout(t));
    minuteurs.current = [];
  }, []);

  /** Simule une dictée : les mots arrivent par petits groupes, d'abord en gris (provisoires), puis validés. */
  const simuler = useCallback(
    (depart: string) => {
      couperSimulation();
      const mots = secours.split(/\s+/).filter(Boolean);
      if (!mots.length) return;
      base.current = depart ? `${depart.trim()} ` : "";
      setErreur("");
      setEcoute(true);
      let i = 0;
      const plus = (f: () => void, ms: number) => minuteurs.current.push(window.setTimeout(f, ms));
      const pas = () => {
        if (i >= mots.length) {
          plus(() => {
            minuteurs.current = [];
            setProvisoire("");
            setEcoute(false);
          }, 650);
          return;
        }
        const n = Math.min(mots.length - i, 1 + Math.floor(Math.random() * 3));
        const morceau = mots.slice(i, i + n).join(" ");
        setProvisoire(morceau);
        plus(() => {
          i += n;
          setTexte(base.current + mots.slice(0, i).join(" "));
          setProvisoire("");
          const respiration = /[.!?]$/.test(morceau) ? 520 : /,$/.test(morceau) ? 260 : 0;
          plus(pas, 70 + Math.random() * 120 + respiration);
        }, 150 + n * 105);
      };
      plus(pas, 750);
    },
    [secours, couperSimulation],
  );

  const arreter = useCallback(() => {
    if (minuteurs.current.length) {
      couperSimulation();
      setProvisoire("");
      setEcoute(false);
      return;
    }
    reco.current?.stop();
  }, [couperSimulation]);

  const demarrer = useCallback(() => {
    const C = constructeur();
    if (simulee || !C) {
      simuler(texte);
      return;
    }
    couperSimulation();
    setErreur("");
    base.current = texte ? `${texte.trim()} ` : "";
    const depart = texte;
    const r = new C();
    r.lang = "fr-FR";
    r.interimResults = true;
    r.continuous = true;
    r.onresult = (e) => {
      let final = "";
      let inter = "";
      for (let i = 0; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) final += res[0].transcript;
        else inter += res[0].transcript;
      }
      const propre = (s: string) => s.replace(/\s+/g, " ").trimStart();
      setTexte(base.current + propre(final));
      setProvisoire(propre(inter));
    };
    r.onerror = (e) => {
      if (BASCULE.has(e.error)) {
        reco.current = null;
        simuler(depart);
      } else if (e.error !== "no-speech" && e.error !== "aborted") setErreur("La dictée s'est interrompue. Réessayez.");
    };
    r.onend = () => {
      if (reco.current !== r) return;
      setEcoute(false);
      setProvisoire("");
    };
    reco.current = r;
    try {
      r.start();
      setEcoute(true);
    } catch {
      reco.current = null;
      simuler(depart);
    }
  }, [texte, simulee, simuler, couperSimulation]);

  useEffect(
    () => () => {
      reco.current?.abort();
      minuteurs.current.forEach((t) => window.clearTimeout(t));
    },
    [],
  );

  return { texte, setTexte, provisoire, ecoute, demarrer, arreter, disponible: true, simulee, erreur };
}
