import { useEffect } from "react";
import StatusBadge from "../common/StatusBadge.js";
import { formatDate, formatNumber } from "../../utils/formatters.js";

/* Read-only detail view for one crop (Module 1 — Read).
   Same modal shell as ConfirmModal; optionally offers Edit for owners. */
export default function CropDetail({ crop, canEdit = false, onEdit, onClose }) {
  useEffect(() => {
    if (!crop) return undefined;
    function onKeyDown(event) {
      if (event.key === "Escape" && onClose) onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [crop, onClose]);

  if (!crop) return null;

  const fields = [
    { label: "Field", value: crop.field },
    { label: "Category", value: crop.category || "—" },
    { label: "Health status", value: <StatusBadge>{crop.status}</StatusBadge> },
    { label: "Health score", value: `${crop.healthScore} / 100` },
    { label: "Cutting date", value: formatDate(crop.cuttingDate) },
    { label: "Harvest quantity", value: `${formatNumber(crop.harvestQty)} ${crop.unit || ""}`.trim() },
    { label: "Available stock", value: `${formatNumber(crop.available)} ${crop.unit || ""}`.trim() },
    {
      label: "Price per unit",
      value: crop.price === undefined || crop.price === null ? "—" : `$${Number(crop.price).toFixed(2)}`,
    },
    { label: "Expected quantity", value: crop.target === undefined ? "—" : formatNumber(crop.target) },
    { label: "Planted on", value: crop.plantingDate ? formatDate(crop.plantingDate) : "—" },
  ];

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div
        className="modal crop-detail"
        role="dialog"
        aria-modal="true"
        aria-label={`Crop details — ${crop.name}`}
        onClick={(event) => event.stopPropagation()}
      >
        <h3>{crop.name}</h3>
        <p>
          {crop.field}
          {crop.category ? ` · ${crop.category}` : ""}
        </p>

        <dl className="crop-detail__grid">
          {fields.map((item) => (
            <div className="crop-detail__item" key={item.label}>
              <dt>{item.label}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>

        <div className="modal__actions">
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Close
          </button>
          {canEdit && onEdit && (
            <button
              type="button"
              className="btn"
              onClick={() => {
                onEdit(crop);
              }}
            >
              Edit crop
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
