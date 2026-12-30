type FieldProps = { name: string; error?: string };

export function TextField({ name, label, hint, error, type = "text", numeric = false, maxLength }: FieldProps & {
  label: string;
  hint?: string;
  type?: "text" | "date" | "email" | "password";
  numeric?: boolean;
  maxLength?: number;
}) {
  const describedBy = [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(" ");
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      {hint && <p className="soft" id={`${name}-hint`}>{hint}</p>}
      <input
        id={name}
        name={name}
        type={type}
        inputMode={numeric ? "decimal" : undefined}
        maxLength={maxLength}
        autoComplete={type === "email" ? "username" : type === "password" ? "current-password" : "off"}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
      />
      {error && <p className="error" id={`${name}-error`}>{error}</p>}
    </div>
  );
}

export function YesNoField({ name, legend, hint, error }: FieldProps & { legend: string; hint?: string }) {
  const describedBy = [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(" ");
  return (
    <fieldset className="field" aria-describedby={describedBy || undefined}>
      <legend>{legend}</legend>
      {hint && <p className="soft" id={`${name}-hint`}>{hint}</p>}
      <div className="keys">
        <label>হ্যাঁ <input type="radio" name={name} value="yes" /></label>
        <label>না <input type="radio" name={name} value="no" /></label>
      </div>
      {error && <p className="error" id={`${name}-error`}>{error}</p>}
    </fieldset>
  );
}
