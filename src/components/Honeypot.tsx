/** Spam trap: invisible to people and screen readers; bots tend to fill every field. */
export function Honeypot() {
  return (
    <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, overflow: "hidden" }}>
      <label htmlFor="website-hp">Leave this field empty</label>
      <input id="website-hp" name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
    </div>
  );
}

export function readHoneypot(form: EventTarget | null | undefined): string {
  const el = (form as HTMLFormElement | null)?.elements?.namedItem?.("website") as HTMLInputElement | null;
  return el?.value ?? "";
}
