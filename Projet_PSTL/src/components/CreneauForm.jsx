import { useState, useEffect, useRef } from "react";
import { useStore } from "../lib/store";
import { PARCOURS, JOURS, TYPES_COURS, HEURE_TO_VALUE, VALUE_TO_HEURE } from "../lib/constantes";
import { X, Clock, BookOpen, Calendar, GraduationCap, Lock, ChevronDown, Check, Search } from "lucide-react";

const HEURES_OPTIONS = ["08:30", "10:45", "13:45", "16:00", "18:15"];

// Dropdown Custom optimisé
function CustomSelect({ value, onChange, options, placeholder, disabled = false, searchable = false, renderOption, renderSelected }) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setIsOpen(false);
        setSearch("");
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtered = searchable && search
    ? options.filter(o => (o.label || o.id || o).toLowerCase().includes(search.toLowerCase()))
    : options;

  const selected = options.find(o => (o.id || o) === value);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`w-full px-4 py-2.5 bg-white border rounded-xl text-sm text-left flex items-center gap-3 transition-all ${
          disabled ? "opacity-50 cursor-not-allowed border-gray-200 bg-gray-50" 
          : isOpen ? "border-indigo-500 ring-2 ring-indigo-100" 
          : "border-gray-200 hover:border-gray-300"
        }`}
      >
        <span className={`flex-1 truncate ${!value ? "text-gray-400" : "text-gray-900"}`}>
          {selected ? (renderSelected ? renderSelected(selected) : (selected.label || selected.id)) : placeholder}
        </span>
        <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <div className="absolute z-50 w-full mt-2 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
          {searchable && (
            <div className="p-2 border-b border-gray-100">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Rechercher..."
                  className="w-full pl-9 pr-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  autoFocus
                />
              </div>
            </div>
          )}
          <div className="max-h-60 overflow-y-auto py-1">
            {filtered.length === 0 ? (
              <div className="px-4 py-3 text-sm text-gray-500 text-center">Aucun résultat</div>
            ) : filtered.map((option) => {
              const val = option.id || option;
              const isSel = value === val;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => { onChange(val); setIsOpen(false); setSearch(""); }}
                  className={`w-full px-4 py-2.5 text-left flex items-center gap-3 transition-colors ${
                    isSel ? "bg-indigo-50 text-indigo-700" : "hover:bg-gray-50 text-gray-700"
                  }`}
                >
                  {renderOption ? renderOption(option, isSel) : (
                    <>
                      <span className="flex-1">{option.label || option.id}</span>
                      {isSel && <Check className="h-4 w-4 text-indigo-600" />}
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export function CreneauFormModal() {
  const { 
    showCreneauForm, closeCreneauForm, creneauFormData,
    ues, semestreSelectionne, parcoursSelectionne, addCreneau, addDoubleCreneaux, updateCreneau,
  } = useStore();

  const [formData, setFormData] = useState({ ue: "", type: "CM", jour: "", heure: "" , heure2:""});
  const [bloc4h, setBloc4h] = useState(false);


  const editingCreneau = creneauFormData?.editingCreneau;
  const isEditMode = !!editingCreneau;
  const isFromCell = creneauFormData?.isFromCell && !isEditMode;

  // Parcours actuel 
  const parcours = isEditMode ? editingCreneau.parcours : (Array.isArray(parcoursSelectionne) ? parcoursSelectionne[0]: parcoursSelectionne);
  const parcoursInfo = PARCOURS.find(p => p.id === parcours);

//paires consecutives valides
const PAIRES_CONSECUTIVES = {
  "08:30" : "10:45",
  "10:45" : "13:45",
  "13:45" : "16:00", 
  "16:00" : "18:15"
};




  // Préremplir le formulaire
  useEffect(() => {
    if (!showCreneauForm) return;
     setBloc4h(false);
    if (isEditMode) {
      setFormData({
        ue: editingCreneau.ue || "",
        type: editingCreneau.type || "CM",
        jour: editingCreneau.jour || "",
        heure: VALUE_TO_HEURE[editingCreneau.heure] || "", 
        heure2: "",
      });
    } else {
      setFormData({
        ue: "", type: "CM",
        jour: creneauFormData?.jour || "",
        heure: creneauFormData?.heure || "",
        heure2:"",
      });
    }
  }, [showCreneauForm, isEditMode, editingCreneau, creneauFormData]);

  // UEs disponibles selon le parcours 
  const uesDisponibles = ues.filter(ue => 
    ue.semestre === semestreSelectionne && 
    ue.parcours === parcours
  );

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

const handleHeureClick = (h) => {
  if(bloc4h){
    //en mode bloc 4h, selectionner la paire consecutive
    const next = PAIRES_CONSECUTIVES[h];
    if(next){
      setFormData(prev => ({...prev, heure:h, heure2:next}));
    }
    //si on clique sur 18:15 (pas de suivant ), ne rien faire en bloc 4h

  }else{
    setFormData(prev => ({...prev, heure:h, heure2:""}));
  }
};

const handleBloc4hToggle = () => {
    const newBloc = !bloc4h;
    setBloc4h(newBloc);
    if (!newBloc) {
      setFormData(prev => ({ ...prev, heure2: "" }));
    } else if (formData.heure && PAIRES_CONSECUTIVES[formData.heure]) {
      setFormData(prev => ({ ...prev, heure2: PAIRES_CONSECUTIVES[formData.heure] }));
    } else {
      setFormData(prev => ({ ...prev, heure: "", heure2: "" }));
    }
  };


  const handleSubmit = (e) => {
    e.preventDefault();
    const heureValue = HEURE_TO_VALUE[formData.heure];
    const data = {
      parcours,
      ue: formData.ue,
      type: formData.type,
      jour: formData.jour,
      heure: heureValue,
      semestre: semestreSelectionne,
    };
    
   if(isEditMode){
      updateCreneau(editingCreneau.id, data);
    } else if (bloc4h && formData.heure2) {
      const heureValue2 = HEURE_TO_VALUE[formData.heure2];
      const data2 = { ...data, heure: heureValue2 };
      addDoubleCreneaux(data, data2);
    } else {
      addCreneau(data);
    }
    closeCreneauForm();
  };




  if (!showCreneauForm) return null;

  const isValid = formData.ue && formData.jour && formData.heure && (!bloc4h || formData.heure2);


  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={closeCreneauForm} />
      
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
        {/* Header */}
        <div className={`flex items-center justify-between px-6 py-1.5 border-b border-gray-100 ${
          isEditMode ? "bg-gradient-to-r from-amber-50 to-orange-50" : "bg-gradient-to-r from-indigo-50 to-purple-50"
        }`}>
          <h2 className="text-lg font-semibold text-gray-900">
            {isEditMode ? "Modifier le créneau" : "Nouveau créneau"}
          </h2>
          <button onClick={closeCreneauForm} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-white/50 rounded-lg">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Parcours - Fixé au parcours sélectionné */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
              <GraduationCap className="h-4 w-4 text-indigo-500" />
              Parcours
              <span className="flex items-center gap-1 text-xs text-amber-600 ml-auto">
                <Lock className="h-3 w-3" /> Fixé
              </span>
            </label>
            <div className="px-4 py-2.5 bg-gray-100 border border-gray-200 rounded-xl text-sm text-gray-700 font-medium flex items-center gap-2">
              <span className="px-2 py-0.5 text-xs font-bold rounded bg-indigo-100 text-indigo-700">
                {parcours.toUpperCase()}
              </span>
              <span className="text-gray-600 truncate">
                {parcoursInfo?.nom.split(" - ")[1] || parcoursInfo?.nom || parcours}
              </span>
            </div>
          </div>

          {/* UE */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
              <BookOpen className="h-4 w-4 text-indigo-500" />
              Unité d'Enseignement
            </label>
            <CustomSelect
              value={formData.ue}
              onChange={(v) => handleChange("ue", v)}
              options={uesDisponibles.map(ue => ({ id: ue.code, label: ue.code }))}
              placeholder="Sélectionner une UE"
              searchable
              renderOption={(o, sel) => (
                <>
                  <span className={`font-medium flex-1 ${sel ? "text-indigo-700" : "text-gray-900"}`}>{o.id}</span>
                  {sel && <Check className="h-4 w-4 text-indigo-600" />}
                </>
              )}
              renderSelected={(o) => <span className="font-medium">{o.id}</span>}
            />
          </div>

          {/* Type */}
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">Type de cours</label>
            <div className="grid grid-cols-2 gap-3">
              {TYPES_COURS.map(t => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => { handleChange("type", t.id); if (t.id === "CM") { setBloc4h(false); setFormData(prev => ({ ...prev, heure2: "" })); } }}
                  className={`py-3 rounded-xl text-sm font-medium transition-all flex flex-col items-center gap-1 ${
                    formData.type === t.id
                      ? "bg-indigo-100 border-2 border-indigo-400 text-indigo-700 shadow"
                      : "bg-gray-50 border-2 border-gray-200 text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  <span className="font-bold text-base">{t.id}</span>
                  <span className="text-xs opacity-70">{t.label}</span>
                </button>
              ))}
            </div>
            {formData.type === "TD" && !isEditMode && (
              <div className="mt-3 space-y-2">
                
                <label className="flex items-center gap-2 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={bloc4h} 
                    onChange={handleBloc4hToggle}
                    className="w-4 h-4 rounded border-gray-300 accent-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="text-xs font-medium text-gray-700">
                    Bloc 4h (2 créneaux consécutifs, même groupe)
                  </span>
                </label>
              </div>
            )}
          
          </div>





          {/* Jour et Heure */}
          {isFromCell ? (
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <Calendar className="h-4 w-4 text-indigo-500" />
                Créneau
                <span className="flex items-center gap-1 text-xs text-amber-600 ml-auto">
                  <Lock className="h-3 w-3" /> Fixé
                </span>
              </label>
              <div className="flex gap-3">
                <div className="flex-1 px-4 py-2.5 bg-gray-100 border border-gray-200 rounded-xl text-sm text-gray-700 font-medium flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-gray-400" />
                  {formData.jour}
                </div>
                <div className="flex-1 px-4 py-2.5 bg-gray-100 border border-gray-200 rounded-xl text-sm text-gray-700 font-medium flex items-center gap-2">
                  <Clock className="h-4 w-4 text-gray-400" />
                  {formData.heure}
                </div>
              </div>
            </div>
          ) : (
            <>
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <Calendar className="h-4 w-4 text-indigo-500" />
                  Jour
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {JOURS.map(j => (
                    <button
                      key={j}
                      type="button"
                      onClick={() => handleChange("jour", j)}
                      className={`py-2.5 rounded-lg text-xs font-bold transition-all ${
                        formData.jour === j
                          ? "bg-indigo-100 text-indigo-700 ring-2 ring-indigo-400"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                    >
                      {j.slice(0, 3)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <Clock className="h-4 w-4 text-indigo-500" />
                  Heure
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {HEURES_OPTIONS.map(h => {
                    const isSelected1 = formData.heure === h;
                    const isSelected2 = formData.heure2 === h;
                    const isDisabledBloc = bloc4h && !PAIRES_CONSECUTIVES[h]; // 18:15 pas dispo en bloc 4h
                    
                    return (
                      <button
                        key={h}
                        type="button"
                        onClick={() => !isDisabledBloc && handleHeureClick(h)}
                        disabled={isDisabledBloc}
                        className={`py-2.5 rounded-lg text-xs font-bold transition-all ${
                          isSelected1
                            ? "bg-indigo-100 text-indigo-700 ring-2 ring-indigo-400"
                            : isSelected2
                              ? "bg-indigo-50 text-indigo-500 ring-2 ring-indigo-300"
                              : isDisabledBloc
                                ? "bg-gray-50 text-gray-300 cursor-not-allowed"
                                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        }`}
                      >
                        {h}
                      </button>
                    );
                  })}
                </div>
                {bloc4h && formData.heure && formData.heure2 && (
                  <p className="text-xs text-indigo-600 mt-2 font-medium">
                    📋 2 créneaux : {formData.heure} + {formData.heure2} (même groupe)
                  </p>
                )}
              </div>
            </>
          )}
          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={closeCreneauForm}
              className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={!isValid}
              className={`flex-1 px-4 py-3 rounded-xl text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                isEditMode 
                  ? "bg-amber-600 text-white hover:bg-amber-700"
                  : "bg-indigo-600 text-white hover:bg-indigo-700"
              }`}
            >
              {isEditMode ? "Modifier" : "Ajouter"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}