@echo off
setlocal
cd /d "%~dp0"
set "JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-17.0.21.10002-hotspot"
set "PATH=%JAVA_HOME%\bin;%PATH%"
set "MAVEN=C:\Users\luisa\Documents\Codex\tools\apache-maven-3.9.11\bin\mvn.cmd"
if not exist "%JAVA_HOME%\bin\java.exe" (
  echo Java nao encontrado em %JAVA_HOME%
  exit /b 1
)
if not exist "%MAVEN%" (
  echo Maven nao encontrado em %MAVEN%
  exit /b 1
)
echo Abra http://localhost:8080 no navegador.
call "%MAVEN%" spring-boot:run
