/** Signature de l'auteur, en bas de chaque page et de l'écran d'accueil (XamPy). */
const LINKEDIN = "https://www.linkedin.com/in/sambameissa";
const SITE = "https://sambameissa.github.io/";

export function Credit({ app, tone = "page" }: { app: string; tone?: "page" | "dark" }) {
  return (
    <footer class={`credit credit-${tone}`}>
      <p>
        {app} est conçu et publié par{" "}
        <a href={SITE} rel="author">
          Meissa Ndione Samba
        </a>
        , consultant Data &amp; BI à Lausanne. <span class="credit-note">Mesure d'audience anonyme, sans cookies.</span>
      </p>
      <a class="credit-in" href={LINKEDIN} target="_blank" rel="noopener me">
        <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
          <path
            fill="currentColor"
            d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0z"
          />
        </svg>
        Me suivre sur LinkedIn
      </a>
    </footer>
  );
}
