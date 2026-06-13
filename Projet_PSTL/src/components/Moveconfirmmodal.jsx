import { useStore } from "../lib/store";
import { VALUE_TO_HEURE } from "../lib/constantes";
import { Move, X, ArrowRight } from "lucide-react";

export function MoveConfirmModal() {
  const { showMoveConfirm, closeMoveConfirm, moveData, confirmMove } = useStore();

  if (!showMoveConfirm || !moveData) return null;

  const { creneau, newJour, newHeure } = moveData;
  const oldHeure = VALUE_TO_HEURE[creneau.heure] || `${creneau.heure}h`;
  const newHeureStr = VALUE_TO_HEURE[newHeure] || `${newHeure}h`;

  const handleConfirm = () => {
    confirmMove();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={closeMoveConfirm} />
      
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-1.5 border-b border-gray-100 bg-blue-50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-full">
              <Move className="h-5 w-5 text-blue-600" />
            </div>
            <h2 className="font-semibold text-gray-900">Déplacer le créneau</h2>
          </div>
          <button onClick={closeMoveConfirm} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-white/50 rounded-lg transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="px-6  py-4">
          <p className="text-gray-600 mb-4">
            Voulez-vous déplacer ce créneau ?
          </p>
          
          {/* Détails du créneau */}
          <div className="bg-gray-50 rounded-xl px-4 py-2 mb-4">
            <div className="text-sm font-semibold text-gray-900 mb-2">{creneau.ue}</div>
            <div className="text-xs text-gray-500">
              {creneau.type} • {creneau.parcours.toUpperCase()}
              {creneau.groupe && ` • ${creneau.groupe}`}
            </div>
          </div>

          {/* Ancien → Nouveau */}
          <div className="flex items-center gap-3 mb-6">
            <div className="flex-1 bg-red-50 rounded-lg px-3 py-1  text-center">
              <div className="text-xs text-red-500 font-medium mb-1">Avant</div>
              <div className="text-sm font-semibold text-red-700">{creneau.jour}</div>
              <div className="text-xs text-red-600">{oldHeure}</div>
            </div>
            
            <ArrowRight className="h-5 w-5 text-gray-400 flex-shrink-0" />
            
            <div className="flex-1 bg-green-50 rounded-lg  px-3 py-1 text-center">
              <div className="text-xs text-green-500 font-medium mb-1">Après</div>
              <div className="text-sm font-semibold text-green-700">{newJour}</div>
              <div className="text-xs text-green-600">{newHeureStr}</div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={closeMoveConfirm}
              className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
            >
              Annuler
            </button>
            <button
              onClick={handleConfirm}
              className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
            >
              <Move className="h-4 w-4" />
              Déplacer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}