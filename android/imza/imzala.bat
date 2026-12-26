@echo off
chcp 65001 >nul
setlocal EnableExtensions
title Qürubda Bakı: mağaza faylını imzala
rem  First run: makes the upload key in the Documents folder. Every run: signs the store file that lies beside this file.
rem  The password is typed by you into Java's own keytool and jarsigner; this file never sees or keeps it.
set "YER=%~dp0"
if not defined QB_QOVLUQ set "QB_QOVLUQ=%USERPROFILE%\Documents\qurubda-acar"
set "ACAR=%QB_QOVLUQ%\qurubda-yukleme.jks"
set "GIRIS=%YER%qurubda-magaza-imzasiz.aab"
set "CIXIS=%YER%qurubda-magaza.aab"

set "JB="
for /d %%D in ("%ProgramFiles%\Eclipse Adoptium\jdk-*" "%ProgramFiles%\Microsoft\jdk-*" "%ProgramFiles%\Java\jdk-*") do if exist "%%~D\bin\jarsigner.exe" set "JB=%%~D\bin\"
if not defined JB if defined JAVA_HOME if exist "%JAVA_HOME%\bin\jarsigner.exe" set "JB=%JAVA_HOME%\bin\"
if not defined JB goto javasiz

if not exist "%GIRIS%" goto faylsiz
if exist "%TEMP%\qb-imza.txt" del "%TEMP%\qb-imza.txt"
if exist "%ACAR%" goto imza

echo.
echo  Açar hələ yoxdur, indi yaradılır: %ACAR%
echo  İki dəfə eyni parolu yaz (ən azı 6 işarə). Yazanda ekranda görünmür, bu düzdür.
echo  Parolu kağıza da yaz. Heç kimə, mənə də göndərmə.
echo.
if not exist "%QB_QOVLUQ%" mkdir "%QB_QOVLUQ%"
rem  Java can't take letters like ə and ş in a path that is typed to it, so it works inside the folder with plain names.
cd /d "%QB_QOVLUQ%" || goto xeta
"%JB%keytool.exe" -genkeypair -keystore qurubda-yukleme.jks -storetype PKCS12 -alias yukleme -keyalg RSA -keysize 2048 -sigalg SHA256withRSA -validity 10000 -dname "CN=Qurubda Baki"
if errorlevel 1 goto xeta
if not exist "%ACAR%" goto xeta

:imza
echo.
echo  Fayl imzalanır. Açarın parolunu yaz. Fayl böyükdür, bir neçə dəqiqə çəkə bilər.
echo.
cd /d "%QB_QOVLUQ%" || goto xeta
if exist "%CIXIS%" del "%CIXIS%"
copy /y "%GIRIS%" giris.tmp >nul || goto xeta
"%JB%jarsigner.exe" -keystore qurubda-yukleme.jks -sigalg SHA256withRSA -digestalg SHA-256 -signedjar cixis.tmp giris.tmp yukleme >"%TEMP%\qb-imza.txt"
if errorlevel 1 goto xeta
"%JB%jarsigner.exe" -verify cixis.tmp | findstr /C:"jar verified" >nul
if errorlevel 1 goto xeta
move /y cixis.tmp "%CIXIS%" >nul || goto xeta
del giris.tmp

echo.
echo  HAZIRDIR: %CIXIS%
echo  Play Console-a bu faylı yüklə.
echo.
echo  Bu qovluğun surətini fləşkaya köçür: %QB_QOVLUQ%
goto son

:javasiz
echo.
echo  Java tapılmadı. Başlat menyusunda "Terminal" aç, bu sətri yapışdır və Enter bas:
echo.
echo  winget install EclipseAdoptium.Temurin.21.JDK
echo.
echo  Qurulandan sonra bu fayla yenidən iki dəfə bas.
set "KOD=2" & goto dayan
:faylsiz
echo.
echo  "qurubda-magaza-imzasiz.aab" bu faylın yanında deyil. Onu bu qovluğa köçür: %YER%
set "KOD=3" & goto dayan
:xeta
if exist "%QB_QOVLUQ%\giris.tmp" del "%QB_QOVLUQ%\giris.tmp"
if exist "%QB_QOVLUQ%\cixis.tmp" del "%QB_QOVLUQ%\cixis.tmp"
echo.
if exist "%TEMP%\qb-imza.txt" findstr /C:"rror" "%TEMP%\qb-imza.txt"
echo  Alınmadı. Çox vaxt səbəb səhv yazılan paroldur, yenidən sına. Olmasa, bu pəncərənin şəklini mənə göndər.
set "KOD=1" & goto dayan
:son
set "KOD=0"
:dayan
echo.
if not defined QB_SINAQ pause
exit /b %KOD%
