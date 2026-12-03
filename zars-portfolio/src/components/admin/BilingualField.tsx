import { Field, inputError } from "./Field";

/** Input versi Indonesia (`name`) + English opsional (`name`En) berdampingan. */
export function BilingualField({
  name,
  label,
  multiline,
  rows = 3,
  defaultId,
  defaultEn,
  errors,
  hint,
  maxLength,
}: {
  name: string;
  label: string;
  multiline?: boolean;
  rows?: number;
  defaultId?: string | null;
  defaultEn?: string | null;
  errors: Record<string, string[] | undefined>;
  hint?: string;
  maxLength?: number;
}) {
  const enName = `${name}En`;
  const input = (n: string, value?: string | null) =>
    multiline ? (
      <textarea id={n} name={n} rows={rows} maxLength={maxLength} defaultValue={value ?? ""} className={inputError(errors[n])} />
    ) : (
      <input id={n} name={n} maxLength={maxLength} defaultValue={value ?? ""} className={inputError(errors[n])} />
    );
  return (
    <fieldset className="space-y-2">
      <legend className="admin-label">{label}</legend>
      <div className="grid gap-3 md:grid-cols-2">
        <Field label="Indonesia" htmlFor={name} error={errors[name]} hint={hint}>
          {input(name, defaultId)}
        </Field>
        <Field label="English (opsional)" htmlFor={enName} error={errors[enName]} hint="Kosong = tampil versi Indonesia.">
          {input(enName, defaultEn)}
        </Field>
      </div>
    </fieldset>
  );
}
