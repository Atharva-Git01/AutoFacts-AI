@echo off
echo ╔════════════════════════════════════════════════════════════════╗
echo ║              AUTOFACTS AI - QUICK START SCRIPT                ║
echo ╚════════════════════════════════════════════════════════════════╝
echo.

REM Check if .env exists
if not exist ".env" (
    echo ❌ ERROR: .env file not found!
    echo.
    echo Please create .env file from template:
    echo    copy .env.example .env
    echo.
    echo Then add your API keys to .env
    pause
    exit /b 1
)

REM Check if data files exist
if not exist "data\topic-history.json" (
    echo 📋 Initializing data files...
    copy data\topic-history.template.json data\topic-history.json >nul
    copy data\analytics.template.json data\analytics.json >nul
    copy data\upload-log.template.json data\upload-log.json >nul
    echo ✅ Data files initialized
    echo.
)

REM Create output directories
if not exist "output\videos" mkdir output\videos
if not exist "output\scripts" mkdir output\scripts
if not exist "output\metadata" mkdir output\metadata
if not exist "output\upload-instructions" mkdir output\upload-instructions
if not exist "data\council-logs" mkdir data\council-logs
if not exist "data\workflow-results" mkdir data\workflow-results

echo 🚀 Starting AutoFacts AI Workflow...
echo.
echo This will:
echo   1. Discover trending topics
echo   2. Generate factual script
echo   3. Validate through LLM Council
echo   4. Create 9:16 video
echo   5. Generate YouTube metadata
echo   6. Prepare upload instructions
echo.
echo ⏳ Please wait, this may take 2-5 minutes...
echo.

node src\workflow\main.js

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ╔════════════════════════════════════════════════════════════════╗
    echo ║                  WORKFLOW COMPLETED SUCCESSFULLY               ║
    echo ╚════════════════════════════════════════════════════════════════╝
    echo.
    echo 📁 Check output folder for:
    echo    - Videos: output\videos\
    echo    - Upload instructions: output\upload-instructions\
    echo.
) else (
    echo.
    echo ❌ Workflow failed. Check error messages above.
    echo.
)

pause
