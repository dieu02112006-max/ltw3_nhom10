$ErrorActionPreference = 'Stop'
$audioDirectory = Join-Path $PSScriptRoot '../public/audio'
$items = @(
  @{id='rain'; path='exuberate/sounds/580542'; preview='580/580542_1810340'},
  @{id='cafe'; path='samyi/sounds/382314'; preview='382/382314_7113828'},
  @{id='forest'; path='upkey/sounds/826326'; preview='826/826326_3007422'},
  @{id='fireplace'; path='NickTayloe/sounds/813328'; preview='813/813328_11606594'},
  @{id='ocean'; path='giddster/sounds/435369'; preview='435/435369_1738686'},
  @{id='keyboard'; path='SamsterBirdies/sounds/489424'; preview='489/489424_5487341'},
  @{id='design-lab'; path='JW_Audio/sounds/844227'; preview='844/844227_13183432'},
  @{id='office'; path='richwise/sounds/456207'; preview='456/456207_1481531'},
  @{id='cat-purr'; path='megrez7274/sounds/508688'; preview='508/508688_10953321'},
  @{id='wind-chimes'; path='giddster/sounds/437337'; preview='437/437337_1738686'},
  @{id='lava'; path='Robo9418/sounds/840409'; preview='840/840409_15176424'}
)
$manifest = foreach ($item in $items) {
  [ordered]@{
    id=$item.id
    file="soundboard-$($item.id).mp3"
    source="https://freesound.org/people/$($item.path)/"
    author=($item.path -split '/')[0]
    license='CC0 1.0'
    licenseUrl='https://creativecommons.org/publicdomain/zero/1.0/'
    download="https://cdn.freesound.org/previews/$($item.preview)-hq.mp3"
  }
}
$manifest | ConvertTo-Json -Depth 5 | Set-Content -Encoding utf8 (Join-Path $audioDirectory 'soundboard-sources.json')
$manifest | ForEach-Object -Parallel {
  $destination = Join-Path $using:audioDirectory $_.file
  if ($_.id -in @('rain', 'cafe') -and (Test-Path $destination) -and (Get-Item $destination).Length -gt 1000) {
    Write-Output "Already downloaded $($_.id)"
    return
  }
  $temporary = "$destination.part"
  Invoke-WebRequest -UseBasicParsing -Uri $_.download -OutFile $temporary -TimeoutSec 300 -ErrorAction Stop
  if ((Get-Item $temporary).Length -lt 1000) { throw "Invalid audio $($_.id)" }
  Move-Item -LiteralPath $temporary -Destination $destination -Force
  Write-Output "Downloaded $($_.id)"
} -ThrottleLimit 8
