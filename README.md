---
title: Bg Remover Api
emoji: 📊
colorFrom: yellow
colorTo: blue
sdk: docker
pinned: false
license: mit
short_description: 'Application pour enlever l''arriere plan des images '
---

# BG Remover Pro 

> **Suppression d'arrière-plan par IA — Résultats nets, rapides et professionnels.**

##  Aperçu de l'Application

### Version Bureau (PC)
<p align="center">
  <img src="assets/capture%201.png" width="48%">
  <img src="assets/capture%202.png" width="48%">
  <img src="assets/capture%203.png" width="48%">
  <img src="assets/capture%204.png" width="48%">
</p>

### Version Mobile
<p align="center">
  <img src="assets/mobile%201.jpg" width="23%">
  <img src="assets/mobile%202.jpg" width="23%">
  <img src="assets/mobile%203.jpg" width="23%">
  <img src="assets/mobile%204.jpg" width="23%">
</p>

Une application web full-stack qui supprime automatiquement l'arrière-plan des images grâce au modèle IA **ISNet** (via `rembg`). L'interface glassmorphism moderne permet également de retoucher le résultat, changer le fond en temps réel et télécharger l'image dans plusieurs formats.

---

##  Démo en ligne

L'application est déployée sur **Hugging Face Spaces** :

 **[https://shanny01-bg-remover-api.hf.space](https://shanny01-bg-remover-api.hf.space)**

---

##  Fonctionnalités

| Fonctionnalité | Détail |
|---|---|
|  **IA haute qualité** | Modèle `isnet-general-use` avec alpha matting agressif |
|  **Multi-formats** | Export en **PNG** (fond transparent), **JPEG** (fond blanc) ou **SVG** (vectoriel) |
|  **Changement de fond** | Fond transparent, couleur unie, couleur personnalisée ou image importée |
|  **Retouche à la gomme** | Outil gomme interactif sur canvas avec taille de pinceau réglable |
|  **Drag & Drop** | Glisser-déposer ou clic pour uploader (PNG, JPG, WEBP — max 20 Mo) |
|  **Aperçu en temps réel** | Comparaison Avant/Après instantanée après traitement |
|  **Notifications Toast** | Retour visuel sur le statut du traitement et du téléchargement |

---

##  Architecture

Le projet suit une architecture **Clean Architecture / Hexagonale** côté backend :

```
background_remover/
├── backend/
│   ├── app.py                      # Point d'entrée Flask + injection de dépendances
│   ├── core/
│   │   ├── interfaces.py           # Contrat abstrait ImageProcessorInterface (ABC)
│   │   └── use_cases.py            # Cas d'usage : RemoveBackgroundUseCase
│   ├── infrastructure/
│   │   └── processor.py            # Implémentation concrète : RembgProcessor (ISNet)
│   └── web/
│       └── routes.py               # Routes Flask : POST /api/process
├── frontend/
│   ├── index.html                  # Interface utilisateur (HTML sémantique)
│   ├── style.css                   # Design glassmorphism (Vanilla CSS)
│   └── script.js                   # Logique client (Drag&Drop, Canvas, API calls)
├── Dockerfile                      # Image Python 3.11 + Gunicorn (port 7860)
└── requirements.txt                # Dépendances Python
```

### Flux de données

```
Navigateur (Frontend)
    │  POST /api/process  (multipart/form-data: image + format)
    ▼
Flask Route  →  RemoveBackgroundUseCase
                    │
                    ▼
              RembgProcessor
                  ├─ remove()        [rembg / ISNet model]
                  ├─ _clean_white_residue()  [post-processing NumPy]
                  └─ convert_format()  [PIL → PNG / JPEG / SVG]
    │
    ▼
Navigateur reçoit le fichier traité → affichage canvas + téléchargement
```

---

##  Technologies

### Backend
- **[Flask 3.0](https://flask.palletsprojects.com/)** — Micro-framework web Python
- **[flask-cors](https://flask-cors.readthedocs.io/)** — Gestion du CORS pour le frontend découplé
- **[rembg 2.0](https://github.com/danielgatis/rembg)** — Suppression de fond basée sur les modèles U2Net / ISNet
- **[Pillow 10](https://pillow.readthedocs.io/)** — Manipulation et conversion d'images
- **[NumPy](https://numpy.org/)** — Post-processing du masque alpha
- **[Gunicorn 21](https://gunicorn.org/)** — Serveur WSGI production (2 workers × 8 threads)

### Frontend
- **HTML5 / Vanilla CSS / JavaScript** — Sans framework externe
- **Google Fonts (Inter)** — Typographie moderne
- **Canvas API** — Rendu de l'image et outil gomme interactif

### Déploiement
- **Docker** — Conteneurisation (Python 3.11)
- **Hugging Face Spaces** — Hébergement gratuit (port 7860)

---

##  Installation locale

### Prérequis
- Python 3.10+ (testé avec Python 3.11 et 3.12)
- pip

### 1. Cloner le dépôt

```bash
git clone https://github.com/<votre-username>/background_remover.git
cd background_remover
```

### 2. Créer et activer un environnement virtuel

```bash
python -m venv .venv
source .venv/bin/activate   # Linux / macOS
# .venv\Scripts\activate    # Windows
```

### 3. Installer les dépendances

```bash
pip install -r requirements.txt
```

>  **Note :** Au premier lancement, `rembg` téléchargera automatiquement les poids du modèle ISNet (~170 Mo). Une connexion internet est requise.

### 4. Lancer le backend

```bash
cd backend
python app.py
```

Le serveur démarre sur `http://localhost:5000`.

### 5. Ouvrir le frontend

Ouvrez simplement `frontend/index.html` dans votre navigateur, ou servez-le avec un serveur statique :

```bash
# Depuis la racine du projet
npx serve frontend
# ou
python -m http.server 8080 --directory frontend
```

---

##  Déploiement avec Docker

### Build

```bash
docker build -t bg-remover-pro .
```

### Run

```bash
docker run -p 7860:7860 bg-remover-pro
```

L'application sera disponible sur `http://localhost:7860`.

---

##  API Reference

### `POST /api/process`

Supprime l'arrière-plan d'une image.

**Content-Type :** `multipart/form-data`

| Champ | Type | Requis | Description |
|---|---|---|---|
| `image` | `file` |  | Image source (PNG, JPG, WEBP) |
| `format` | `string` |  | Format de sortie : `png` (défaut), `jpeg`, `svg` |

**Réponses :**

| Code | Description |
|---|---|
| `200` | Image traitée retournée en binaire (`image/png`, `image/jpeg`, `image/svg+xml`) |
| `400` | Aucune image fournie |
| `500` | Erreur interne lors du traitement |

**Exemple avec curl :**

```bash
curl -X POST http://localhost:5000/api/process \
  -F "image=@ma_photo.jpg" \
  -F "format=png" \
  --output resultat.png
```

---

##  Détails du modèle IA

Le modèle utilisé est **`isnet-general-use`**, une variante d'ISNet (Highly Accurate Dichotomous Image Segmentation) optimisée pour les sujets généraux et les logos.

### Pipeline de traitement

1. **Suppression de fond** via `rembg` avec alpha matting activé :
   - `foreground_threshold = 240`
   - `background_threshold = 10`
   - `erode_size = 10`
2. **Post-processing** : suppression des pixels blancs résiduels semi-transparents (artefacts courants sur les logos)
3. **Conversion** vers le format cible (PNG / JPEG / SVG)

---

##  Fichiers importants

| Fichier | Rôle |
|---|---|
| [`backend/core/interfaces.py`](backend/core/interfaces.py) | Contrat abstrait `ImageProcessorInterface` |
| [`backend/core/use_cases.py`](backend/core/use_cases.py) | Logique métier découplée de l'infrastructure |
| [`backend/infrastructure/processor.py`](backend/infrastructure/processor.py) | Implémentation ISNet + post-processing NumPy |
| [`backend/web/routes.py`](backend/web/routes.py) | Endpoint REST Flask |
| [`frontend/script.js`](frontend/script.js) | Logique UI : upload, canvas, gomme, palette |
| [`Dockerfile`](Dockerfile) | Image de production Gunicorn |

---

##  Licence

Ce projet est open-source — libre d'utilisation à des fins personnelles et éducatives.

---

<div align="center">
  Construit avec  · Flask · rembg · ISNet AI
</div>
