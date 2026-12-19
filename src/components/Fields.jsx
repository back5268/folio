export function Field({ label, area, choices, ...props }) {
  return (
    <label className="field">
      {label}
      {area ? (
        <textarea rows={area} {...props} />
      ) : choices ? (
        <select {...props}>
          {choices.map((c) =>
            Array.isArray(c) ? (
              <option key={c[0]} value={c[0]}>
                {c[1]}
              </option>
            ) : (
              <option key={c}>{c}</option>
            ),
          )}
        </select>
      ) : (
        <input {...props} />
      )}
    </label>
  )
}
export const levels = [['', 'Chưa phân loại'], 'A1', 'A2', 'B1', 'B2', 'C1', 'C2']
export function Confirm({ onConfirm, children, label = 'Xác nhận' }) {
  return (
    <div className="tip stack">
      {children}
      <button className="btn secondary danger" onClick={onConfirm} type="button">
        {label}
      </button>
    </div>
  )
}
