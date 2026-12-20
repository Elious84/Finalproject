#!/bin/bash
# Double-clique pour lancer la démo live (1 fenêtre Chrome, 4 onglets déjà connectés).
cd "$(dirname "$0")/.."
node demo-live/launch.cjs "$@"
echo; read -p "Appuie sur Entrée pour fermer..."
