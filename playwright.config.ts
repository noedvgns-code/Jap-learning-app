import { defineConfig, devices } from "@playwright/test";

/** Parcours complets dans l'app construite. Lancer « npm run build » avant. */
export default defineConfig({
  testDir: "tests/parcours",
  fullyParallel: true,
  workers: 3,
  timeout: 45_000,
  reporter: "line",
  outputDir: "test-results",
  use: { baseURL: "http://localhost:4174/Jap-learning-app/", locale: "fr-FR", timezoneId: "Europe/Paris", browserName: "chromium" },
  // Même sous-dossier que GitHub Pages : une adresse absolue oubliée se voit ici.
  webServer: { command: "npx vite preview --port 4174 --strictPort --base /Jap-learning-app/", url: "http://localhost:4174/Jap-learning-app/", reuseExistingServer: false },
  projects: [
    { name: "telephone", use: { ...devices["iPhone 14"], browserName: "chromium", viewport: { width: 390, height: 844 } } },
    { name: "ipad", use: { ...devices["iPad Pro 11 landscape"], browserName: "chromium" } },
    // Les petites tailles ne rejouent que les tests d'affichage.
    { name: "petit", grep: /@affichage/, use: { browserName: "chromium", viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true } },
    { name: "couche", grep: /@affichage/, use: { browserName: "chromium", viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true } },
  ],
});
