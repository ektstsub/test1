#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

if ! command -v podman >/dev/null 2>&1; then
  echo "Podman non trovato. Installa e configura Podman prima di continuare." >&2
  exit 1
fi

if ! podman compose version >/dev/null; then
  echo "Podman Compose non disponibile. Installa un provider Compose per Podman." >&2
  exit 1
fi

read -r -p "Nome utente amministratore: " username
if [[ "$username" =~ ^[[:space:]]*$ || "$username" == *:* || "$username" == -* ]]; then
  echo "Il nome utente non può essere vuoto, iniziare con '-' o contenere ':'." >&2
  exit 1
fi
read -r -s -p "Password amministratore: " password
echo
read -r -s -p "Conferma password: " confirmation
echo
if [[ -z "$password" || "$password" != "$confirmation" ]]; then
  echo "Password vuota oppure conferma non corrispondente." >&2
  exit 1
fi
unset confirmation

if (( $(LC_ALL=C printf '%s' "$password" | wc -c) > 72 )); then
  echo "La password bcrypt non può superare 72 byte." >&2
  exit 1
fi

entry=$(printf '%s\n' "$password" | podman run --rm -i \
  --entrypoint htpasswd docker.io/library/httpd:2.4-alpine -niBC 12 "$username")
unset password
hash="${entry#*:}"
if [[ "$entry" != "$username:"* || ! "$hash" =~ ^\$2[aby]\$12\$[./A-Za-z0-9]{53}$ ]]; then
  echo "Impossibile generare l'hash bcrypt." >&2
  exit 1
fi

export RECIPES_ADMIN_USERNAME="$username"
export RECIPES_ADMIN_PASSWORD_HASH="{bcrypt}${hash}"
unset entry hash
podman compose up -d --build
echo "Avvio richiesto. Apri http://localhost:4200 dopo l'inizializzazione."
