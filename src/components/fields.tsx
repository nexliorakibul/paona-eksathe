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
        <label><input type="radio" name={name} value="yes" /> হ্যাঁ</label>
        <label><input type="radio" name={name} value="no" /> না</label>
      </div>
      {error && <p className="error" id={`${name}-error`}>{error}</p>}
    </fieldset>
  );
}

/** The wage questions, shared by the calculator and the group form. */
export function WageFields({ errors }: { errors: Record<string, string | undefined> }) {
  return (
    <>
      <div className="pair">
        <TextField
          name="basic"
          numeric
          label="মাসের মূল বেতন (টাকা)"
          hint="বেতনের স্লিপে “মূল” বা “Basic” লেখা থাকে। মহার্ঘ ভাতা থাকলে যোগ করুন।"
          error={errors.basic}
        />
        <TextField
          name="gross"
          numeric
          label="মাসের মোট বেতন (টাকা)"
          hint="বাড়িভাড়া, চিকিৎসা সব মিলিয়ে। ওভারটাইম বাদে।"
          error={errors.gross}
        />
      </div>
      <TextField
        name="unpaid"
        numeric
        label="কত মাসের বেতন বাকি?"
        hint="আধা মাস হলে ০.৫ লিখুন। বাকি না থাকলে ০।"
        error={errors.unpaid}
      />
    </>
  );
}
