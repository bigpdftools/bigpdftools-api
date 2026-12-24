#!/usr/bin/env sh
# Merge two PDFs into one.
# Usage: BIGPDF_API_KEY=bk_test_... sh merge.sh a.pdf b.pdf
set -eu
API="${BIGPDF_API_URL:-https://api.bigpdftools.com}"

# Create the job and wait up to 30 s for it in the same request.
job=$(curl -sS -X POST "$API/v1/jobs?wait=30" \
  -H "Authorization: Bearer $BIGPDF_API_KEY" \
  -F tool=merge -F "files=@$1" -F "files=@$2")

id=$(printf '%s' "$job" | sed -n 's/^{"id":"\([^"]*\)".*/\1/p')
case "$job" in
  *'"status":"succeeded"'*) ;;
  *) echo "Job did not succeed: $job" >&2; exit 1 ;;
esac

curl -sS -H "Authorization: Bearer $BIGPDF_API_KEY" -o merged.pdf "$API/v1/jobs/$id/result"
echo "Saved merged.pdf ($id)"
