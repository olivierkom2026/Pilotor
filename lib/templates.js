// Modèles par métier : le moteur est commun, chaque métier apporte ses
// étapes de pipeline, ses questions de qualification, ses services et ses
// modèles de messages. Le cœur de l'identité de Pilotor, c'est « Pilot »
// (l'application qui pilote) ; « -or » n'est que la terminaison de la marque
// créatrice, comme Viraltor/Olikartor. Les métiers sont donc des MENUS de
// Pilotor — Pilot Cabinet, Pilot Vente, Pilot Resto, Pilot Pass — pas des
// applications séparées. Pilot Cabinet est le menu pilote (cabinet comptable),
// pas tout le produit. Le nom de chaque entreprise cliente reste le sien.

export const TEMPLATES = {
  cabinet: {
    id: "cabinet",
    label: "Cabinet comptable",
    module: "Pilot Cabinet",
    tagline: "Pilote CEFC — acquisition, qualification IGS/Réel, devis, pièces, échéances, honoraires.",
    stages: ["Nouveau", "Qualification", "Rendez-vous", "Devis", "Client"],
    qualification: [
      "Entreprise déjà créée ? Forme et secteur ?",
      "Tranche de chiffre d'affaires annuel (pour déduire IGS ou Réel, à confirmer)",
      "Besoin urgent : tenue, télédéclarations, DSF, paie, création, contrôle en cours ?",
      "Nombre de salariés",
      "Prestataire actuel",
    ],
    services: [
      { label: "Tenue comptable mensuelle (IGS)", amount: 75000, kind: "mensuel" },
      { label: "Tenue comptable mensuelle (Réel)", amount: 150000, kind: "mensuel" },
      { label: "Gestion de la paie", amount: 60000, kind: "mensuel" },
      { label: "Reprise du dossier et mise en conformité", amount: 100000, kind: "demarrage" },
      { label: "Mission ponctuelle — régularisation", amount: 250000, kind: "ponctuel" },
    ],
    offers: ["IGS — sur devis", "Performance — sur contrat (rendez-vous)", "Réel — sur devis"],
    messageTemplates: [
      "Bonjour {{nom}}, bienvenue au {{entreprise}}. Pour vous orienter : création d'entreprise, comptabilité, fiscalité, paie, ou autre besoin ?",
      "Bonjour {{nom}}, votre rendez-vous est confirmé le {{date}} à {{heure}}. Pensez à apporter vos dernières déclarations.",
      "Bonjour {{nom}}, pour préparer votre échéance du {{date}}, il nous manque : {{pieces}}. Déposez-les via le lien privé, pas directement sur WhatsApp.",
      "Bonjour {{nom}}, votre facture d'honoraires de {{montant}} FCFA arrive à échéance le {{date}}. Règlement par MTN MoMo ou Orange Money, merci.",
    ],
    rules: [
      "Devis adapté au profil, validé par le propriétaire avant tout envoi.",
      "Contrat long terme = honoraires mensuels ; mission ponctuelle = payée avant le démarrage.",
      "Documents sensibles via portail sécurisé, jamais en archive WhatsApp.",
      "Calendrier d'échéances configurable par régime et centre des impôts.",
    ],
  },
  commerce: {
    id: "commerce",
    label: "Commerce / boutique",
    module: "Pilot Vente",
    tagline: "Commandes WhatsApp structurées, paiement Mobile Money en suivi, livraison suivie.",
    stages: ["Nouveau", "Panier", "Commande", "Paiement", "Livré"],
    qualification: ["Produit et quantité", "Ville et quartier de livraison", "Paiement à la commande ou à la livraison ?", "Client déjà acheté chez nous ?"],
    services: [
      { label: "Commande produit standard", amount: 25000, kind: "ponctuel" },
      { label: "Livraison Douala", amount: 1500, kind: "ponctuel" },
      { label: "Livraison hors Douala", amount: 3500, kind: "ponctuel" },
    ],
    offers: ["Catalogue WhatsApp", "Promo de la semaine", "Livraison express"],
    messageTemplates: [
      "Bonjour {{nom}}, merci pour votre commande. Total : {{montant}} FCFA. Payez par MTN MoMo ou Orange Money, puis envoyez la preuve ici.",
      "Bonjour {{nom}}, votre commande est en route. Le livreur vous appellera à l'arrivée.",
    ],
    rules: ["Aucune commande confirmée sans paiement ou engagement clair.", "Relances uniquement avec accord du client (opt-in)."],
  },
  restaurant: {
    id: "restaurant",
    label: "Restaurant",
    module: "Pilot Resto",
    tagline: "Réservations et commandes à emporter/livrer depuis WhatsApp, sans perte.",
    stages: ["Nouveau", "Réservation", "Commande", "En cuisine", "Servi"],
    qualification: ["Sur place, à emporter ou livraison ?", "Nombre de personnes / plats", "Heure souhaitée", "Allergies ou demandes spéciales"],
    services: [
      { label: "Plat du jour", amount: 3500, kind: "ponctuel" },
      { label: "Menu complet", amount: 6500, kind: "ponctuel" },
      { label: "Livraison quartier", amount: 1000, kind: "ponctuel" },
    ],
    offers: ["Menu du jour", "Réservation week-end", "Traiteur événement"],
    messageTemplates: [
      "Bonjour {{nom}}, votre réservation pour {{date}} à {{heure}} est confirmée. À très vite !",
      "Bonjour {{nom}}, votre commande est prête. Total : {{montant}} FCFA, payable par Mobile Money.",
    ],
    rules: ["Confirmer chaque réservation par message.", "Acompte Mobile Money pour les grandes tablées."],
  },
  formateur: {
    id: "formateur",
    label: "Formateur / communauté",
    module: "Pilot Pass",
    tagline: "Accès payant assisté à une communauté WhatsApp : paiement suivi, registre des membres, renouvellements.",
    stages: ["Nouveau", "Intéressé", "Paiement", "Membre", "Renouvellement"],
    qualification: ["Formation ou communauté visée", "Niveau actuel", "Paiement mensuel ou annuel ?", "Numéro WhatsApp à ajouter au groupe"],
    services: [
      { label: "Accès communauté — 1 mois", amount: 10000, kind: "mensuel" },
      { label: "Accès communauté — 3 mois", amount: 25000, kind: "ponctuel" },
      { label: "Coaching individuel 1 h", amount: 30000, kind: "ponctuel" },
    ],
    offers: ["Communauté mensuelle", "Formation complète", "Coaching"],
    messageTemplates: [
      "Bonjour {{nom}}, bienvenue ! Après confirmation de votre paiement de {{montant}} FCFA, vous recevrez le lien d'accès.",
      "Bonjour {{nom}}, votre accès arrive à échéance le {{date}}. Renouvelez par Mobile Money pour rester dans la communauté.",
    ],
    rules: [
      "L'API officielle ne gère pas les groupes : approbation et retrait des membres restent manuels, guidés par l'outil.",
      "Aucune promesse de gains garantis.",
    ],
  },
};

export const DEMO_BUSINESSES = {
  cabinet: "CEFC SARL (démo)",
  commerce: "Boutique Akwa Mode (démo)",
  restaurant: "Saveurs du Wouri (démo)",
  formateur: "Communauté Créateurs (démo)",
};

let seq = 1000;
export const uid = () => ++seq;

export function demoState() {
  seq = 1000;
  const contacts = [
    { id: uid(), business: "cabinet", name: "Aïcha Nkomo", company: "Aïcha Mode SARL", phone: "+237 690 10 20 30", source: "Facebook", stage: "Nouveau", need: "Création d'entreprise et suivi comptable mensuel", segment: "IGS — sur devis", demo: true },
    { id: uid(), business: "cabinet", name: "Sandrine Mbarga", company: "Saveurs du Wouri", phone: "+237 692 45 56 67", source: "Facebook", stage: "Rendez-vous", need: "Comptabilité complète + paie de 12 employés", segment: "Performance — sur contrat (rendez-vous)", demo: true },
    { id: uid(), business: "cabinet", name: "Hervé Kamdem", company: "Kamdem BTP", phone: "+237 693 67 78 89", source: "Recommandation", stage: "Devis", need: "Tenue comptable, déclarations, suivi des chantiers", segment: "Réel — sur devis", demo: true },
    { id: uid(), business: "cabinet", name: "Clarisse Ngo Bell", company: "Pharmacie du Centre", phone: "+237 694 80 91 02", source: "Portefeuille", stage: "Client", need: "Tenue comptable et paie mensuelles (contrat mensuel)", segment: "Réel — sur devis", demo: true },
    { id: uid(), business: "cabinet", name: "Patrick Nlend", company: "Nlend Tech Services", phone: "+237 697 59 60 71", source: "Site web", stage: "Client", need: "Mission ponctuelle : régularisation (payée avant démarrage)", segment: "Réel — sur devis", demo: true },
    { id: uid(), business: "commerce", name: "Mireille Fotso", company: "Cliente boutique", phone: "+237 691 11 22 33", source: "Statut WhatsApp", stage: "Commande", need: "Robe + chaussures, livraison Bonanjo", segment: "Catalogue WhatsApp", demo: true },
    { id: uid(), business: "commerce", name: "Junior Ebode", company: "Client boutique", phone: "+237 692 22 33 44", source: "Facebook", stage: "Nouveau", need: "Demande le prix des sneakers", segment: "Promo de la semaine", demo: true },
    { id: uid(), business: "restaurant", name: "Famille Tchoupo", company: "Réservation 6 personnes", phone: "+237 693 33 44 55", source: "Appel", stage: "Réservation", need: "Table samedi soir, menu complet", segment: "Réservation week-end", demo: true },
    { id: uid(), business: "formateur", name: "Kevin Mballa", company: "Créateur YouTube débutant", phone: "+237 694 44 55 66", source: "YouTube", stage: "Paiement", need: "Accès communauté créateurs 3 mois", segment: "Communauté mensuelle", demo: true },
  ];
  const byName = (n) => contacts.find((c) => c.name === n).id;
  return {
    contacts,
    messages: [
      { id: uid(), contactId: byName("Aïcha Nkomo"), dir: "in", body: "Bonjour, j'ai vu votre page Facebook. Je vends des vêtements à Akwa et je veux régulariser mon activité. Vous pouvez m'aider ?", demo: true },
      { id: uid(), contactId: byName("Sandrine Mbarga"), dir: "in", body: "Bonjour, nous avons un restaurant à Bonanjo, 12 employés. Notre comptable actuel ne répond plus.", demo: true },
      { id: uid(), contactId: byName("Sandrine Mbarga"), dir: "out", body: "Bonjour Sandrine, nous pouvons reprendre votre dossier. Je vous propose un rendez-vous de découverte.", demo: true },
      { id: uid(), contactId: byName("Mireille Fotso"), dir: "in", body: "Bonjour, je veux la robe rouge taille M et les chaussures noires. Livraison à Bonanjo svp.", demo: true },
      { id: uid(), contactId: byName("Kevin Mballa"), dir: "in", body: "Bonjour, je veux rejoindre la communauté pour 3 mois. Je paie par MTN MoMo ?", demo: true },
    ],
    quotes: [
      { id: uid(), contactId: byName("Sandrine Mbarga"), status: "a_valider", billing: "contrat_mensuel", lines: [{ label: "Tenue comptable mensuelle (Réel)", amount: 150000 }, { label: "Gestion de la paie — 12 employés", amount: 60000 }, { label: "Reprise du dossier et mise en conformité", amount: 100000 }], note: "Proposition adaptée au profil : restaurant au Réel, 12 employés, reprise de dossier. À valider par le propriétaire avant envoi.", demo: true },
      { id: uid(), contactId: byName("Hervé Kamdem"), status: "envoye", billing: "contrat_mensuel", lines: [{ label: "Tenue comptable mensuelle (Réel)", amount: 150000 }, { label: "Suivi analytique des chantiers", amount: 50000 }], note: "Validé par le propriétaire avant envoi simulé.", demo: true },
    ],
    appointments: [
      { id: uid(), contactId: byName("Sandrine Mbarga"), date: "Demain", time: "10:00", mode: "Au cabinet", status: "confirmé", note: "Offre Performance « Sur Contrat » : le contrat se discute en rendez-vous.", demo: true },
      { id: uid(), contactId: byName("Famille Tchoupo"), date: "Samedi", time: "19:30", mode: "Sur place", status: "confirmé", note: "Table de 6, menu complet.", demo: true },
    ],
    documents: [
      { id: uid(), contactId: byName("Clarisse Ngo Bell"), label: "Factures de ventes du mois", status: "validée", channel: "Dépôt physique", demo: true },
      { id: uid(), contactId: byName("Clarisse Ngo Bell"), label: "Relevés bancaires du mois", status: "manquante", channel: "—", demo: true },
      { id: uid(), contactId: byName("Clarisse Ngo Bell"), label: "Journal de caisse (photo floue, à renvoyer)", status: "illisible", channel: "WhatsApp", demo: true },
      { id: uid(), contactId: byName("Patrick Nlend"), label: "Relevés Mobile Money", status: "reçue", channel: "WhatsApp", demo: true },
    ],
    deadlines: [
      { id: uid(), contactId: byName("Clarisse Ngo Bell"), title: "Clôture mensuelle des pièces — Pharmacie du Centre", due: "31 déc.", done: false, demo: true },
      { id: uid(), contactId: byName("Hervé Kamdem"), title: "Relance devis — Kamdem BTP", due: "Aujourd'hui", done: false, demo: true },
      { id: uid(), contactId: byName("Kevin Mballa"), title: "Fin d'accès communauté — proposer le renouvellement", due: "Dans 3 mois", done: false, demo: true },
    ],
    invoices: [
      { id: uid(), contactId: byName("Clarisse Ngo Bell"), label: "Honoraires tenue mensuelle (contrat)", amount: 150000, status: "a_payer", method: null, work: null, demo: true },
      { id: uid(), contactId: byName("Patrick Nlend"), label: "Mission ponctuelle — régularisation", amount: 250000, status: "a_payer", method: null, work: "bloque", demo: true },
      { id: uid(), contactId: byName("Mireille Fotso"), label: "Commande robe + chaussures + livraison", amount: 41500, status: "paye", method: "MTN MoMo", work: null, demo: true },
      { id: uid(), contactId: byName("Kevin Mballa"), label: "Accès communauté — 3 mois", amount: 25000, status: "a_payer", method: null, work: "bloque", demo: true },
    ],
  };
}
