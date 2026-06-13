import { useStore } from "../lib/store";
import { Download, Edit, Eye, Plus, Calendar, RotateCcw, Undo2, Share2, Link2, Check} from "lucide-react";
import React, {useState} from "react";

export function Header() {
  const { editMode, toggleEditMode, openCreneauForm, exportCSV, openResetConfirm, undo, previousCreneaux, isSharedView, generateShareURL} = useStore();
  const [copied, setCopied] = useState(false);//Permet d’afficher "Copié !" après partage.
  const handleNouveau = () => {
    openCreneauForm();
  }


const handleShare = async () => {
    const url = generateShareURL();
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback: prompt
      prompt("Copiez ce lien pour partager l'emploi du temps :", url);
    }
  };


  return (
    <header className="bg-white border-b border-gray-200 w-full">
      <div className="px-6 py-1">
        <div className="flex items-center justify-between">
          {/* Logo + Titre */}
          <div className="flex items-center gap-4">

              <Calendar className="h-6 w-6 text-gray-700" />
            
            <div>
              <div className="flex items-center gap-">
                <h1 className="text-lg font-bold text-gray-700">Planning M1 Informatique</h1>
                
              </div>
              <div className="flex items-center gap-2 ">
                <span
                  className={`inline-flex items-center gap-1 text-xs font-medium ${
                    isSharedView ? "text-purple-600" : editMode ? "text-green-600" :"text-gray-500"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isSharedView ? "bg-purple-500" : editMode ? "bg-green-500 animate-pulse" : "bg-gray-400"
                    }`}
                  ></span>
                  {isSharedView ? "Vue partagée" : editMode ?  "Mode Édition" : "Consultation"}
                </span>
               
              </div>
            </div>
          </div>

          
          <div className="flex items-center gap-2">
           {!isSharedView && (
            <button
              onClick={toggleEditMode}
              className={`
                px-3 py-1 text-sm font-medium rounded-lg flex items-center gap-2 transition-all duration-200
                ${
                  editMode
                    ? "bg-green-50 text-green-700 border border-green-200 hover:bg-green-100"
                    : "bg-gray-50  border border-gray-200 hover:bg-gray-100 hover:border-gray-300"
                }
              `}
            >
              {editMode ? (
                <>
                  <Eye className="h-4 w-4" />
                  <span>Consultation</span>
                </>
              ) : (
                <>
                  <Edit className="h-4 w-4" />
                  <span>Édition</span>
                </>
              )}
            </button>
           )}
           
            {editMode && !isSharedView &&(
              <>
                <button 
                  className={`px-3 py-1 text-sm font-medium rounded-lg flex items-center gap-2 border transition-all duration-200 ${
                    previousCreneaux 
                          ? "bg-white text-blue-600 border-blue-200 hover:bg-blue-50" 
                         : "bg-gray-50 text-gray-300 border-gray-200 cursor-not-allowed"
                          }`}
                  onClick={undo}
                  disabled={!previousCreneaux}
                  title="Annuler la dernière action"
                >
                  <Undo2 className="h-4 w-4" />
                  <span>Annuler</span>
                </button>

                <button 
                  className="px-3 py-1 text-sm font-medium rounded-lg flex items-center gap-2 bg-white hover:bg-gray-100 border border-gray-200 hover:border-gray-300 transition-all duration-200"













                  onClick={handleNouveau}
                >
                  <Plus className="h-4 w-4" />
                  <span>Nouveau</span>
                </button>

                <button 
                  className="px-3 py-1 text-sm font-medium rounded-lg flex items-center gap-2 bg-white text-amber-600 border border-amber-200 hover:bg-amber-50 transition-all duration-200"
                  onClick={openResetConfirm}
                  title="Réinitialiser l'emploi du temps"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Réinitialiser</span>
                </button>
              </>
            )}

           
            

           {!isSharedView && (
              <>
                <div className="w-px h-8 bg-gray-200 mx-1"></div>

{/* Bouton Partager */}
                <button
                  className={`px-3 py-1 text-sm font-medium rounded-lg flex items-center gap-2 border transition-all duration-200 ${
                    copied 
                      ? "bg-green-50 text-green-600 border-green-200" 
                      : "bg-white text-purple-600 border-purple-200 hover:bg-purple-50"
                  }`}
                  title="Copier le lien de partage"
                  onClick={handleShare}
                >
                  {copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
                  <span>{copied ? "Copié !" : "Partager"}</span>
                </button>

                <button
                  className="px-3 py-1 text-sm font-medium rounded-lg flex items-center gap-2 bg-white  border border-gray-200 hover:bg-gray-50 hover:border-gray-300 transition-all duration-200"
                  title="Exporter le planning en CSV"
                  onClick={exportCSV}
                >
                  <Download className="h-4 w-4" />
                  <span>Export</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}