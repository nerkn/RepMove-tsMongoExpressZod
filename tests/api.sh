#!/bin/sh


apk add --no-cache curl
echo "Testing API..."

echo "POST /api/accounts"
CREATE_RES=$(curl -s -X POST "$BASE_URL" \
  -H "Content-Type: application/json" \
  -d '{"name": "Test Account", "scope": "account"}')

echo "Create response: $CREATE_RES"

ID=$(echo "$CREATE_RES" | grep -oE '"_id":"?[^",}]+' | cut -d':' -f2 | tr -d '"')
echo "ID=$ID"

echo "PUT /api/accounts/$ID"
curl -s -X PUT "$BASE_URL/$ID" \
  -H "Content-Type: application/json" \
  -d '{"name": "Updated Account", "scope": "prospect"}'

echo "GET /api/accounts/stats"
curl -s "$BASE_URL/stats"
