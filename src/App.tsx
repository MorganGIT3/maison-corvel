import { lazy, Suspense, type ReactNode } from "react";
import { createBrowserRouter, RouterProvider } from "react-router";
import { MotionConfig } from "framer-motion";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SessionProvider, useSession } from "@/lib/session";
import { AppShell } from "@/components/layout/AppShell";
import { ChargementPage } from "@/components/common/Chargement";

const Connexion = lazy(() => import("@/pages/Connexion"));
const MesAcheteurs = lazy(() => import("@/pages/agence/MesAcheteurs"));
const FicheAcheteur = lazy(() => import("@/pages/agence/FicheAcheteur"));
const FileValidation = lazy(() => import("@/pages/agence/FileValidation"));
const TableauDeBord = lazy(() => import("@/pages/agence/TableauDeBord"));
const Estimations = lazy(() => import("@/pages/agence/Estimations"));
const Messages24 = lazy(() => import("@/pages/agence/Messages24"));
const Biens = lazy(() => import("@/pages/agence/Biens"));
const FicheBien = lazy(() => import("@/pages/agence/FicheBien"));
const Visites = lazy(() => import("@/pages/agence/Visites"));
const Locataires = lazy(() => import("@/pages/agence/Locataires"));
const FicheDossier = lazy(() => import("@/pages/agence/FicheDossier"));
const Agenda = lazy(() => import("@/pages/agence/Agenda"));
const Clients = lazy(() => import("@/pages/agence/Clients"));
const FicheClient = lazy(() => import("@/pages/agence/FicheClient"));
const Accords = lazy(() => import("@/pages/agence/Accords"));
const Reglages = lazy(() => import("@/pages/agence/Reglages"));

const EstimationPublique = lazy(() => import("@/pages/public/EstimationPublique"));
const SiteVitrine = lazy(() => import("@/pages/public/SiteVitrine"));
const WidgetSeul = lazy(() => import("@/pages/public/WidgetSeul"));
const PageBien = lazy(() => import("@/pages/public/PageBien"));
const PageAccord = lazy(() => import("@/pages/public/PageAccord"));
const PageRetrait = lazy(() => import("@/pages/public/PageRetrait"));

const s = (el: ReactNode) => <Suspense fallback={<ChargementPage />}>{el}</Suspense>;

function EspaceAgence() {
  const { session } = useSession();
  if (!session) return s(<Connexion />);
  return <AppShell />;
}

const router = createBrowserRouter([
  { path: "/estimation", element: s(<EstimationPublique />) },
  { path: "/site", element: s(<SiteVitrine />) },
  { path: "/widget", element: s(<WidgetSeul />) },
  { path: "/b/:jeton", element: s(<PageBien />) },
  { path: "/accord/:jeton", element: s(<PageAccord />) },
  { path: "/retrait/:jeton", element: s(<PageRetrait />) },
  {
    path: "/",
    element: <EspaceAgence />,
    children: [
      { index: true, element: s(<MesAcheteurs />) },
      { path: "acheteurs/:id", element: s(<FicheAcheteur />) },
      { path: "validation", element: s(<FileValidation />) },
      { path: "tableau-de-bord", element: s(<TableauDeBord />) },
      { path: "estimations", element: s(<Estimations />) },
      { path: "messages", element: s(<Messages24 />) },
      { path: "biens", element: s(<Biens />) },
      { path: "biens/:id", element: s(<FicheBien />) },
      { path: "visites", element: s(<Visites />) },
      { path: "locataires", element: s(<Locataires />) },
      { path: "locataires/:id", element: s(<FicheDossier />) },
      { path: "agenda", element: s(<Agenda />) },
      { path: "clients", element: s(<Clients />) },
      { path: "clients/:id", element: s(<FicheClient />) },
      { path: "accords", element: s(<Accords />) },
      { path: "reglages", element: s(<Reglages />) },
      { path: "*", element: s(<MesAcheteurs />) },
    ],
  },
]);

export default function App() {
  return (
      <MotionConfig reducedMotion="user">
        <TooltipProvider delayDuration={200}>
          <SessionProvider>
            <RouterProvider router={router} />
            <Toaster
              position="top-center"
              offset={16}
              toastOptions={{
                classNames: {
                  toast: "!rounded-2xl !border-sand-200 !bg-white !shadow-lift !font-sans",
                  title: "!text-forest-900 !font-semibold",
                  description: "!text-sand-700",
                  actionButton: "!bg-forest-800 !text-cream !rounded-lg",
                },
              }}
            />
          </SessionProvider>
        </TooltipProvider>
      </MotionConfig>
  );
}
