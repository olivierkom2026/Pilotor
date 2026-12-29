import "./globals.css";

export const metadata = {
  title: "Pilotor — ton business piloté depuis WhatsApp",
  description:
    "Pilotor, SaaS WhatsApp Business multi-métiers pour PME : prospects/clients, pipeline, conversations simulées, devis à valider, rendez-vous, documents, échéances, factures Mobile Money en suivi. Menus Pilot Cabinet, Pilot Vente, Pilot Resto et Pilot Pass.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
