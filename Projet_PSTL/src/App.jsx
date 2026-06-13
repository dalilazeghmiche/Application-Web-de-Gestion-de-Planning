import { Header } from './components/Header'
import { SettingsPanel } from './components/SettingsPanel'
import './App.css'
import { UnitsPanel } from './components/UnitPanel';
import { useEffect } from 'react';
import { useStore } from './lib/store';
import { PlanningGrid } from './components/PlanningGrid';
import { CreneauFormModal } from './components/CreneauForm';
import { DeleteConfirmModal } from './components/Deleteconfirmmodal';
import { MoveConfirmModal } from './components/Moveconfirmmodal';
import { ResetConfirmModal } from './components/ResetConfirmmodal';

//Initialise les données (CSV ou base de données)
//Gère le mode partage (?share= dans l’URL)
//Organise toute la structure visuelle de l’application

function App() {
   const { initData , applyShareParams, isSharedView} = useStore()
  
 useEffect(() => {
  const load = async () => {
    const searchParams= window.location.search;
    const isSharedURL = searchParams.includes('UE1=') || searchParams.includes('share=');
    //si url partagee, appliquer isSharedView immediatement et groupesParUE
    //avant meme de charger les donnees -> evite le flash de vue admin 
    if(isSharedURL && searchParams.includes('UE1=')){
     const params= new URLSearchParams(searchParams);
     const uesSelectionnees=new Set();
     const groupesParUE={};
     let i =1;
     while (params.has(`UE${i}`)) {
        const ueCode = params.get(`UE${i}`).toLowerCase();
        const grNum = params.get(`GR${i}`) || "1";
        uesSelectionnees.add(ueCode);
        groupesParUE[ueCode] = `TD${grNum}`;
        i++;
      }
      const semestre = params.get('S') || "S1";

      // Tout est défini avant le premier await
      useStore.setState({ 
        isSharedView: true, 
        groupesParUE,
        uesSelectionnees,
        semestreSelectionne: semestre,
        editMode: false
      });
    } else if (isSharedURL) {
      useStore.setState({ isSharedView: true });
    }

    // 1. Charger CSV local
    await initData();
    
    // 2. Essayer DB
    try {
      const response = await fetch("http://localhost:8090/voeuxweb/get_data.php");
      const result = await response.json();
      if (result.status === "success" && result.rawCsv) {
        await initData(null, result.rawCsv);
      }
    } catch (e) {
      console.info("DB inaccessible");
    }

    // 3. Réappliquer les params après chargement des données
    // (pour s'assurer que uesSelectionnees correspond aux UEs chargées)
    if (searchParams.includes('UE1=')) {
      applyShareParams(searchParams);
    } else {
      const params = new URLSearchParams(searchParams);
      const shareParam = params.get('share');
      if (shareParam) applyShareParams(shareParam);
    }
  };
  load();
}, []);
  
  //juste le header minimal + la grille planning
  if (isSharedView) {
    return (
      <div className="w-screen h-screen flex flex-col bg-gray-100">
        <Header />
        <main className="flex-1 overflow-hidden">
          <PlanningGrid />
        </main>
      </div>
    );
  }
 
  return (
    <div className="w-screen h-screen flex flex-col bg-gray-100">
      {/* Header (hauteur automatique) */}
      <Header />

      {/* Zone restante = écran - header */}
      <div className="flex flex-1 overflow-hidden">
        <SettingsPanel />

        <main className="flex-1 overflow-hidden">
          {/* contenu principal */}
          <PlanningGrid />
        </main>
        <UnitsPanel />
      </div>
      <CreneauFormModal />
      <DeleteConfirmModal />
      <MoveConfirmModal />
      <ResetConfirmModal />
    </div>
  );
}


export default App
