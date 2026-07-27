@echo off
echo ╔════════════════════════════════════════════════════════════════╗
echo ║           AUTOFACTS AI - API KEYS SETUP HELPER                ║
echo ╚════════════════════════════════════════════════════════════════╝
echo.

REM Check if .env exists
if exist ".env" (
    echo ✅ .env file found!
    echo.
    goto :check_keys
) else (
    echo ❌ .env file not found!
    echo.
    echo Creating .env from template...
    copy .env.example .env >nul
    echo ✅ .env file created!
    echo.
    echo 📝 Please edit .env and add your API keys:
    echo.
    goto :show_instructions
)

:check_keys
echo Checking API keys...
echo.

REM Check for placeholder values
findstr /C:"your_openai_api_key_here" .env >nul
if %ERRORLEVEL% EQU 0 (
    echo ❌ OpenAI API key not configured
    set OPENAI_MISSING=1
) else (
    echo ✅ OpenAI API key configured
    set OPENAI_MISSING=0
)

findstr /C:"your_google_ai_api_key_here" .env >nul
if %ERRORLEVEL% EQU 0 (
    echo ❌ Google AI API key not configured
    set GOOGLE_MISSING=1
) else (
    echo ✅ Google AI API key configured
    set GOOGLE_MISSING=0
)

findstr /C:"your_perplexity_api_key_here" .env >nul
if %ERRORLEVEL% EQU 0 (
    echo ❌ Perplexity API key not configured
    set PERPLEXITY_MISSING=1
) else (
    echo ✅ Perplexity API key configured
    set PERPLEXITY_MISSING=0
)

echo.

if %OPENAI_MISSING% EQU 1 (
    goto :show_instructions
)
if %GOOGLE_MISSING% EQU 1 (
    goto :show_instructions
)
if %PERPLEXITY_MISSING% EQU 1 (
    goto :show_instructions
)

echo ╔════════════════════════════════════════════════════════════════╗
echo ║              ALL API KEYS CONFIGURED! ✅                       ║
echo ╚════════════════════════════════════════════════════════════════╝
echo.
echo You're ready to run the workflow!
echo.
echo Run: npm run workflow
echo.
pause
exit /b 0

:show_instructions
echo ╔════════════════════════════════════════════════════════════════╗
echo ║                  API KEYS NEEDED                               ║
echo ╚════════════════════════════════════════════════════════════════╝
echo.
echo You need to get 3 API keys:
echo.
echo 1. OpenAI (ChatGPT 5.0 Go)
echo    Get from: https://platform.openai.com/api-keys
echo    Used for: Script and metadata generation
echo.
echo 2. Google AI (Gemini 3 Pro)
echo    Get from: https://aistudio.google.com/app/apikey
echo    Used for: Quality control and LLM Council tie-breaker
echo.
echo 3. Perplexity Premium
echo    Get from: https://www.perplexity.ai/settings/api
echo    Used for: Trend discovery and fact checking
echo    Note: Requires Perplexity Pro subscription ($20/month)
echo.
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo.
echo NEXT STEPS:
echo 1. Get your API keys from the URLs above
echo 2. Open .env file: notepad .env
echo 3. Replace placeholder text with your actual API keys
echo 4. Save and close
echo 5. Run this script again to verify
echo.
echo Opening .env file now...
timeout /t 2 >nul
notepad .env
echo.
echo After adding your API keys, run this script again to verify!
echo.
pause
