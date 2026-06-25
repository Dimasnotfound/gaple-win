export function uid(): string {
  // Safe alternative to crypto.randomUUID() — works without HTTPS
  return 'xxxx-xxxx-xxxx'.replace(/x/g, () =>
    Math.floor(Math.random() * 16).toString(16)
  ) + '-' + Date.now().toString(36);
}
