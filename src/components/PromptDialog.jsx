import "../styles/PromptDialog.css";

const PromptDialog = ({
  open,
  title,
  label,
  value,
  onChange,
  onConfirm,
  onCancel,
  confirmText = "Save",
  cancelText = "Cancel",
  textarea = false,
  placeholder = "",
}) => {
  if (!open) return null;

  return (
    <div className="prompt-overlay" onClick={onCancel}>
      <div className="prompt-dialog" onClick={(e) => e.stopPropagation()}>
        <h3>{title}</h3>
        <label>
          <span>{label}</span>
          {textarea ? (
            <textarea
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder}
            />
          ) : (
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder}
            />
          )}
        </label>

        <div className="prompt-actions">
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            {cancelText}
          </button>
          <button type="button" className="btn btn-primary" onClick={onConfirm}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PromptDialog;
