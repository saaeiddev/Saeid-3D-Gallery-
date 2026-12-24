# Saeid 3D Gallery

**A realtime 3D playground for characters, creatures and digital worlds.**

Built with React, Vite, Three.js, React Three Fiber, Drei and post-processing effects.

## Tech stack

- React 19 + Vite
- Three.js via React Three Fiber
- Drei: GLTF loading, HDRI environments, particles, floating animation and contact shadows
- Postprocessing: bloom and vignette
- Responsive custom UI and interactive model controls

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Production build

```bash
npm run build
npm run preview
```

## Publish to GitHub Pages

This repository now builds the React app into `dist/` and deploys that folder using GitHub Actions.

1. Open **Settings → Pages**.
2. In **Build and deployment → Source**, select **GitHub Actions**.
3. The workflow at `.github/workflows/deploy.yml` builds and deploys automatically whenever you push to `main`.
4. Check the **Actions** tab for the build and deployment status.

Live site: https://saaeiddev.github.io/Saeid-3D-Gallery-/

## Add your own 3D artwork

- Upload a local `.glb` file from the gallery UI to preview it during the current browser session.
- For a permanent gallery item, add the GLB to the repository (for example, under `public/models/`) and add an entry in `src/data/models.js`.
- Set the item's `asset` path to the GitHub Pages public path, and adjust `scale` and `position` for the model's dimensions.
- Replace the clearly labeled demo assets with your own original creations.

## Credits

Created by **Amir Saeid Dehghan**.
