# Contributing to Paws Shelter

Thank you for checking out **Paws Shelter**, a self-made full-stack Pet Shelter & Adoption web application built with React, Vite, Express, and MongoDB Atlas.

While this is primarily a personal portfolio and academic project maintained by **@mubin25s**, bug reports, UI/UX suggestions, and clean pull requests are welcome!

## How to Contribute

1. **Fork the repository** and create a feature or fix branch from `main`:
   ```bash
   git checkout -b fix/short-description
   ```
2. **Run locally** to test your changes:
   - Frontend (`react-frontend/`): `npm install` then `npm run dev`
   - Backend (`server/`): configure `server/.env` from `server/.env.example`, run `npm install`, then `npm run dev`
3. **Verify before opening a PR:**
   - Run `npm run lint` and `npm run build` inside `react-frontend/` with zero errors.
   - Ensure no `.env` files, secrets, or database credentials are committed.
4. **Open a Pull Request** targeting `main` and fill out the Pull Request template.

## Reporting Bugs or Suggesting Ideas

Please use the GitHub Issue templates in `.github/ISSUE_TEMPLATE/` to report a bug or suggest an enhancement.
