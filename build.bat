@echo off
python -m pip install -r requirements.txt
python -m PyInstaller --clean --noconfirm --onefile --windowed --name DisasterResponseV3 --add-data "web;web" main.py
pause
