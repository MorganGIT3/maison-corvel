import { useState } from "react";
import { motion } from "framer-motion";
import { RotateCcw, Building, Users, ShieldCheck, PenLine, Radar, Smartphone, Check, Scale, Mic } from "lucide-react";
import { toast } from "sonner";
import { useEtat, reinitialiserDemo } from "@/demo/store";
import { majAgence } from "@/demo/actions";
import { ArriveeBien } from "@/components/corvel/ArriveeBien";
import { Carte, EntetePage } from "@/components/corvel/Elements";
import { AvatarInitiales } from "@/components/common/Avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { definirDicteeSimulee, useDicteeSimulee } from "@/lib/dictee";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { elementVariants, listeVariants } from "@/lib/motion";
import type { Agence, Canal } from "@/lib/types";
import { IconeIA } from "@/components/corvel/Elements";

function Section({ icone: Icone, titre, description, children }: { icone: typeof Building; titre: string; description?: string; children: React.ReactNode }) {
  return (
    <motion.section variants={elementVariants}>
      <Carte className="p-5 sm:p-6">
        <div className="mb-5 flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-forest-50 text-forest-700">
            <Icone className="size-5" />
          </span>
          <div>
            <h2 className="text-[21px] leading-tight font-normal text-forest-900">{titre}</h2>
            {description && <p className="mt-0.5 text-[13.5px] text-sand-600">{description}</p>}
          </div>
        </div>
        {children}
      </Carte>
    </motion.section>
  );
}

function Champ({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[12px] font-semibold tracking-[0.08em] text-sand-500 uppercase">{label}</span>
      {children}
    </label>
  );
}

export default function Reglages() {
  const etat = useEtat();
  const [arrivee, setArrivee] = useState(false);
  const [cle, setCle] = useState(0);
  const [raz, setRaz] = useState(false);
  const [agence, setAgence] = useState<Agence>(etat.agence);
  const dicteeSimulee = useDicteeSimulee();

  const enregistrer = (quoi: string) => {
    majAgence((a) => Object.assign(a, agence));
    toast.success(`${quoi} enregistrés`);
  };
  const t = agence.textes_accord;
  const setTextes = (champs: Partial<Agence["textes_accord"]>) => setAgence({ ...agence, textes_accord: { ...t, ...champs } });

  return (
    <div>
      <EntetePage surtitre="Réglages" titre="L'agence et la démo" sousTitre="Coordonnées, équipe, textes d'accord et modèles de messages. Tout ce que voit le client part d'ici." />

      <motion.div variants={listeVariants(0.07)} initial="initial" animate="animate" className="space-y-5">
        {/* Démo */}
        <motion.section variants={elementVariants}>
          <div className="relative overflow-hidden rounded-panneau border border-gold-300/70 bg-gradient-to-br from-gold-50 via-white to-white p-5 shadow-glow sm:p-6">
            <div className="pointer-events-none absolute -top-16 -right-16 size-56 rounded-full bg-gold-300/30 blur-3xl" />
            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="max-w-lg">
                <div className="flex items-center gap-2 text-[11.5px] font-semibold tracking-[0.16em] text-gold-700 uppercase">
                  <IconeIA className="size-3.5" /> Mode démo
                </div>
                <h2 className="mt-1.5 text-[24px] leading-tight font-normal text-forest-900">Faire arriver un nouveau bien</h2>
                <p className="mt-1.5 text-[14.5px] text-sand-700">
                  Un mandat entre dans l'agence : l'IA le compare aussitôt à vos acheteurs, trouve celui à qui il correspond et rédige son message.
                </p>
              </div>
              <Button
                onClick={() => {
                  setCle((k) => k + 1);
                  setArrivee(true);
                }}
                className="h-14 shrink-0 rounded-2xl bg-forest-800 px-6 text-[15.5px] shadow-[0_14px_28px_-14px_rgb(31_58_46/0.9)] hover:bg-forest-700"
              >
                <IconeIA className="size-5 text-gold-300" /> Ajouter un bien (démo)
              </Button>
            </div>
            <label className="c-carte relative mt-5 flex cursor-pointer items-center gap-3 rounded-2xl border border-gold-200/80 bg-white/75 px-4 py-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gold-50 text-gold-800">
                <Mic className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] font-semibold text-forest-900">Dictée simulée</span>
                <span className="block text-[12.5px] leading-snug text-sand-600">Le micro « entend » des notes de visite : filmez sans parler.</span>
              </span>
              <Switch checked={dicteeSimulee} onCheckedChange={definirDicteeSimulee} className="data-[state=checked]:bg-forest-700" />
            </label>
            <div className="relative mt-4 flex flex-wrap items-center gap-2 border-t border-gold-200/70 pt-4">
              <span className="inline-flex items-start gap-1.5 text-[12.5px] text-sand-600">
                <Smartphone className="mt-0.5 size-3.5 shrink-0" /> Sur iPhone : Partager → « Sur l'écran d'accueil » pour filmer en plein écran
              </span>
              <Button variant="ghost" onClick={() => setRaz(true)} className="ml-auto h-9 rounded-xl text-[13px] text-sand-600 hover:text-clay-700">
                <RotateCcw className="size-4" /> Remettre la démo à zéro
              </Button>
            </div>
          </div>
        </motion.section>

        <Section icone={Radar} titre="Recherche automatique" description="Chaque nouveau bien est comparé à tous les acheteurs, toutes les heures, même le dimanche.">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="rounded-2xl bg-forest-50 p-4">
              <div className="flex items-center gap-2 text-[14px] font-semibold text-forest-900">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-forest-500 opacity-60" />
                  <span className="relative inline-flex size-2 rounded-full bg-forest-600" />
                </span>
                Active · toutes les heures, 7 j/7
              </div>
              <p className="mt-1 text-[13px] text-sand-700">Seuls les nouveaux biens sont analysés. Une notification arrive dès qu'un bien colle.</p>
            </div>
            <div>
              <div className="flex items-center justify-between text-[13.5px]">
                <span className="text-sand-700">Préparer un message à partir de</span>
                <span className="font-display text-[20px] text-forest-900 tabular">{agence.seuil_message}/100</span>
              </div>
              <Slider value={[agence.seuil_message]} min={60} max={95} step={1} onValueChange={(v) => setAgence({ ...agence, seuil_message: v[0] })} className="mt-3" />
              <Button variant="outline" onClick={() => enregistrer("Réglages")} className="mt-4 h-10 rounded-xl border-sand-300">
                <Check className="size-4" /> Enregistrer
              </Button>
            </div>
          </div>
        </Section>

        <Section icone={Building} titre="L'agence" description="Ces informations apparaissent dans les e-mails, les courriers et sur le site.">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Champ label="Nom">
              <Input value={agence.nom} onChange={(e) => setAgence({ ...agence, nom: e.target.value })} className="h-11 rounded-xl" />
            </Champ>
            <Champ label="Slogan">
              <Input value={agence.slogan} onChange={(e) => setAgence({ ...agence, slogan: e.target.value })} className="h-11 rounded-xl" />
            </Champ>
            <Champ label="Adresse">
              <Input value={agence.adresse} onChange={(e) => setAgence({ ...agence, adresse: e.target.value })} className="h-11 rounded-xl" />
            </Champ>
            <Champ label="Ville">
              <Input value={agence.ville} onChange={(e) => setAgence({ ...agence, ville: e.target.value })} className="h-11 rounded-xl" />
            </Champ>
            <Champ label="Téléphone">
              <Input value={agence.telephone} onChange={(e) => setAgence({ ...agence, telephone: e.target.value })} className="h-11 rounded-xl" />
            </Champ>
            <Champ label="E-mail">
              <Input value={agence.email} onChange={(e) => setAgence({ ...agence, email: e.target.value })} className="h-11 rounded-xl" />
            </Champ>
            <Champ label="Horaires">
              <Input value={agence.horaires} onChange={(e) => setAgence({ ...agence, horaires: e.target.value })} className="h-11 rounded-xl" />
            </Champ>
            <Champ label="Carte professionnelle">
              <Input value={agence.carte_pro} onChange={(e) => setAgence({ ...agence, carte_pro: e.target.value })} className="h-11 rounded-xl" />
            </Champ>
          </div>
          <Button onClick={() => enregistrer("Coordonnées")} className="mt-5 h-11 rounded-xl bg-forest-800 hover:bg-forest-700">
            <Check className="size-4" /> Enregistrer
          </Button>
        </Section>

        <Section icone={Users} titre="L'équipe" description="Quatre agents. Chaque validation est enregistrée au nom de l'agent connecté.">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {etat.agents.map((a) => (
              <div key={a.id} className="flex items-center gap-3 rounded-2xl border border-sand-200 p-3.5">
                <AvatarInitiales prenom={a.prenom} nom={a.nom} couleur={a.couleur} taille="lg" />
                <div className="min-w-0">
                  <div className="font-display text-[17px] text-forest-900">
                    {a.prenom} {a.nom}
                  </div>
                  <div className="text-[13px] text-sand-600">{a.role}</div>
                  <div className="truncate text-[12.5px] text-sand-500">
                    {a.specialite} · {a.telephone}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section icone={ShieldCheck} titre="Textes d'accord" description="Affichés tels quels au moment où la personne coche ses cases. Le texte exact est conservé comme preuve.">
          <div className="mb-4 flex items-start gap-2.5 rounded-2xl border border-gold-300/70 bg-gold-50 p-3.5 text-[13.5px] text-gold-900">
            <Scale className="mt-0.5 size-4 shrink-0" />
            Textes à faire valider par un juriste avant une vraie utilisation.
          </div>
          <div className="space-y-4">
            <Champ label={`Version`}>
              <Input value={t.version} onChange={(e) => setTextes({ version: e.target.value })} className="h-11 w-40 rounded-xl" />
            </Champ>
            <Champ label="Présentation (qui, quoi)">
              <Textarea value={t.intro} onChange={(e) => setTextes({ intro: e.target.value })} className="min-h-24 rounded-xl" />
            </Champ>
            {(["telephone", "sms", "email"] as Canal[]).map((c) => (
              <Champ key={c} label={`Case ${c === "telephone" ? "téléphone" : c === "sms" ? "SMS" : "e-mail"}`}>
                <Input value={t.canaux[c]} onChange={(e) => setTextes({ canaux: { ...t.canaux, [c]: e.target.value } })} className="h-11 rounded-xl" />
              </Champ>
            ))}
            <Champ label="Liberté de choix">
              <Textarea value={t.choix} onChange={(e) => setTextes({ choix: e.target.value })} className="min-h-16 rounded-xl" />
            </Champ>
            <Champ label="Durée (12 mois maximum)">
              <Textarea value={t.duree} onChange={(e) => setTextes({ duree: e.target.value })} className="min-h-16 rounded-xl" />
            </Champ>
            <Champ label="Retrait">
              <Textarea value={t.retrait} onChange={(e) => setTextes({ retrait: e.target.value })} className="min-h-16 rounded-xl" />
            </Champ>
          </div>
          <Button onClick={() => enregistrer("Textes d'accord")} className="mt-5 h-11 rounded-xl bg-forest-800 hover:bg-forest-700">
            <Check className="size-4" /> Enregistrer une nouvelle version
          </Button>
        </Section>

        <Section icone={PenLine} titre="Modèles de messages" description="Le ton et la signature que l'IA respecte pour chaque message.">
          <div className="space-y-4">
            <Champ label="Ton">
              <Textarea value={agence.modeles.ton} onChange={(e) => setAgence({ ...agence, modeles: { ...agence.modeles, ton: e.target.value } })} className="min-h-20 rounded-xl" />
            </Champ>
            <Champ label="Signature">
              <Textarea value={agence.modeles.signature} onChange={(e) => setAgence({ ...agence, modeles: { ...agence.modeles, signature: e.target.value } })} className="min-h-20 rounded-xl font-mono text-[13px]" />
            </Champ>
            <Champ label="Modèle de SMS">
              <Textarea value={agence.modeles.sms} onChange={(e) => setAgence({ ...agence, modeles: { ...agence.modeles, sms: e.target.value } })} className="min-h-16 rounded-xl font-mono text-[13px]" />
            </Champ>
          </div>
          <Button onClick={() => enregistrer("Modèles")} className="mt-5 h-11 rounded-xl bg-forest-800 hover:bg-forest-700">
            <Check className="size-4" /> Enregistrer
          </Button>
        </Section>
      </motion.div>

      {arrivee && <ArriveeBien key={cle} ouvert={arrivee} surFermer={() => setArrivee(false)} />}

      <Dialog open={raz} onOpenChange={setRaz}>
        <DialogContent className="rounded-3xl bg-cream sm:max-w-md">
          <DialogTitle className="font-display text-2xl font-normal text-forest-900">Remettre la démo à zéro ?</DialogTitle>
          <DialogDescription className="text-sand-600">
            Les messages envoyés, biens ajoutés, estimations et conversations de démonstration reviennent à leur état de départ (12 biens trouvés, 5 messages à valider).
          </DialogDescription>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setRaz(false)} className="rounded-xl">
              Annuler
            </Button>
            <Button
              onClick={() => {
                reinitialiserDemo();
                setAgence(structuredClone(etat.agence));
                setRaz(false);
                toast.success("Démo remise à zéro", { description: "Prête pour une nouvelle prise." });
                setTimeout(() => window.location.reload(), 500);
              }}
              className="rounded-xl bg-forest-800 hover:bg-forest-700"
            >
              <RotateCcw className="size-4" /> Remettre à zéro
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
