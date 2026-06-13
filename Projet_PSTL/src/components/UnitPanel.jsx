import { useStore } from "../lib/store.js";
import {
  CheckSquare,
  Square,
  
  Lock,
  
  Plus,
  Minus,
} from "lucide-react";

function UEItem({ ue, isSelected, isCommune, onClick }) {
  return (
    <div className="relative group">
      <div
        onClick={onClick}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-all duration-150 ${
          isCommune
            ? "bg-gray-50 border-gray-200 cursor-default"
            : isSelected
              ? "bg-blue-50 border-blue-200 shadow-sm cursor-pointer"
              : "bg-white border-gray-100 hover:border-gray-300 hover:shadow-sm cursor-pointer"
        }`}
      >
        {isCommune ? (
          <CheckSquare className="h-4 w-4 text-gray-400 flex-shrink-0" />
        ) : isSelected ? (
          <CheckSquare className="h-4 w-4 text-blue-500 flex-shrink-0" />
        ) : (
          <Square className="h-4 w-4 text-gray-300 flex-shrink-0" />
        )}
        <span
          className={`text-xs font-medium truncate ${
            isCommune
              ? "text-gray-500"
              : isSelected
                ? "text-blue-700"
                : "text-gray-600"
          }`}
        >
          {ue.code}
        </span>
        {isCommune && (
          <Lock className="h-3 w-3 text-gray-300 ml-auto flex-shrink-0" />
        )}
      </div>

      <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded-md whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 pointer-events-none">
        {ue.code}
        <div className="absolute left-1/2 -translate-x-1/2 top-full border-4 border-transparent border-t-gray-900"></div>
      </div>
    </div>
  );
}



export function UnitsPanel() {
  const {
   
    
    getUEsParcours,
    uesSelectionnees,
    toggleUE,
   
    selectionnerToutesUEs,
    deselectionnerToutesUEs,
    
    semestreSelectionne,
    selectSemestre,
    parcoursSelectionne,
    editMode,
  } = useStore();

  
  const uesParcours = getUEsParcours();

 //Label du parcours (gère string et array)
  const parcoursLabel = Array.isArray(parcoursSelectionne) 
    ? parcoursSelectionne.map(p => p.toUpperCase()).join(", ")
    : parcoursSelectionne.toUpperCase();

  // Compteur pour le parcours actuel
  const uesParcoursSelectionnees = uesParcours.filter((ue) =>
    uesSelectionnees.has(ue.code),
  ).length;



  return (
    <div className="w-56 border-l border-gray-200 flex flex-col  overflow-hidden">
      {/* semestre */}
      <div className="p-3 bg-white border-b border-gray-200">
        <div className="flex bg-gray-100 rounded-lg p-0.5">
          {["S1", "S2"].map((sem) => (
            <button
              key={sem}
              onClick={() => selectSemestre(sem)}
              className={`flex-1 py-2 text-xs font-semibold rounded-md transition-all duration-200 ${
                semestreSelectionne === sem
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Sem. {sem.slice(1)}
            </button>
          ))}
        </div>
      </div>


       
   

      {/* Actions */}
      <div className="px-3 py-2 bg-white border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-gray-700 truncate max-w-[100px]"
              title={parcoursLabel}>{parcoursLabel}
            </span>
            <span className="text-[10px] text-gray-400">
              {uesParcoursSelectionnees}/{uesParcours.length}
            </span>
          </div>
          <div className="flex gap-1">
            <button
              onClick={selectionnerToutesUEs}
              className="p-1.5 text-green-600 hover:bg-green-50 rounded-md transition-colors"
              title="Tout sélectionner"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={deselectionnerToutesUEs}
              className="p-1.5 text-red-500 hover:bg-red-50 rounded-md transition-colors"
              title="Tout désélectionner"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

     {/* Liste des UEs */}
      <div className="flex-1 overflow-y-auto bg-white p-3">
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 mb-2">
            <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
            <span className="text-[10px] font-semibold text-gray-600 uppercase tracking-wide truncate">
              {parcoursLabel}
            </span>
            <span className="text-[10px] text-gray-400 ml-auto">
              {uesParcoursSelectionnees}/{uesParcours.length}
            </span>
          </div>

            {uesParcours.length === 0 ? (
              <div className="text-[10px] text-gray-400 italic text-center py-3">
                Aucune
              </div>
            ) : (
              <div className="space-y-1">
                {uesParcours.map((ue) => (
                  <UEItem
                    key={ue.code}
                    ue={ue}
                    isSelected={uesSelectionnees.has(ue.code)}
                    isCommune={false}
                    onClick={() => toggleUE(ue.code)}
                  />
                ))}
              </div>
            )}
          
</div>
</div>
</div>
          );
        }
          