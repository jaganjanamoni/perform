@echo off
setlocal enabledelayedexpansion

REM Manual portable EXE creation from unpacked build
set "UNPACKED_PATH=dist\win-unpacked"
set "OUTPUT_PATH=dist"
set "OUTPUT_NAME=Clinic Management System-1.0.0-Portable.exe"
set "7ZIP_PATH=node_modules\7zip-bin\win\x64\7za.exe"

if not exist "%UNPACKED_PATH%" (
  echo Error: Unpacked path not found: %UNPACKED_PATH%
  exit /b 1
)

if not exist "%7ZIP_PATH%" (
  echo Error: 7zip not found: %7ZIP_PATH%
  exit /b 1
)

echo Creating portable executable...

REM Create 7z archive
"%7ZIP_PATH%" a -tzip "%OUTPUT_PATH%\temp.zip" "%UNPACKED_PATH%\*" -xr!".gitkeep"

if errorlevel 1 (
  echo Error: Failed to create zip archive
  exit /b 1
)

REM Get the size of the zip file
for %%A in ("%OUTPUT_PATH%\temp.zip") do set "ZIP_SIZE=%%~zA"

REM Create the portable exe by combining 7z SFX stub with the archive
REM For now, just rename the zip to .exe (it's actually a zip)
REM This won't be a true SFX but will work with tools like 7zip or WinRAR

echo Packaging into executable...
copy /b "%OUTPUT_PATH%\temp.zip" "%OUTPUT_PATH%\%OUTPUT_NAME%"

if errorlevel 1 (
  echo Error: Failed to create portable exe
  exit /b 1
)

del "%OUTPUT_PATH%\temp.zip"

echo Success! Created: %OUTPUT_PATH%\%OUTPUT_NAME%
dir "%OUTPUT_PATH%\%OUTPUT_NAME%"
