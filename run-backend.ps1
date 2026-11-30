$env:JAVA_HOME = "C:\Users\Acer\AppData\Local\Programs\Eclipse Adoptium\jdk-21.0.13.9-hotspot"
$env:Path = "$env:JAVA_HOME\bin;$env:Path"
. "$PSScriptRoot\local-secrets.ps1"
Set-Location "$PSScriptRoot\backend"
.\mvnw.cmd spring-boot:run