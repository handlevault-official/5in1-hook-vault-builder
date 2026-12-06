git clone https://github.com/handlevault-official/5in1-hook-vault-builder.git && \
cd 5in1-hook-vault-builder && \
mkdir -p assets && \
touch index.html && \
cat << 'EOF' > LICENSE
HandleVault Freemium & Proprietary License
Copyright (c) 2026 HandleVault (handlevaultofficial). All rights reserved.

1. Permitted Use:
You may access and use the live web application for personal, creator, or
client-facing content and hook-building workflows. Any publicly shared code
is provided for viewing and learning purposes only.

2. Restrictions:
You may NOT copy, modify, adapt, distribute, sublicense, white-label, or sell
this software, its layout, theme system, 33x feature/content libraries, or
paid/locked modules (offered via Ko-fi at https://ko-fi.com/handlevaultofficial)
as a standalone product, competing tool, or commercial bundle without prior
written permission from HandleVault.

3. Ko-fi & Unlock Access:
Access to locked themes, presets, playbooks, or commercial features requires a
valid support tier or unlock key provided through HandleVault on Ko-fi.
Sharing, leaking, or bypassing unlock keys is prohibited.

4. No Warranty:
This software is provided "as is", without warranty of any kind, express or
implied, including merchantability, fitness for a particular purpose, or
non-infringement. In no event shall HandleVault be liable for any claim,
damages, or other liability arising from the use of the software.
EOF
cat << 'EOF' > .gitignore
# OS & system files
.DS_Store
Thumbs.db
Desktop.ini

# Editor & IDE temporary files
*.swp
*.swo
*~
.vscode/
.idea/

# Local test notes, backups & drafts
*.bak
*.tmp
*.log
local-notes.*
draft-*

# Environment / local secrets (if added later)
.env
.env.*
!.env.example
EOF
cat << 'EOF' > README.md
<div align="center">

# 🪝 5-in-1 Hook Vault Builder

**Build scroll-stopping hooks, curiosity angles, and ready-to-record openers for videos, reels, carousels, and social posts.**

### 👉 [**OPEN LIVE STUDIO →**](https://handlevault-official.github.io/5in1-hook-vault-builder/)

`https://handlevault-official.github.io/5in1-hook-vault-builder/`

</div>

---

## ✨ What This Studio Does

Never stare at a blank screen trying to write the first three seconds of a video or post. Generate structured hook variations, test different angles, and copy clean scripts fast.

- **5-in-1 Free Starter Modes:** Quick presets for **Short-Form Video (Reels / TikTok / Shorts)**, **YouTube & Long-Form**, **Carousel & Thread Posts**, **Educational / Tutorial Hooks**, and **Offer & Lead-Gen Hooks**.
- **Hook & Angle Builder:** Customize topic, target viewer, angle/emotion, payoff promise, and format variations with instant live preview.
- **Multi-Format Live Output:** Instant previews and 1-click copy/export for **Hook Variations List**, **Voiceover + On-Screen Text**, **Short DM / Caption Hook**, and **A/B Hook Pack**.
- **33x Libraries & Desk Companions:** Searchable and filterable **33x Core Features**, **33x Advances**, **33x Extras**, and **33x Custom Features**, paired with **Mochi** and **Sesame** desk companions.
- **100% Static & Browser-Based:** Runs on **GitHub Pages** with `localStorage` auto-save and JSON preset import/export.

---

## 🔓 Free & Ko-fi (`handlevaultofficial`) Access

- **Free Tier:** Full hook builder, 5 starter modes, global page themes, live previews, and core copy/export tools ready to use right away.
- **Starter Pro ($19) & Business ($59) Tiers:** Optional tool unlocks via [**Ko-fi (`handlevaultofficial`)**](https://ko-fi.com/handlevaultofficial) (`HANDLEVAULT-PRO` and `VAULT33-BIZ`) for extra themes/presets, full 33x playbooks & custom feature blocks, and commercial/agency content workflows.

---

## 🚀 How to Use

1. Open the [**5-in-1 Hook Vault Builder**](https://handlevault-official.github.io/5in1-hook-vault-builder/).
2. Pick one of the **5 starter modes** and choose your studio theme.
3. Enter your topic, audience, and angle to generate hook options and script pairings.
4. Switch between output formats and copy or export your `.json` preset anytime.

---

## 📄 License & Usage

This project belongs to **HandleVault** (`handlevaultofficial`). Free features and live tools are available for personal and client-facing content workflows; Pro / Business unlocks and locked modules are distributed via [Ko-fi](https://ko-fi.com/handlevaultofficial). Please do not copy, rebrand, or resell the code, layout, or 33x modules without permission. See [LICENSE](./LICENSE) for full terms.

---

<div align="center">

Built by **HandleVault** · [**Launch Live App**](https://handlevault-official.github.io/5in1-hook-vault-builder/)

</div>
EOF
git status && \
git add . && \
git commit -m "Setup #3 Hook Vault Builder repo files" && \
git branch -M main && \
git push -u origin main
