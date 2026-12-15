# Septian Cahya Azhari · Academic Profile

Personal academic profile website of **Septian Cahya Azhari, S.Pd.**, a geography researcher focused on climate change, hydrology, geospatial science, and climate impact assessment.

**Live site:** https://septianazhari2019.github.io

## Contents

- **Profile:** short bio, research interests, and contact links
- **Experience:** teaching, research, and public-sector work
- **Research:** research experience and methods
- **Selected publications:** articles in national and international journals
- **Conference presentations**
- **Education and training**
- **Skills**
- **Leadership and volunteering**
- **Projects:** links to the [Rainfall Dashboard](https://septianazhari2019.github.io/rainfall/) web app

## Links

- ORCID: https://orcid.org/0000-0002-4618-3856
- GitHub: https://github.com/septianazhari2019
- Email: septianazhari2019@gmail.com

## Project structure

```
septianazhari2019.github.io/
├── index.html        # Profile page (served at the root URL)
├── rainfall/         # Static version of the Rainfall Dashboard
│   ├── index.html
│   ├── app.js
│   └── style.css
└── README.md
```

The profile page is a single self-contained HTML file with its CSS inside, so there is no build step.

## Running locally

No installation is needed. Open `index.html` in any browser, or serve the folder with a simple static server, for example:

```bash
npx serve .
```

## Updating the site

1. Edit `index.html` in this repository.
2. Commit the change to the `main` branch.
3. GitHub Pages rebuilds the site automatically within a few minutes.

## Hosting

Hosted on [GitHub Pages](https://pages.github.com/) from the `main` branch.
