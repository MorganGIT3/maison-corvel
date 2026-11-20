import { PanneauChat } from "@/components/corvel/Widget";

/** Version plein écran du widget (pour l'intégrer en iframe sur le site de l'agence). */
export default function WidgetSeul() {
  return (
    <div className="h-dvh">
      <PanneauChat plein />
    </div>
  );
}
