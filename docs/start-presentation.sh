#!/bin/bash

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}🎯 Strand Agents - Presentation Server${NC}"
echo -e "======================================\n"

# Get local IP
IP=$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null)

if [ -z "$IP" ]; then
    echo -e "${YELLOW}⚠️  Não foi possível detectar o IP. Conecte-se ao WiFi.${NC}"
    exit 1
fi

PORT=8000

echo -e "${GREEN}✅ IP Local detectado: $IP${NC}\n"

# URLs
PRESENTATION_URL="http://$IP:$PORT/strand-agents-presentation.html"
REMOTE_URL="http://$IP:$PORT/strand-agents-remote.html"
LOCAL_PRESENTATION="http://localhost:$PORT/strand-agents-presentation.html"
LOCAL_REMOTE="http://localhost:$PORT/strand-agents-remote.html"

echo -e "${BLUE}📺 APRESENTAÇÃO (Computador):${NC}"
echo -e "   $LOCAL_PRESENTATION"
echo -e ""
echo -e "${BLUE}🎮 CONTROLE REMOTO (Celular):${NC}"
echo -e "   $REMOTE_URL"
echo -e ""

# Generate QR Code for mobile access
echo -e "${YELLOW}📱 QR Code para o Controle Remoto:${NC}\n"

# Check if qrencode is installed
if command -v qrencode &> /dev/null; then
    qrencode -t ANSI256 "$REMOTE_URL"
else
    # Fallback: use online service or text instructions
    echo -e "${YELLOW}   (instale 'qrencode' para ver QR Code: brew install qrencode)${NC}"
    echo -e "\n   ${GREEN}Ou acesse manualmente no celular:${NC}"
    echo -e "   $REMOTE_URL\n"
fi

echo -e "\n${GREEN}🚀 Iniciando servidor na porta $PORT...${NC}"
echo -e "${YELLOW}   Pressione Ctrl+C para parar${NC}\n"
echo -e "======================================\n"

# Start Python HTTP server
python3 -m http.server $PORT
