import { useStore } from "../lib/store";
import { RotateCcw, X, AlertTriangle } from "lucide-react";

export function ResetConfirmModal() {
  const { showResetConfirm, closeResetConfirm, resetToInitial } = useStore();

  if (!showResetConfirm) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={closeResetConfirm} />
      
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-1.5 border-b border-gray-100 bg-amber-50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-100 rounded-full">
              <RotateCcw className="h-5 w-5 text-amber-600" />
            </div>
            <h2 className="font-semibold text-gray-900">Réinitialiser</h2>
          </div>
          <button onClick={closeResetConfirm} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-white/50 rounded-lg">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <p className="text-gray-600 mb-4">
            Voulez-vous vraiment réinitialiser l'emploi du temps ?
          </p>
          
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-amber-700">
                <p className="font-medium mb-1">Toutes vos modifications seront perdues :</p>
                <ul className="list-disc list-inside text-amber-600 space-y-0.5">
                  <li>Créneaux ajoutés</li>
                  <li>Créneaux modifiés</li>
                  <li>Créneaux supprimés</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={closeResetConfirm}
              className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50"
            >
              Annuler
            </button>
            <button
              onClick={resetToInitial}
              className="flex-1 px-4 py-3 bg-amber-600 text-white rounded-xl text-sm font-semibold hover:bg-amber-700 flex items-center justify-center gap-2"
            >
              <RotateCcw className="h-4 w-4" />
              Réinitialiser
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}