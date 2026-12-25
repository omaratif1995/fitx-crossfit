# bash sheet.sh <out folder> <how many at once> <cards...>: quick drafts of several cards at the same time
D="$(dirname "$0")"; O="$1"; N="$2"; shift 2; i=0; declare -A G; for c in "$@"; do k=$((i%N)); G[$k]="${G[$k]} $c"; i=$((i+1)); done
for k in "${!G[@]}"; do bash "$D/run.sh" "$O/w$k" ${G[$k]} $MODE & done; wait; mkdir -p "$O/all"; mv -f "$O"/w*/*.png "$O"/w*/*.webp "$O/all/" 2>/dev/null; true
