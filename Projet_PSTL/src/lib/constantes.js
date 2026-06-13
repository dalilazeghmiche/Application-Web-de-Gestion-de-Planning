// Jours de la semaine
export const JOURS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi"];

// Configuration des créneaux horaires (value = heure pour le CSV)
export const HEURES_CONFIG = [
  { debut: "08:30", fin: "10:30", value: 8 },
  { debut: "10:45", fin: "12:45", value: 10 },
  { debut: "13:45", fin: "15:45", value: 13 },
  { debut: "16:00", fin: "18:00", value: 16 },
  { debut: "18:15", fin: "20:15", value: 18 },
];

// Types de cours
export const TYPES_COURS = [
  { id: "CM", label: "Cours Magistral" },
  { id: "TD", label: "Travaux Dirigés" },
];

// Parcours M1 Informatique
export const PARCOURS = [
  { id: "ai2d", nom: "AI2D - Algorithmes, Intelligence Artificielle, Interactions et Décision" },
  { id: "bim", nom: "BIM - Bio-Informatique et Modélisation" },
  { id: "cca", nom: "CCA - Cryptologie, Calcul haute-performance et Algorithmique" },
  { id: "ima", nom: "IMA - Images vision par ordinateur, informatique graphique" },
  { id: "mind", nom: "MIND - Machine learning, INtelligence artificielle et Données" },
  { id: "qi", nom: "QI - Quantum Information" },
  { id: "res", nom: "RES - Réseaux : Internet, Cybersécurité, Cloud et Automatisation" },
  { id: "sar", nom: "SAR - Systèmes et Applications Répartis" },
  { id: "sesi", nom: "SESI - Systèmes Électroniques et Systèmes Informatiques" },
  { id: "sfpn", nom: "SFPN - Sciences Formelles et Programmation Numérique" },
  { id: "stl", nom: "STL - Science et Technologie du Logiciel" },
   {id: "autre", nom: "Autre - UE communes à tous les parcours" }
];

// Ordre des jours pour le tri chronologique
export const JOUR_ORDRE = { "Lundi": 0, "Mardi": 1, "Mercredi": 2, "Jeudi": 3, "Vendredi": 4 };

// Mapping heure ↔ valeur
export const HEURE_TO_VALUE = { "08:30": 8, "10:45": 10, "13:45": 13, "16:00": 16, "18:15": 18 };
export const VALUE_TO_HEURE = { 8: "08:30", 10: "10:45", 13: "13:45", 16: "16:00", 18: "18:15" };

// Mapping jour → code CSV
export const JOUR_TO_CODE = { "Lundi": "lu", "Mardi": "ma", "Mercredi": "me", "Jeudi": "je", "Vendredi": "ve" };

