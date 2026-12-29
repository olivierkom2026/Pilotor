import "./globals.css";

export const metadata = {
  title: "Pilotor — ton business piloté depuis WhatsApp",
  description:
    "Pilotor, SaaS WhatsApp Business multi-métiers pour PME : prospects/clients, pipeline, conversations simulées, devis à valider, rendez-vous, documents, échéances, factures Mobile Money en suivi. Modules Cabinetor, Venditor, Restor et Communitor.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
