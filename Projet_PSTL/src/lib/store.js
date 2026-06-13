import { create } from "zustand";
import { loadCSVData } from "./parser";
import { JOUR_TO_CODE } from "./constantes";

const PARCOURS_DEFAUT = "ai2d";

const normaliserParcours = (value) => 
  !value?.trim() ? "autre" : value.toLowerCase().trim().replace(/[\s_-]/g, "");

//Ordre des jours pour le tri chronologique des groupes TD
const JOUR_ORDRE_CHRONO = { "Lundi": 0, "Mardi": 1, "Mercredi": 2, "Jeudi": 3, "Vendredi": 4 };

function recalculerGroupesTD(creneaux, ueCode, semestre) {
  // Récupérer tous les créneaux TD de cette UE + semestre
  const tdsCreneau = creneaux.filter(c => 
    c.ue === ueCode && c.semestre === semestre && c.type === "TD" && c.groupe
  );
  
  if (tdsCreneau.length === 0) return creneaux;
  
  // Grouper par groupe actuel
  const groupes = {};
  tdsCreneau.forEach(c => {
    if (!groupes[c.groupe]) groupes[c.groupe] = [];
    groupes[c.groupe].push(c);
  });
  
  // Pour chaque groupe, calculer la valeur chrono minimale (le créneau le plus tôt)
  const groupesAvecMin = Object.entries(groupes).map(([groupe, slots]) => {
    const minChrono = Math.min(...slots.map(s => JOUR_ORDRE_CHRONO[s.jour] * 100 + s.heure));
    return { groupe, slots, minChrono };
  });
  
  // Trier par ordre chronologique
  groupesAvecMin.sort((a, b) => a.minChrono - b.minChrono);
  
  // Créer le mapping ancien groupe → nouveau groupe
  const mapping = {};
  groupesAvecMin.forEach((g, index) => {
    mapping[g.groupe] = `TD${index + 1}`;
  });
  
  // Appliquer le mapping
  return creneaux.map(c => {
    if (c.ue === ueCode && c.semestre === semestre && c.type === "TD" && c.groupe && mapping[c.groupe]) {
      return { ...c, groupe: mapping[c.groupe] };
    }
    return c;
  });
}





/**
 * Reconstruit le contenu CSV depuis l'état actuel et l'envoie au serveur
 * pour écrire dans public/data/Semestres_parcours.csv
 */
function buildCSVContent(ues, creneaux) {
  const JOUR_ORDRE = { "Lundi": 0, "Mardi": 1, "Mercredi": 2, "Jeudi": 3, "Vendredi": 4 };
  const getChronoValue = (jour, heure) => JOUR_ORDRE[jour] * 100 + heure;

  const lines = ["UE              , Parcours, Cm       , Td1      , Td2      , Td3      , Td4      , Td5"];

  ["S1", "S2"].forEach(semestre => {
    const creneauxParUE = {};
    creneaux.filter(c => c.semestre === semestre).forEach(c => {
      if (!creneauxParUE[c.ue]) creneauxParUE[c.ue] = { cm: [], td: {} };
      const slot = `${JOUR_TO_CODE[c.jour]}${String(c.heure).padStart(2, '0')}`;

      if (c.type === "CM") {
        creneauxParUE[c.ue].cm.push(slot);
      } else if (c.type === "TD" && c.groupe) {
        if (!creneauxParUE[c.ue].td[c.groupe]) {
          creneauxParUE[c.ue].td[c.groupe] = { slots: [], minChrono: Infinity };
        }
        creneauxParUE[c.ue].td[c.groupe].slots.push(slot);
        const chronoValue = getChronoValue(c.jour, c.heure);
        if (chronoValue < creneauxParUE[c.ue].td[c.groupe].minChrono) {
          creneauxParUE[c.ue].td[c.groupe].minChrono = chronoValue;
        }
      }
    });

    lines.push(`-- Semestre ${semestre.slice(1)} --,         ,          ,          ,          ,          ,          , `);

    ues.filter(ue => ue.semestre === semestre).forEach(ue => {
      const data = creneauxParUE[ue.code] || { cm: [], td: {} };
      const cmSlots = data.cm.join(" ");
      const parcours = ue.parcours === "autre" ? "" : ue.parcours;

      const groupesTries = Object.entries(data.td)
        .sort((a, b) => a[1].minChrono - b[1].minChrono)
        .map(([_, groupeData]) => {
          // Trier les slots à l'intérieur du groupe par jour puis heure
          const CODES = { "lu": 0, "ma": 1, "me": 2, "je": 3, "ve": 4 };
          const sorted = groupeData.slots.sort((a, b) => {
            const valA = CODES[a.substring(0,2)] * 100 + parseInt(a.substring(2));
            const valB = CODES[b.substring(0,2)] * 100 + parseInt(b.substring(2));
            return valA - valB;
          });
          return sorted.join(" ");
        });
      const pad = (s, len) => s.padEnd(len);
      lines.push(
        `${pad(ue.code, 16)}, ${pad(parcours, 8)}, ${pad(cmSlots, 9)}, ${pad(groupesTries[0] || "", 9)}, ${pad(groupesTries[1] || "", 9)}, ${pad(groupesTries[2] || "", 9)}, ${pad(groupesTries[3] || "", 9)}, ${groupesTries[4] || ""}`
      );
    });
  });

  return lines.join("\n");
}




async function saveCSVToServer(ues, creneaux) {
  console.log(" saveCSVToServer appelée avec", ues.length, "UEs et", creneaux.length, "créneaux");
  try {
    const csvContent = buildCSVContent(ues, creneaux);
    console.log(" CSV construit, taille:", csvContent.length, "caractères");

    //  AJOUT : Sauvegarde en base de données MariaDB (en parallèle)
    fetch("http://localhost:8090/voeuxweb/save_planning.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ csv_content: csvContent }),
    })
      .then(r => r.json())
      .then(r => { if (r.status === "success") console.log(" Sauvegardé en DB (id:", r.id, ")"); })
      .catch(e => console.warn(" DB inaccessible (sauvegarde locale OK):", e.message));

    console.log(" Envoi POST vers /api/save-csv...");
    
    const response = await fetch("/api/save-csv", {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: csvContent,
    });
    
    console.log(" Réponse:", response.status, response.statusText);
    const text = await response.text();
    console.log(" Corps réponse:", text);
    
    try {
      const result = JSON.parse(text);
      if (result.ok) {
        console.log(" CSV sauvegardé automatiquement");
      } else {
        console.error(" Erreur sauvegarde:", result.error);
      }
    } catch (parseErr) {
      console.error(" Réponse non-JSON:", text.substring(0, 200));
    }
  } catch (err) {
    console.error(" Erreur réseau saveCSV:", err.message);
  }
}


export const useStore = create((set, get) => ({
  // Data
  ues: [],
  groupesParUE: {},
  creneaux: [],
  creneauxInitiaux: [], // Copie des créneaux originaux pour reset
previousCreneaux: null, // Pour le undo (un seul pas en arrière)
  // Filtres
  uesSelectionnees: new Set(),
  parcoursSelectionne: PARCOURS_DEFAUT,
  semestreSelectionne: "S1",
  groupeSelectionne: null,

  // UI
  isLoading: false,
  error: null,
  editMode: false,
  
  // Modals
  showCreneauForm: false,
  creneauFormData: { jour: null, heure: null, isFromCell: false, editingCreneau: null },
  showDeleteConfirm: false,
  creneauToDelete: null,
  showMoveConfirm: false,
  moveData: null,
  showResetConfirm: false, // Modal confirmation reset

  // === MODAL ACTIONS ===
  openCreneauFormFromCell: (jour, heure) => set({ 
    showCreneauForm: true,
    creneauFormData: { jour, heure, isFromCell: true, editingCreneau: null }
  }),

  openCreneauForm: () => set({ 
    showCreneauForm: true,
    creneauFormData: { jour: null, heure: null, isFromCell: false, editingCreneau: null }
  }),

  openCreneauFormForEdit: (creneau) => set({ 
    showCreneauForm: true,
    creneauFormData: { jour: creneau.jour, heure: creneau.heure, isFromCell: false, editingCreneau: { ...creneau } }
  }),

  closeCreneauForm: () => set({ 
    showCreneauForm: false,
    creneauFormData: { jour: null, heure: null, isFromCell: false, editingCreneau: null }
  }),

  openDeleteConfirm: (creneau) => set({ showDeleteConfirm: true, creneauToDelete: creneau }),
  closeDeleteConfirm: () => set({ showDeleteConfirm: false, creneauToDelete: null }),

  openMoveConfirm: (creneau, newJour, newHeure) => set({ 
    showMoveConfirm: true, 
    moveData: { creneau, newJour, newHeure }
  }),
  closeMoveConfirm: () => set({ showMoveConfirm: false, moveData: null }),

  confirmMove: () => {
    const { moveData } = get();
    if (!moveData) return;
    const { creneau, newJour, newHeure } = moveData;
    set((state) => {
      let newCreneaux = state.creneaux.map(c => 
        c.id === creneau.id ? { ...c, jour: newJour, heure: newHeure } : c
      );
      
      // Recalculer les groupes TD si c'est un TD
      if (creneau.type === "TD") {
        newCreneaux = recalculerGroupesTD(newCreneaux, creneau.ue, creneau.semestre);
      }
      
      return {
        previousCreneaux: [...state.creneaux],
        creneaux: newCreneaux,
        showMoveConfirm: false,
        moveData: null
      };
    });
    const {ues, creneaux} =get();
   
  },

  // Reset confirmation
  openResetConfirm: () => set({ showResetConfirm: true }),
  closeResetConfirm: () => set({ showResetConfirm: false }),
  
  // Réinitialiser a l'état initial
  resetToInitial: () => {
    const { creneauxInitiaux } = get();
    set({ 
      creneaux: [...creneauxInitiaux],
      previousCreneaux: null,
      showResetConfirm: false 
    });
     const { ues, creneaux } = get();
    
  },
// Annuler la dernière action (un seul pas)
  undo: () => {
    const { previousCreneaux } = get();
    if (!previousCreneaux) return;
    set({ 
      creneaux: previousCreneaux,
      previousCreneaux: null
    });
     const { ues, creneaux } = get();
    
  },


  toggleEditMode: () => {
    const { editMode, parcoursSelectionne, ues, semestreSelectionne } = get();
    
    if (!editMode) {
      // On passe en mode édition : convertir tableau → string (prendre le premier)
      const parcours = Array.isArray(parcoursSelectionne) ? parcoursSelectionne[0] : parcoursSelectionne;
      const uesParcours = ues.filter(ue => 
        ue.semestre === semestreSelectionne && ue.parcours === parcours
      );
      const uesSelectionnees = new Set(uesParcours.map(ue => ue.code));
      set({ editMode: true, parcoursSelectionne: parcours, uesSelectionnees });
    } else {
      // On passe en consultation : convertir string → tableau
      const parcours = Array.isArray(parcoursSelectionne) ? parcoursSelectionne : [parcoursSelectionne];
      set({ editMode: false, parcoursSelectionne: parcours });
    }
  },

  // === INIT ===
  initData: async (csvPath, rawCsvContent = null) => {
  try {
    set({ isLoading: true, error: null });
    
    // Si on a du CSV brut (depuis la DB), on le parse directement
    // Sinon on charge depuis le fichier
    const data = rawCsvContent 
      ? await loadCSVData(null, rawCsvContent)
      : await loadCSVData(csvPath);
    //verifier si on est en vue partagee avant d'ecraser l'etat 
    const{isSharedView, groupesParUE, uesSelectionnees:uesDejaSelectionnees}=get();

if(isSharedView){
//vue partagee : charger les donnees sans toucher aux filtres deja definis
set({ues: data.ues,
     creneaux:data.creneaux,
     creneauxInitiaux:[...data.creneaux],
     isLoading:false
     //ne pas ecraser : uesSelectionnees, groupesParUE, semestreSelectionne
});


}else{
    const uesParcours = data.ues.filter(ue => 
      ue.semestre === "S1" && ue.parcours === PARCOURS_DEFAUT
    );
    const uesSelectionnees = new Set(uesParcours.map(ue => ue.code));
    
    set({ 
      ues: data.ues, 
      creneaux: data.creneaux,
      creneauxInitiaux: [...data.creneaux],
      uesSelectionnees,
      isLoading: false 
    });}
  } catch (e) {
    set({ error: e.message, isLoading: false });
  }
},

  // === FILTRES ===
  selectParcours: (parcours) => {
    const parcoursNorm = normaliserParcours(parcours);
    const { ues, semestreSelectionne , editMode, parcoursSelectionne } = get();
    if (editMode) {
    // Mode édition : single select (comportement actuel)
    const uesParcours = ues.filter(ue => 
      ue.semestre === semestreSelectionne && ue.parcours === parcoursNorm
    );
    const uesSelectionnees = new Set(uesParcours.map(ue => ue.code));
    
    set({ parcoursSelectionne: parcoursNorm, uesSelectionnees });
  }else{
  // Mode consultation : multi-select (toggle dans un tableau)
      const current = Array.isArray(parcoursSelectionne) ? parcoursSelectionne : [parcoursSelectionne];
      let newParcours;
      if (current.includes(parcoursNorm)) {
        // Retirer (mais garder au moins 1)
        newParcours = current.filter(p => p !== parcoursNorm);
        if (newParcours.length === 0) newParcours = [parcoursNorm]; // garder au moins un
      } else {
        newParcours = [...current, parcoursNorm];
      }
      
      // Sélectionner les UEs de tous les parcours sélectionnés
      const uesParcours = ues.filter(ue => 
        ue.semestre === semestreSelectionne && newParcours.includes(ue.parcours)
      );
      const uesSelectionnees = new Set(uesParcours.map(ue => ue.code));
      set({ parcoursSelectionne: newParcours, uesSelectionnees });
    }
  },
  



  selectSemestre: (semestre) => {
    const { ues, parcoursSelectionne , editMode} = get();
    // Normaliser le parcours pour le filtre
    const parcoursArray = Array.isArray(parcoursSelectionne) ? parcoursSelectionne : [parcoursSelectionne];
    // Sélectionner automatiquement les UEs du parcours pour le nouveau semestre
    const uesParcours = ues.filter(ue => 
      ue.semestre === semestre && parcoursArray.includes(ue.parcours)
    );
    const uesSelectionnees = new Set(uesParcours.map(ue => ue.code));
    
    set({ semestreSelectionne: semestre, uesSelectionnees });
  },



  selectGroupe: (groupe) => set({ groupeSelectionne: groupe }),

  toggleUE: (code) => set((state) => {
    const next = new Set(state.uesSelectionnees);
    next.has(code) ? next.delete(code) : next.add(code);
    return { uesSelectionnees: next };
  }),

  selectionnerToutesUEs: () => {
    const uesParcours = get().getUEsParcours();
    set((state) => {
      const next = new Set(state.uesSelectionnees);
      uesParcours.forEach(ue => next.add(ue.code));
      return { uesSelectionnees: next };
    });
  },

  deselectionnerToutesUEs: () => {
    const uesParcours = get().getUEsParcours();
    set((state) => {
      const next = new Set(state.uesSelectionnees);
      uesParcours.forEach(ue => next.delete(ue.code));
      return { uesSelectionnees: next };
    });
  },

  deselectUE: (code) => set((state) => {
    const next = new Set(state.uesSelectionnees);
    next.delete(code);
    return { uesSelectionnees: next };
  }),

  resetSelections: () => set({ uesSelectionnees: new Set() }),

  // === CRUD CRÉNEAUX ===
  addCreneau: (creneauData) => {
    set((state) => {
      const id = `${creneauData.ue}-${creneauData.type}-${Date.now()}`;
      const newUesSelectionnees = new Set(state.uesSelectionnees);
      newUesSelectionnees.add(creneauData.ue);
      
      let newCreneau = { id, ...creneauData };
      
      if (creneauData.type === "TD" && !creneauData.groupe) {
        const existingTDs = state.creneaux.filter(c => 
          c.ue === creneauData.ue && c.semestre === creneauData.semestre && c.type === "TD"
        );
        const groupeNums = existingTDs.map(c => parseInt(c.groupe?.replace("TD", "") || "0"));
        const nextNum = groupeNums.length > 0 ? Math.max(...groupeNums) + 1 : 1;
        newCreneau.groupe = `TD${nextNum}`;
      }
      
      let newCreneaux = [...state.creneaux, newCreneau];
      
      if (newCreneau.type === "TD") {
        newCreneaux = recalculerGroupesTD(newCreneaux, creneauData.ue, creneauData.semestre);
      }
      
      return { 
        previousCreneaux: [...state.creneaux],
        creneaux: newCreneaux,
        uesSelectionnees: newUesSelectionnees
      };
    });
    const { ues, creneaux } = get();
   
  },

  updateCreneau: (creneauId, updates) => {
    set((state) => ({
      previousCreneaux: [...state.creneaux],
      creneaux: state.creneaux.map(c => c.id === creneauId ? { ...c, ...updates } : c)
    }));
    const { ues, creneaux } = get();
   
  },
   
// Ajouter 2 créneaux consécutifs avec le même groupe TD
 addDoubleCreneaux: (creneauData1, creneauData2) => {
    set((state) => {
      const timestamp = Date.now();
      const newUesSelectionnees = new Set(state.uesSelectionnees);
      newUesSelectionnees.add(creneauData1.ue);
      
      const existingTDs = state.creneaux.filter(c => 
        c.ue === creneauData1.ue && c.semestre === creneauData1.semestre && c.type === "TD"
      );
      const groupeNums = existingTDs.map(c => parseInt(c.groupe?.replace("TD", "") || "0"));
      const nextNum = groupeNums.length > 0 ? Math.max(...groupeNums) + 1 : 1;
      const groupe = `TD${nextNum}`;
      
      const id1 = `${creneauData1.ue}-TD-${timestamp}-a`;
      const id2 = `${creneauData2.ue}-TD-${timestamp}-b`;
      
      let newCreneaux = [
        ...state.creneaux, 
        { id: id1, ...creneauData1, groupe },
        { id: id2, ...creneauData2, groupe }
      ];
      
      newCreneaux = recalculerGroupesTD(newCreneaux, creneauData1.ue, creneauData1.semestre);
      
      return { 
        previousCreneaux: [...state.creneaux],
        creneaux: newCreneaux,
        uesSelectionnees: newUesSelectionnees
      };
    });
    const { ues, creneaux } = get();
   
  },


  deleteCreneau: (creneauId) => {
    set((state) => {
      const creneauSupprime = state.creneaux.find(c => c.id === creneauId);
      let newCreneaux = state.creneaux.filter(c => c.id !== creneauId);
      
      if (creneauSupprime && creneauSupprime.type === "TD") {
        newCreneaux = recalculerGroupesTD(newCreneaux, creneauSupprime.ue, creneauSupprime.semestre);
      }
      
      return {
        previousCreneaux: [...state.creneaux],
        creneaux: newCreneaux
      };
    });
    const { ues, creneaux } = get();
   
  },

  // === EXPORT CSV ===
  exportCSV: () => {
    const { ues, creneaux, parcoursSelectionne } = get();

    
    // Ordre chronologique : jour puis heure
    const JOUR_ORDRE = { "Lundi": 0, "Mardi": 1, "Mercredi": 2, "Jeudi": 3, "Vendredi": 4 };
    const getChronoValue = (jour, heure) => JOUR_ORDRE[jour] * 100 + heure;
    
const lines = ["UE,Parcours,Cm,Td1,Td2,Td3,Td4,Td5"];

    // Boucler sur les deux semestres
    ["S1", "S2"].forEach(semestre => {



    // Grouper créneaux par UE
    const creneauxParUE = {};
    creneaux
      .filter(c => c.semestre === semestre)
      .forEach(c => {
        if (!creneauxParUE[c.ue]) creneauxParUE[c.ue] = { cm: [], td: {} };
        const slot = `${JOUR_TO_CODE[c.jour]}${String(c.heure).padStart(2, '0')}`;
        
        if (c.type === "CM") {
          creneauxParUE[c.ue].cm.push(slot);
        } else if (c.type === "TD" && c.groupe) {
          if (!creneauxParUE[c.ue].td[c.groupe]) {
            creneauxParUE[c.ue].td[c.groupe] = { slots: [], minChrono: Infinity };
          }
          creneauxParUE[c.ue].td[c.groupe].slots.push(slot);
          // Calculer le créneau le plus tôt de ce groupe
          const chronoValue = getChronoValue(c.jour, c.heure);
          if (chronoValue < creneauxParUE[c.ue].td[c.groupe].minChrono) {
            creneauxParUE[c.ue].td[c.groupe].minChrono = chronoValue;
          }
        }
      });

    // Construire CSV
   
    lines.push(`-- Semestre ${semestre.slice(1)} --,,,,,`);

    ues.filter(ue => ue.semestre === semestre).forEach(ue => {
      const data = creneauxParUE[ue.code] || { cm: [], td: {} };
      const cmSlots = data.cm.join(" ");
      const parcours = ue.parcours === "autre" ? "" : ue.parcours;
      
      // Trier les groupes TD par leur créneau le plus tôt
      const groupesTries = Object.entries(data.td)
        .sort((a, b) => a[1].minChrono - b[1].minChrono)
        .map(([_, groupeData]) => {
            const CODES = { "lu": 0, "ma": 1, "me": 2, "je": 3, "ve": 4 };
            const sorted = groupeData.slots.sort((a, b) => {
              const valA = CODES[a.substring(0,2)] * 100 + parseInt(a.substring(2));
              const valB = CODES[b.substring(0,2)] * 100 + parseInt(b.substring(2));
              return valA - valB;
            });
            return sorted.join(" ");
          });
      lines.push(`${ue.code},${parcours},${cmSlots},${groupesTries[0] || ""},${groupesTries[1] || ""},${groupesTries[2] || ""},${groupesTries[3] || ""},${groupesTries[4] || ""}`);
    });
 });
    // Télécharger
    const parcoursNom = Array.isArray(parcoursSelectionne) ? parcoursSelectionne.join("_") : parcoursSelectionne;
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `emploi_du_temps_${parcoursNom}.csv`;
    link.click();
    saveCSVToServer(ues, creneaux);
  },





  // === GETTERS ===
  getUEsCommunes: () => {
    const { ues, semestreSelectionne } = get();
    return ues.filter(ue => ue.semestre === semestreSelectionne && ue.parcours === "autre");
  },

  getUEsParcours: () => {
    const { ues, semestreSelectionne, parcoursSelectionne } = get();
    const parcoursArray = Array.isArray(parcoursSelectionne) ? parcoursSelectionne : [parcoursSelectionne];
    return ues.filter(ue => ue.semestre === semestreSelectionne && parcoursArray.includes(ue.parcours));
},
  // Retourne les créneaux des UEs sélectionnées
  getCreneauxParcours: () => {
    const { creneaux, semestreSelectionne, uesSelectionnees } = get();
    
    
    if (uesSelectionnees.size === 0 ) return [];
    
   
    return creneaux
      .filter(c => 
        c.semestre === semestreSelectionne && 
        uesSelectionnees.has(c.ue) )
      
      .map(c => ({
        ...c,
        isCommune: false
      }));
  },


  getCreneauxVisibles: () => {
  const { creneaux, semestreSelectionne, uesSelectionnees, groupeSelectionne, groupesParUE, isSharedView } = get();

  return creneaux.filter(c => {
    if (c.semestre !== semestreSelectionne) return false;
    
    // Comparaison insensible à la casse 
    const ueNorm = c.ue.toLowerCase();
    const ueSelectionnee = [...uesSelectionnees].some(u => u.toLowerCase() === ueNorm);
    if (!ueSelectionnee) return false;
    
    if (c.type === "TD") {
      if (isSharedView && Object.keys(groupesParUE).length > 0) {
        // ✅ Chercher le groupe avec la clé normalisée
        const groupeCible = groupesParUE[ueNorm] || groupesParUE[c.ue.toUpperCase()];
        if (groupeCible && c.groupe !== groupeCible) return false;
      } else {
        if (groupeSelectionne && c.groupe !== groupeSelectionne) return false;
      }
    }
    
    return true;
  });
},

  // === PARTAGE URL ===
  isSharedView: false,

  generateShareURL: () => {
  const { uesSelectionnees, semestreSelectionne, groupeSelectionne } = get();
  
  const params = new URLSearchParams();
  params.set('S', semestreSelectionne);
  
  let index = 1;
  [...uesSelectionnees].forEach(ueCode => {
    params.set(`UE${index}`, ueCode.toUpperCase());
     params.set(`GR${index}`, 1);//tjr groupe1 par defaut 
    
    index++;
  });
  
  const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
  return url;
},

  applyShareParams: (searchParams) => {
  try {
    const params = new URLSearchParams(searchParams);
    
    const uesSelectionnees = new Set();
    const groupesParUE = {}; // { "aps": "TD1", "cpa": "TD2" }
    
    let i = 1;
    while (params.has(`UE${i}`)) {
      const ueCode = params.get(`UE${i}`).toLowerCase(); // normaliser
      const grNum = params.get(`GR${i}`) || "1";
      uesSelectionnees.add(ueCode);
      groupesParUE[ueCode] = `TD${grNum}`;
      i++;
    }
    
    const semestre = params.get('S') || "S1";
    
    set({
      uesSelectionnees,
      semestreSelectionne: semestre,
      groupesParUE,        // nouveau champ pour filtrer par UE
      isSharedView: true,
      editMode: false,
    });
    
    return true;
  } catch (e) {
    console.error("Erreur parsing URL:", e);
    return false;
  }
},


}));