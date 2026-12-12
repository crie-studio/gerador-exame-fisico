#!/usr/bin/env bash
# Copia os arquivos do app para a pasta extensao/ e gera o .zip para instalar no Chrome.
set -euo pipefail
cd "$(dirname "$0")/.."
FILES="styles.css data-sections.js data-body.js data-severity.js data-presets.js app-core.js ui-base.js wizard-screens.js ui-section.js ui-end.js wizard-vitals.js nav.js"
for f in $FILES; do cp "$f" extensao/; done
mkdir -p dist
rm -f dist/gerador-exame-fisico-extensao.zip
(cd extensao && zip -qr ../dist/gerador-exame-fisico-extensao.zip . -x '.*')
echo "Pronto: dist/gerador-exame-fisico-extensao.zip"
