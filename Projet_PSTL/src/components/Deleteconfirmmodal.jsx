import { useStore } from "../lib/store";
import { VALUE_TO_HEURE } from "../lib/constantes";
import { AlertTriangle, X, Trash2 } from "lucide-react";

export function DeleteConfirmModal() {
  const { showDeleteConfirm, closeDeleteConfirm, creneauToDelete, deleteCreneau } = useStore();

  if (!showDeleteConfirm || !creneauToDelete) return null;

  const handleConfirm = () => {
    deleteCreneau(creneauToDelete.id);
    closeDeleteConfirm();
  };

  const heure = VALUE_TO_HEURE[creneauToDelete.heure] || `${creneauToDelete.heure}h`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={closeDeleteConfirm} />
      
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-1.5 border-b border-gray-100 bg-red-50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-100 rounded-full">
              <AlertTriangle className="h-5 w-5 text-red-600" />
            </div>
            <h2 className="font-semibold text-gray-900">Supprimer le créneau</h2>
          </div>
          <button onClick={closeDeleteConfirm} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-white/50 rounded-lg transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>


        <div className="px-6 py-4">
          <p className="text-gray-600 mb-4">
             Voulez-vous vraiment supprimer ce créneau ?
          </p>
          
          {/* Détails */}
          <div className="bg-gray-50 rounded-xl p-4 mb-6 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">UE</span>
              <span className="font-semibold text-gray-900">{creneauToDelete.ue}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Type</span>
              <span className="font-semibold text-gray-900">{creneauToDelete.type}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Créneau</span>
              <span className="font-semibold text-gray-900">{creneauToDelete.jour} à {heure}</span>
            </div>
            {creneauToDelete.groupe && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Groupe</span>
                <span className="font-semibold text-gray-900">{creneauToDelete.groupe}</span>
              </div>
            )}
          </div>

          <p className="text-sm text-red-600 mb-6 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" />
            Cette action est irréversible.
          </p>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={closeDeleteConfirm}
              className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
            >
              Annuler
            </button>
            <button
              onClick={handleConfirm}
              className="flex-1 px-4 py-3 bg-red-600 text-white rounded-xl text-sm font-semibold hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
            >
              <Trash2 className="h-4 w-4" />
              Supprimer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}