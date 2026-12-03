# 澜海纵横 一键部署脚本
# 用法: 在 Windows 上右键"使用 PowerShell 运行"，或 powershell -File deploy.ps1
# 功能: 打包本地代码 -> 上传阿里云服务器 -> 重启 node 服务

$ErrorActionPreference = "Stop"

# ================== 配置 ==================
$ProjectDir    = "C:\Users\haozi\Desktop\lanhai"          # 本地项目目录（桌面工作版）
$ServerIP      = if ($env:LANHAI_SERVER_IP) { $env:LANHAI_SERVER_IP } else { "YOUR_SERVER_IP" }                            # 服务器公网 IP
$ServerUser    = "root"                                    # SSH 用户名
$ServerPath    = "/opt/lanhai"                             # 服务器部署目录
$WorkTemp      = "$env:TEMP\opencode"                      # 本地临时目录

Write-Host ""
Write-Host "========== 澜海纵横 一键部署 ==========" -ForegroundColor Cyan
Write-Host "项目目录: $ProjectDir"
Write-Host "服务器:   $ServerUser@$ServerIP"
Write-Host ""

# 检查项目目录
if (-not (Test-Path "$ProjectDir\index.html")) {
    Write-Host "[错误] 项目目录不存在或没有 index.html: $ProjectDir" -ForegroundColor Red
    exit 1
}

# ================== 1. 打包 ==================
Write-Host "[1/4] 正在打包代码（排除 node_modules 和视频）..." -ForegroundColor Yellow
$tmpDir   = Join-Path $WorkTemp "deploysrc"
$tarFile  = Join-Path $WorkTemp "lanhai.tar.gz"

# 清理旧临时目录
if (Test-Path $tmpDir) { Remove-Item $tmpDir -Recurse -Force }
New-Item -ItemType Directory -Path $tmpDir | Out-Null

# 复制核心文件（排除大文件）
Copy-Item "$ProjectDir\index.html", "$ProjectDir\admin.html" $tmpDir -ErrorAction SilentlyContinue
foreach ($d in @("css","js","images")) {
    Copy-Item "$ProjectDir\$d" "$tmpDir\$d" -Recurse -ErrorAction SilentlyContinue
}
# server 目录排除 node_modules
$serverTmp = Join-Path $tmpDir "server"
Copy-Item "$ProjectDir\server" $serverTmp -Recurse -ErrorAction SilentlyContinue
if (Test-Path "$serverTmp\node_modules") { Remove-Item "$serverTmp\node_modules" -Recurse -Force }

$sizeMB = [math]::Round((Get-ChildItem $tmpDir -Recurse -File | Measure-Object Length -Sum).Sum / 1MB, 1)
Write-Host "      打包内容 $sizeMB MB"

# 压缩
if (Test-Path $tarFile) { Remove-Item $tarFile -Force }
tar -czf $tarFile -C $tmpDir .
Write-Host "      压缩完成: $([math]::Round((Get-Item $tarFile).Length/1MB,1)) MB"

# ================== 2. 上传 ==================
Write-Host "[2/4] 上传到服务器..." -ForegroundColor Yellow
$pscp  = Join-Path $WorkTemp "pscp.exe"
$plink = Join-Path $WorkTemp "plink.exe"

# 工具缺失则下载
if (-not (Test-Path $pscp)) { Invoke-WebRequest -Uri "https://the.earth.li/~sgtatham/putty/latest/w64/pscp.exe" -OutFile $pscp -UseBasicParsing }
if (-not (Test-Path $plink)) { Invoke-WebRequest -Uri "https://the.earth.li/~sgtatham/putty/latest/w64/plink.exe" -OutFile $plink -UseBasicParsing }

$password = Read-Host "请输入服务器 root 密码" -AsSecureString
$plainPw  = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($password))
$hostkey  = if ($env:LANHAI_HOST_KEY) { $env:LANHAI_HOST_KEY } else { "" }

& $pscp -hostkey $hostkey -pw $plainPw "$tarFile" "${ServerUser}@${ServerIP}:/opt/lanhai-deploy.tar.gz" 2>&1 | ForEach-Object { Write-Host "      $_" }
if ($LASTEXITCODE -ne 0) { Write-Host "[错误] 上传失败" -ForegroundColor Red; exit 1 }

# ================== 3. 服务器端解压+重启 ==================
Write-Host "[3/4] 服务器解压并重启服务..." -ForegroundColor Yellow
$remoteCmd = "cd $ServerPath && rm -rf /opt/lanhai-new && mkdir -p /opt/lanhai-new && tar xzf /opt/lanhai-deploy.tar.gz -C /opt/lanhai-new && rm -rf $ServerPath/* && cp -a /opt/lanhai-new/. $ServerPath/ && rm -rf /opt/lanhai-new /opt/lanhai-deploy.tar.gz && cd $ServerPath/server && npm install better-sqlite3@11.10.0 --no-audit --no-fund > /dev/null 2>&1; systemctl restart lanhai; sleep 2; curl -s -o /dev/null -w 'DEPLOY_STATUS:%{http_code}' http://localhost:80/api/creators"

& $plink -ssh -hostkey $hostkey -pw $plainPw "${ServerUser}@${ServerIP}" $remoteCmd 2>&1 | ForEach-Object { Write-Host "      $_" }

# ================== 4. 验证 ==================
Write-Host "[4/4] 验证线上网站..." -ForegroundColor Yellow
Start-Sleep -Seconds 2
try {
    $r = Invoke-WebRequest -Uri "http://lhzh888.online" -UseBasicParsing -TimeoutSec 20
    if ($r.StatusCode -eq 200) {
        Write-Host ""
        Write-Host "========== 部署成功! ==========" -ForegroundColor Green
        Write-Host "网站: http://lhzh888.online"
        Write-Host "后台: http://lhzh888.online/admin.html"
        Write-Host "===============================" -ForegroundColor Green
    }
} catch {
    Write-Host "[警告] 部署完成但验证失败，请手动打开 http://lhzh888.online 检查" -ForegroundColor Yellow
}

Read-Host "按回车退出"