import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { useStore } from "../lib/store";
import {
  Plus,
  GripVertical,
  Pencil,
  Trash2,
  X,
  ChevronDown,
} from "lucide-react";
import { JOURS, HEURES_CONFIG } from "../lib/constantes";

const COLORS = [
  {
    bg: "bg-red-100",
    border: "border-red-300",
    text: "text-red-700",
    badge: "bg-red-200 text-red-700",
  },
  {
    bg: "bg-orange-100",
    border: "border-orange-300",
    text: "text-orange-700",
    badge: "bg-orange-200 text-orange-700",
  },
  {
    bg: "bg-amber-100",
    border: "border-amber-300",
    text: "text-amber-700",
    badge: "bg-amber-200 text-amber-700",
  },
  {
    bg: "bg-lime-100",
    border: "border-lime-300",
    text: "text-lime-700",
    badge: "bg-lime-200 text-lime-700",
  },
  {
    bg: "bg-green-100",
    border: "border-green-300",
    text: "text-green-700",
    badge: "bg-green-200 text-green-700",
  },
  {
    bg: "bg-emerald-100",
    border: "border-emerald-300",
    text: "text-emerald-700",
    badge: "bg-emerald-200 text-emerald-700",
  },
  {
    bg: "bg-teal-100",
    border: "border-teal-300",
    text: "text-teal-700",
    badge: "bg-teal-200 text-teal-700",
  },
  {
    bg: "bg-cyan-100",
    border: "border-cyan-300",
    text: "text-cyan-700",
    badge: "bg-cyan-200 text-cyan-700",
  },
  {
    bg: "bg-sky-100",
    border: "border-sky-300",
    text: "text-sky-700",
    badge: "bg-sky-200 text-sky-700",
  },
  {
    bg: "bg-blue-100",
    border: "border-blue-300",
    text: "text-blue-700",
    badge: "bg-blue-200 text-blue-700",
  },
  {
    bg: "bg-indigo-100",
    border: "border-indigo-300",
    text: "text-indigo-700",
    badge: "bg-indigo-200 text-indigo-700",
  },
  {
    bg: "bg-violet-100",
    border: "border-violet-300",
    text: "text-violet-700",
    badge: "bg-violet-200 text-violet-700",
  },
  {
    bg: "bg-purple-100",
    border: "border-purple-300",
    text: "text-purple-700",
    badge: "bg-purple-200 text-purple-700",
  },
  {
    bg: "bg-fuchsia-100",
    border: "border-fuchsia-300",
    text: "text-fuchsia-700",
    badge: "bg-fuchsia-200 text-fuchsia-700",
  },
  {
    bg: "bg-pink-100",
    border: "border-pink-300",
    text: "text-pink-700",
    badge: "bg-pink-200 text-pink-700",
  },
  {
    bg: "bg-rose-100",
    border: "border-rose-300",
    text: "text-rose-700",
    badge: "bg-rose-200 text-rose-700",
  },
];

const GRAY_COLOR = {
  bg: "bg-gray-100",
  border: "border-gray-300",
  text: "text-gray-500",
  badge: "bg-gray-200 text-gray-500",
};

const getColor = (ue, isCommune) => {
  if (isCommune) return GRAY_COLOR;
  let hash = 0;
  for (let i = 0; i < ue.length; i++)
    hash = ue.charCodeAt(i) + ((hash << 5) - hash);
  return COLORS[Math.abs(hash) % COLORS.length];
};

function Creneau({
  creneau,
  editMode,
  onDragStart,
  onDragEnd,
  isDragging,
  onEdit,
  onDelete,
  variant = "default",
}) {
  const { isCommune, ue, type, groupe, parcours } = creneau;
  const color = getColor(ue, isCommune);
  const groupeLabel = groupe?.replace("TD", "G") || "";
  const parcoursLabel = parcours === "commun" ? "TC" : parcours?.toUpperCase();
  const canEdit = editMode && !isCommune;
  const canDrag = canEdit;

  const handleDragStart = (e) => {
    if (!canDrag) {
      e.preventDefault();
      return;
    }

    e.dataTransfer.setData("creneauId", creneau.id);
    e.dataTransfer.setData("creneauData", JSON.stringify(creneau));
    e.dataTransfer.effectAllowed = "move";
    onDragStart(creneau.id);
  };

  const handleDragEnd = () => {
    onDragEnd();
  };

  const baseClasses = `${color.bg} ${color.border} border-l-4 transition-all hover:shadow-md ${
    canDrag ? "cursor-grab active:cursor-grabbing" : ""
  } ${isDragging ? "opacity-50 scale-95" : ""} ${isCommune ? "opacity-70" : ""}`;

  if (variant === "compact") {
    return (
      <div
        className={`${baseClasses} rounded-r-md px-2 py-1.5 flex items-center gap-2`}
        draggable={canDrag}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        {canDrag && (
          <GripVertical className="h-3 w-3 text-gray-400 flex-shrink-0 pointer-events-none" />
        )}
        <div className="flex-1 min-w-0 flex items-center gap-1.5 pointer-events-none">
          <span className={`text-[11px] font-bold ${color.text} truncate`}>
            {ue}
          </span>
          <span
            className={`px-1 py-0.5 text-[8px] font-bold rounded ${color.badge} flex-shrink-0`}
          >
            {type}
            {groupeLabel && `-${groupeLabel}`}
          </span>
        </div>
        {canEdit && (
          <div className="flex items-center gap-0.5 flex-shrink-0">
            <button
              className="p-1 hover:bg-white/50 rounded"
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                onEdit(creneau);
              }}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <Pencil className="h-3 w-3 text-gray-500" />
            </button>
            <button
              className="p-1 hover:bg-red-100 rounded"
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                onDelete(creneau);
              }}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <Trash2 className="h-3 w-3 text-red-500" />
            </button>
          </div>
        )}
      </div>
    );
  }

  if (variant === "detail") {
    return (
      <div
        className={`${baseClasses} rounded-r-lg p-3`}
        draggable={canDrag}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0 pointer-events-none">
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-sm font-bold ${color.text}`}>{ue}</span>
              <span
                className={`px-1.5 py-0.5 text-[10px] font-bold rounded ${color.badge}`}
              >
                {type}
              </span>
            </div>
            <div className={`text-xs ${color.text} opacity-75`}>
              {parcoursLabel}
              {groupeLabel && ` • ${groupeLabel}`}
            </div>
          </div>
          {canEdit && (
            <div className="flex items-center gap-1">
              <button
                className="p-1.5 hover:bg-white/50 rounded-lg"
                onClick={() => onEdit(creneau)}
                onMouseDown={(e) => e.stopPropagation()}
              >
                <Pencil className="h-3.5 w-3.5 text-gray-500" />
              </button>
              <button
                className="p-1.5 hover:bg-red-100 rounded-lg"
                onClick={() => onDelete(creneau)}
                onMouseDown={(e) => e.stopPropagation()}
              >
                <Trash2 className="h-3.5 w-3.5 text-red-500" />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`${baseClasses} rounded-r-md p-2 h-full flex flex-col`}
      draggable={canDrag}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex items-center justify-between gap-1 mb-1">
        <div className="flex items-center gap-1 min-w-0 pointer-events-none">
          {canDrag && (
            <GripVertical className="h-3 w-3 text-gray-400 flex-shrink-0" />
          )}
          <span className={`text-[10px] font-semibold ${color.text} truncate`}>
            {parcoursLabel}
            {groupeLabel && ` • ${groupeLabel}`}
          </span>
        </div>
        <span
          className={`px-1.5 py-0.5 text-[9px] font-bold rounded ${color.badge} pointer-events-none`}
        >
          {type}
        </span>
      </div>
      <div
        className={`text-xs font-bold ${color.text} leading-tight flex-1 pointer-events-none`}
      >
        {ue}
      </div>
      {canEdit && (
        <div className="flex items-center justify-end gap-0.5 mt-auto pt-1">
          <button
            className="p-0.5 hover:bg-white/50 rounded"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(creneau);
            }}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <Pencil className="h-2.5 w-2.5 text-gray-500" />
          </button>
          <button
            className="p-0.5 hover:bg-red-100 rounded"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(creneau);
            }}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <Trash2 className="h-2.5 w-2.5 text-red-500" />
          </button>
        </div>
      )}
    </div>
  );
}

function CreneauxPopover({
  creneaux,
  isOpen,
  onClose,
  editMode,
  onEdit,
  onDelete,
  onDragStart,
  onDragEnd,
  draggingId,
}) {
  const popoverRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleEscape = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleDragStartWrapper = (id) => {
    onDragStart(id);

    setTimeout(() => onClose(), 50);
  };

  return createPortal(
    <>
      <div className="fixed inset-0 z-40 bg-black/30" onClick={onClose} />
      <div
        ref={popoverRef}
        className="fixed z-40 bg-white rounded-xl shadow-2xl border border-gray-200 p-3 w-[300px] max-h-[400px]"
        style={{ top: "50%", left: "50%", transform: "translate(-50%, -50%)" }}
      >
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-100">
          <span className="text-sm font-semibold text-gray-700">
            {creneaux.length} créneau{creneaux.length > 1 ? "x" : ""}
          </span>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-lg"
          >
            <X className="h-4 w-4 text-gray-400" />
          </button>
        </div>
        <div className="space-y-2 overflow-y-auto max-h-[300px]">
          {creneaux.map((c) => (
            <Creneau
              key={c.id}
              creneau={c}
              variant="detail"
              editMode={editMode}
              onEdit={(cr) => {
                onEdit(cr);
                onClose();
              }}
              onDelete={(cr) => {
                onDelete(cr);
                onClose();
              }}
              onDragStart={handleDragStartWrapper}
              onDragEnd={onDragEnd}
              isDragging={draggingId === c.id}
            />
          ))}
        </div>
      </div>
    </>,
    document.body,
  );
}

function Cellule({
  jour,
  heure,
  creneaux,
  editMode,
  onAddClick,
  onDrop,
  dragOverCell,
  setDragOverCell,
  draggingId,
  onDragStart,
  onDragEnd,
  onEdit,
  onDelete,
}) {
  const [showPopover, setShowPopover] = useState(false);

  const creneauxCellule = creneaux
    .filter((c) => c.jour === jour && c.heure === heure.value)
    .sort(
      (a, b) =>
        parseInt(a.groupe?.replace("TD", "") || "0") -
        parseInt(b.groupe?.replace("TD", "") || "0"),
    );

  const cellKey = `${jour}-${heure.value}`;
  const isOver = dragOverCell === cellKey;
  const count = creneauxCellule.length;

  const handleDragOver = (e) => {
    if (editMode) {
      e.preventDefault();
      setDragOverCell(cellKey);
    }
  };
  const handleDragLeave = () => setDragOverCell(null);
  const handleDrop = (e) => {
    e.preventDefault();
    if (!editMode) return;
    const data = e.dataTransfer.getData("creneauData");
    if (data) onDrop(JSON.parse(data), jour, heure.value);
    setDragOverCell(null);
  };

  const cellClass = `rounded-lg border p-1 transition-all ${
    isOver
      ? "border-blue-400 bg-blue-50 ring-2 ring-blue-200"
      : "border-gray-200 bg-white"
  }`;

  if (count === 0) {
    return (
      <div
        className={`group relative ${cellClass} ${editMode ? "hover:bg-gray-50 hover:border-blue-400 cursor-pointer" : ""}`}
        onClick={() => editMode && onAddClick(jour, heure.debut)}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {editMode && !isOver && (
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <Plus className="h-5 w-5 text-blue-400" />
          </div>
        )}
        {isOver && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-blue-500 text-xs font-medium">Déposer</span>
          </div>
        )}
      </div>
    );
  }

  if (count === 1) {
    return (
      <div
        className={cellClass}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <Creneau
          creneau={creneauxCellule[0]}
          editMode={editMode}
          onDragStart={onDragStart}
          onDragEnd={onDragEnd}
          isDragging={draggingId === creneauxCellule[0].id}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      </div>
    );
  }



  return (
    <div
      className={cellClass}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="h-full flex flex-col gap-1">
        {creneauxCellule.slice(0, 2).map((c) => (
          <Creneau
            key={c.id}
            creneau={c}
            variant="compact"
            editMode={editMode}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            isDragging={draggingId === c.id}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
        <button
          onClick={() => setShowPopover(true)}
          className="flex items-center justify-center gap-1 py-1 px-2 bg-gray-100 hover:bg-gray-200 rounded-md text-[10px] font-semibold text-gray-600"
        >
          voir plus 
          <ChevronDown className="h-3 w-3" />
        </button>
      </div>
      <CreneauxPopover
        creneaux={creneauxCellule}
        isOpen={showPopover}
        onClose={() => setShowPopover(false)}
        editMode={editMode}
        onEdit={onEdit}
        onDelete={onDelete}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        draggingId={draggingId}
      />
    </div>
  );
}

export function PlanningGrid() {
  const {
    isLoading,
    editMode,
    openCreneauFormFromCell,
    getCreneauxVisibles,
    openMoveConfirm,
    openCreneauFormForEdit,
    openDeleteConfirm,
  } = useStore();
  const [draggingId, setDraggingId] = useState(null);
  const [dragOverCell, setDragOverCell] = useState(null);

  const creneaux = getCreneauxVisibles();

  const handleDrop = (creneau, jour, heure) => {
    if (creneau.jour === jour && creneau.heure === heure) return;
    openMoveConfirm(creneau, jour, heure);
    setDraggingId(null);
    setDragOverCell(null);
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-100">
        <span className="text-gray-500">Chargement...</span>
      </div>
    );
  }

  return (
    <div
      className="flex-1 bg-gray-100 p-2 overflow-hidden"
      style={{ height: "calc(100vh - 57px)" }}
    >
      <div className="h-full grid grid-cols-[50px_repeat(5,minmax(0,1fr))] grid-rows-[40px_repeat(5,1fr)] gap-1.5">
        <div className="flex items-center justify-center text-[10px] font-medium text-gray-400 uppercase">
          Heure
        </div>
        {JOURS.map((jour) => (
          <div key={jour} className="flex items-center justify-center min-w-0">
            <div className="w-full px-2 py-1.5 bg-white rounded-lg border border-gray-200 text-sm font-medium text-gray-700 text-center truncate">
              {jour}
            </div>
          </div>
        ))}

        {HEURES_CONFIG.map((heure, i) => (
          <React.Fragment key={i}>
            <div className="flex flex-col items-center justify-center text-[10px] text-gray-400">
              <span className="font-semibold text-gray-500">{heure.debut}</span>
              <span className="text-gray-300">|</span>
              <span className="font-semibold text-gray-500">{heure.fin}</span>
            </div>
            {JOURS.map((jour) => (
              <Cellule
                key={`${jour}-${i}`}
                jour={jour}
                heure={heure}
                creneaux={creneaux}
                editMode={editMode}
                onAddClick={openCreneauFormFromCell}
                onDrop={handleDrop}
                dragOverCell={dragOverCell}
                setDragOverCell={setDragOverCell}
                draggingId={draggingId}
                onDragStart={setDraggingId}
                onDragEnd={() => {
                  setDraggingId(null);
                  setDragOverCell(null);
                }}
                onEdit={openCreneauFormForEdit}
                onDelete={openDeleteConfirm}
              />
            ))}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
