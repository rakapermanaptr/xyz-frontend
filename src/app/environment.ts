/** Marks a UAT build in the tab title, on every screen and on every printed page (styles in index.css). */
export function markEnvironment(appEnv: string | undefined, doc: Document = document): void {
  if (appEnv !== 'uat') return;
  doc.documentElement.dataset.env = 'uat';
  doc.title = `[UAT] ${doc.title}`;
}
