#!/usr/bin/env bash
# FOMO.DESK — installation du serveur de copie MT5 sur Oracle Cloud Always Free (Ubuntu 22.04 / 24.04, x86_64)
# Usage : curl -fsSL https://faucondev-fomodesk.157-180-44-243.sslip.io/mt5/oracle-setup.sh | bash -s -- <PROVISIONER_TOKEN>
# Installe : mémoire d'échange 4 Go, Wine (WineHQ stable), écran virtuel Xvfb, MetaTrader 5 (modèle),
#            le provisionneur FOMO.DESK en service systemd (redémarre seul, démarre avec la machine).
set -euo pipefail
TOKEN="${1:-${PROVISIONER_TOKEN:-}}"
API="${FOMO_API:-https://faucondev-fomodesk.157-180-44-243.sslip.io}"
[ ${#TOKEN} -ge 24 ] || { echo "Usage : bash oracle-setup.sh <PROVISIONER_TOKEN>"; exit 1; }
[ "$(uname -m)" = "x86_64" ] || { echo "Machine x86_64 requise (forme VM.Standard.E2.1.Micro). Les machines ARM (Ampere) ne font pas tourner MetaTrader 5."; exit 1; }
HOME_DIR="$HOME"; BASE="$HOME_DIR/fomo-mt5"; TPL="$BASE/mt5-template"
mkdir -p "$BASE"
log(){ echo -e "\n=== $* ==="; }

log "1/6 Mémoire d'échange (4 Go) — indispensable avec 1 Go de RAM"
if ! swapon --show | grep -q /swapfile; then
  sudo fallocate -l 4G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile
  grep -q '/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab >/dev/null
  echo 'vm.swappiness=60' | sudo tee /etc/sysctl.d/99-fomo.conf >/dev/null; sudo sysctl -p /etc/sysctl.d/99-fomo.conf >/dev/null
fi

log "2/6 Wine (WineHQ stable) + Xvfb"
export DEBIAN_FRONTEND=noninteractive
sudo dpkg --add-architecture i386
sudo apt-get update -y
sudo apt-get install -y wget curl ca-certificates gnupg lsb-release xvfb python3 cabextract
sudo mkdir -pm755 /etc/apt/keyrings
sudo wget -qO /etc/apt/keyrings/winehq-archive.key https://dl.winehq.org/wine-builds/winehq.key
sudo wget -qNP /etc/apt/sources.list.d/ "https://dl.winehq.org/wine-builds/ubuntu/dists/$(lsb_release -cs)/winehq-$(lsb_release -cs).sources"
sudo apt-get update -y
sudo apt-get install -y --install-recommends winehq-stable
WINE_BIN="$(command -v wine64 || ls /opt/wine-stable/bin/wine64 2>/dev/null || command -v wine)"
echo "Wine : $WINE_BIN ($("$WINE_BIN" --version))"

log "3/6 Écran virtuel (service fomo-xvfb)"
sudo tee /etc/systemd/system/fomo-xvfb.service >/dev/null <<EOF
[Unit]
Description=FOMO.DESK écran virtuel pour MetaTrader
[Service]
User=$USER
ExecStart=/usr/bin/Xvfb :99 -screen 0 1024x768x16 -nolisten tcp
Restart=always
[Install]
WantedBy=multi-user.target
EOF
sudo systemctl daemon-reload; sudo systemctl enable --now fomo-xvfb
export DISPLAY=:99 WINEDEBUG=-all WINEPREFIX="$TPL"

log "4/6 MetaTrader 5 (modèle copié pour chaque compte)"
if [ ! -f "$TPL/drive_c/Program Files/MetaTrader 5/terminal64.exe" ]; then
  "$WINE_BIN" wineboot -i >/dev/null 2>&1 || true
  "$WINE_BIN" reg add 'HKEY_CURRENT_USER\Software\Wine' /v Version /t REG_SZ /d win10 /f >/dev/null 2>&1 || true
  wget -qO "$BASE/mt5setup.exe" https://download.mql5.com/cdn/web/metaquotes.software.corp/mt5/mt5setup.exe
  ( "$WINE_BIN" "$BASE/mt5setup.exe" /auto >/dev/null 2>&1 & )
  echo -n "Installation de MetaTrader 5 (3 à 10 min)"
  for i in $(seq 1 120); do [ -f "$TPL/drive_c/Program Files/MetaTrader 5/terminal64.exe" ] && break; sleep 5; echo -n .; done; echo
  sleep 60   # le terminal se lance après l'installation et termine sa mise à jour
  pkill -f terminal64.exe || true; pkill -f mt5setup.exe || true; sleep 3
fi
[ -f "$TPL/drive_c/Program Files/MetaTrader 5/terminal64.exe" ] || { echo "Échec de l'installation de MetaTrader 5"; exit 1; }

log "5/6 Provisionneur FOMO.DESK"
wget -qO "$BASE/mt5_provisioner.py" "$API/mt5/mt5_provisioner.py"
umask 077
cat > "$BASE/provisioner.env" <<EOF
PROVISIONER_TOKEN=$TOKEN
FOMO_API=$API
MT5_TEMPLATE=$TPL
MT5_INSTANCES=$BASE/instances
WINE=$WINE_BIN
DISPLAY=:99
EOF
umask 022
sudo tee /etc/systemd/system/fomo-provisioner.service >/dev/null <<EOF
[Unit]
Description=FOMO.DESK provisionneur MT5 (un terminal par compte)
After=network-online.target fomo-xvfb.service
Wants=network-online.target
Requires=fomo-xvfb.service
[Service]
User=$USER
WorkingDirectory=$BASE
EnvironmentFile=$BASE/provisioner.env
ExecStart=/usr/bin/python3 -u $BASE/mt5_provisioner.py
Restart=always
RestartSec=10
KillMode=process
[Install]
WantedBy=multi-user.target
EOF
sudo systemctl daemon-reload; sudo systemctl enable --now fomo-provisioner

log "6/6 Terminé"
sleep 20; sudo journalctl -u fomo-provisioner -n 15 --no-pager || true
cat <<EOF

Le serveur de copie tourne. Suivre en direct :   sudo journalctl -u fomo-provisioner -f
Ajouter un courtier inconnu (ex. FTMO) :         copiez son fichier servers.dat dans
  $TPL/drive_c/Program Files/MetaTrader 5/config/  puis  sudo systemctl restart fomo-provisioner
EOF
