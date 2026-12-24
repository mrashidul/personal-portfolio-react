# Md. Rashidul Islam — React portfolio

React and Vite edition of the [original static portfolio](https://mrashidul.github.io/personal-portfolio/). The production build is a plain static website for GitHub Pages.

Run `npm install` and `npm run dev` for local development. Run `npm run build` to create the deployable `docs/` directory. The committed page data and design assets are self-contained. The optional `npm run sync-content` command updates them from the adjacent original portfolio. React controls navigation, theme, project filtering, contact form feedback and case study data.

For direct contact delivery, configure `window.PORTFOLIO_FORM_ENDPOINT` to a working form service before the React bundle loads. Otherwise the form prepares an email in the visitor's mail app and does not claim delivery.
