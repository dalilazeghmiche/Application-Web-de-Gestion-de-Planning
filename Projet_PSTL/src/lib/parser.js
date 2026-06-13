
// PARSER CSV → Transforme le fichier CSV en objets JS
function normaliserParcours(value) {
  if (!value || value.trim() === "") {
    return "autre";
  }
  return value.toLowerCase().trim().replace(/\s+/g, "").replace(/[-_]/g, "");
}


export function parse(csvText) {
  console.log(" Début du parsing...");
  console.log(" Longueur du CSV:", csvText.length, "caractères");
  
  // Gérer les différents types de retours à la ligne
  const lines = csvText.trim().split(/\r?\n/);
  console.log(" Nombre de lignes:", lines.length);
  
  // Debug: afficher les premières lignes
  console.log(" Premières lignes du CSV:");
  lines.slice(0, 5).forEach((line, i) => console.log(`  Ligne ${i}: "${line.substring(0, 60)}..."`));

  const schedule = {
    ues: [],
    creneaux: [],
  };

  let currentSemester = null;

  for (let index = 0; index < lines.length; index++) {
    const line = lines[index];
    
    // Skip header line
    if (index === 0) {
      console.log(" Skip header");
      continue;
    }

    // Skip empty lines
    if (!line || line.trim() === "") {
      continue;
    }

    const parts = line.split(",").map((s) => s.trim());
    const ue = parts[0];
    const parcours = parts[1] || "";
    const cm = parts[2] || "";
    const td1 = parts[3] || "";
    const td2 = parts[4] || "";
    const td3 = parts[5] || "";
    const td4 = parts[6] || "";
    const td5 = parts[7] || "";

    // Détecter les semestres
    if (ue && ue.startsWith("--")) {
      currentSemester = ue.includes("1") ? "S1" : "S2";
      console.log(` Semestre détecté: ${currentSemester} (ligne ${index})`);
      continue;
    }

    // Skip if no UE code or no semester
    if (!ue || ue.trim() === "" || !currentSemester) {
      continue;
    }

    // Normaliser le parcours
    const parcoursNorm = normaliserParcours(parcours);

    // Ajouter l'UE 
    const ueExiste = schedule.ues.some(
      (u) => u.code === ue && u.semestre === currentSemester
    );
    
    if (!ueExiste) {
      schedule.ues.push({
        code: ue,
        semestre: currentSemester,
        parcours: parcoursNorm,
      });
    }

    // Fonction pour ajouter les créneaux
    const addCreneau = (creneaux, type, groupe) => {
      if (!creneaux || creneaux.trim() === "") return;

      const slots = creneaux.split(" ").filter((s) => s.length > 0);
      slots.forEach((slot) => {
        if (slot.length < 3) return;

        const jourCode = slot.substring(0, 2).toLowerCase();
        const heure = parseInt(slot.substring(2));

        const jours = {
          lu: "Lundi",
          ma: "Mardi",
          me: "Mercredi",
          je: "Jeudi",
          ve: "Vendredi",
        };

        const jour = jours[jourCode];
        if (!jour || isNaN(heure)) return;

        schedule.creneaux.push({
          id: `${ue}-${type}-${jour}-${heure}-${groupe || "all"}`,
          ue: ue,
          parcours: parcoursNorm,
          semestre: currentSemester,
          jour: jour,
          heure: heure,
          type: type,
          groupe: groupe,
        });
      });
    };

    addCreneau(cm, "CM", null);
    addCreneau(td1, "TD", "TD1");
    addCreneau(td2, "TD", "TD2");
    addCreneau(td3, "TD", "TD3");
    addCreneau(td4, "TD", "TD4");
    addCreneau(td5, "TD", "TD5");
  }

  console.log(" Parsing terminé:");
  console.log(`   - ${schedule.ues.length} UEs`);
  console.log(`   - ${schedule.creneaux.length} créneaux`);
  
  // Debug: afficher quelques UEs
  if (schedule.ues.length > 0) {
    console.log(" Premières UEs:", schedule.ues.slice(0, 5));
  } else {
    console.error(" ERREUR: Aucune UE parsée !");
  }

  return schedule;
}

export async function loadCSVData(csvPath = "/data/Semestres_parcours.csv", rawContent = null) {
  try {
    let csvText;

    if (rawContent) {
      //  Contenu brut fourni directement (depuis la DB)
      console.log(" Chargement du CSV depuis la base de données");
      csvText = rawContent;
    } else {
      // Chargement normal depuis le fichier
      console.log(" Chargement du fichier CSV depuis:", csvPath);
      const response = await fetch(csvPath);
      console.log(" Réponse HTTP:", response.status, response.statusText);

      if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}: ${response.statusText}`);
      }

      csvText = await response.text();
      console.log(" CSV reçu, taille:", csvText.length, "caractères");
      console.log(" Début du CSV:");
      console.log(csvText.substring(0, 300));
    }

    const data = parse(csvText);
    
    const parcoursUniques = [...new Set(data.ues.map((u) => u.parcours))];
    console.log(" Parcours trouvés:", parcoursUniques);

    return data;
  } catch (error) {
    console.error(" Erreur lors du chargement du CSV:", error);
    throw new Error(`Impossible de charger le fichier CSV: ${error.message}`);
  }
}