@echo off
echo ========================================
echo AutoFacts AI - Stable Diffusion Setup
echo ========================================
echo.
echo This script will:
echo 1. Clone AUTOMATIC1111 Stable Diffusion WebUI
echo 2. Set up the environment
echo 3. Enable API access
echo.
echo Installation location: C:\stable-diffusion-webui
echo.
pause

cd C:\
echo.
echo [1/4] Cloning Stable Diffusion WebUI...
git clone https://github.com/AUTOMATIC1111/stable-diffusion-webui.git
if errorlevel 1 (
    echo ERROR: Failed to clone repository
    pause
    exit /b 1
)

cd stable-diffusion-webui
echo.
echo [2/4] Creating webui-user.bat with API enabled...
(
echo @echo off
echo.
echo set PYTHON=
echo set GIT=
echo set VENV_DIR=
echo set COMMANDLINE_ARGS=--api --listen --xformers
echo.
echo call webui.bat
) > webui-user.bat

echo.
echo [3/4] Creating quick start script...
(
echo @echo off
echo echo Starting Stable Diffusion WebUI with API enabled...
echo echo.
echo echo WebUI will be available at: http://127.0.0.1:7860
echo echo API will be available at: http://127.0.0.1:7860/docs
echo echo.
echo call webui-user.bat
) > start-sd-api.bat

echo.
echo [4/4] Setup complete!
echo.
echo ========================================
echo NEXT STEPS:
echo ========================================
echo.
echo 1. Run: C:\stable-diffusion-webui\webui-user.bat
echo    (First run will download models - takes 10-15 minutes)
echo.
echo 2. Wait for "Running on local URL: http://127.0.0.1:7860"
echo.
echo 3. Open browser to http://127.0.0.1:7860
echo.
echo 4. Download DreamShaper XL model from:
echo    https://civitai.com/models/112902/dreamshaper-xl
echo.
echo 5. Place model in:
echo    C:\stable-diffusion-webui\models\Stable-diffusion\
echo.
echo ========================================
echo.
echo Quick start: Run C:\stable-diffusion-webui\start-sd-api.bat
echo.
pause
