import { useStore } from "../lib/store";
import { PARCOURS } from "../lib/constantes";
import { ChevronRight } from "lucide-react";

export function SettingsPanel() {
  const { parcoursSelectionne, selectParcours , editMode} = useStore();


//Helper pour vérifier si un parcours est sélectionné( gere string et array)
const isParcoursSelected = (id) =>{
  if(Array.isArray(parcoursSelectionne)){
  return parcoursSelectionne.includes(id);
}
return parcoursSelectionne === id;
}
  // Grouper les parcours par catégorie 
  const parcoursAvecCount = PARCOURS.map(p => ({
    ...p,
 
  }));

  return (
    <div className="w-50 border-r border-gray-200 flex flex-col bg-white">
      
      {/*titre */}
      <div className="px-4 py-1 border-b border-gray-100">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
          Parcours
        </span>
        {!editMode && (
          <span className="text-[9px] text-gray-400 ml-2">(multi-sélection)</span>
        )}
      </div>

      {/* Liste des parcours */}
      <div className="flex-1 overflow-y-auto p-2">
        <div className="space-y-1">
          {parcoursAvecCount.map((p) => {
            const isSelected = isParcoursSelected(p.id);
            
            return (
              <button
                key={p.id}
                onClick={() => selectParcours(p.id)}
                className={`w-full group flex items-center gap-3 px-2 py-1.5 rounded-lg transition-all duration-200 ${
                  isSelected
                    ? "  text-gray-700 border border-gray-200  "
                    : "bg-white border border-gray-200  border border-transparent hover:border-gray-200"
                }`}
              >
               
                <div className={`w-2 h-2 rounded-full flex-shrink-0 transition-colors ${
                  isSelected 
                    ? "bg-green-300" 
                    : "bg-gray-300 group-hover:bg-green-300"
                }`} />
                
               
                <div className="flex-1 text-left ">
                  <div className={`font-semibold text-sm ${
                    isSelected ? "text-black" : "text-gray-700"
                  }`}>
                    {p.id.toUpperCase()}
                  </div>
                  
                </div>

             
                <ChevronRight className={`h-4 w-4 flex-shrink-0 transition-all ${
                  isSelected 
                    ? "text-black opacity-100" 
                    : "text-gray-300 opacity-0 group-hover:opacity-100"
                }`} />
              </button>
            );
          })}
        </div>
      </div>

  
    </div>
  );
}