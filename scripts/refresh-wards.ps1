param([switch]$Refresh)
$ErrorActionPreference='Stop'
$u='https://sec.up.nic.in/site/NewWinnerList2023.aspx'
$all=[Collections.Generic.List[object]]::new()
$first=Invoke-WebRequest $u
$select=[regex]::Match($first.Content,'(?s)<select[^>]+id="ctl00_ContentPlaceHolder1_ddlDistrict".*?</select>').Value
$districts=[regex]::Matches($select,'<option value="([1-9]\d*)">([^<]+)') | ForEach-Object { [pscustomobject]@{Id=$_.Groups[1].Value;Name=$_.Groups[2].Value} }
if($districts.Count -ne 75){throw 'Unexpected SEC district count'}
$cache=Join-Path (Get-Location) '.tools/ward-import-v2'
[IO.Directory]::CreateDirectory($cache)|Out-Null
$results=$districts | ForEach-Object -Parallel {
$ErrorActionPreference='Stop'
$district=$_
$u=$using:u
$file=Join-Path $using:cache ($district.Id+'.json')
if(!$using:Refresh -and (Test-Path $file)){[pscustomobject]@{Rows=(Get-Content $file -Raw | ConvertFrom-Json -NoEnumerate)};return}
for($attempt=1;$attempt -le 3;$attempt++){
try{
$all=[Collections.Generic.List[object]]::new()
foreach($role in '8','10','12'){
 $r=Invoke-WebRequest $u -SessionVariable sec -TimeoutSec 90 -MaximumRetryCount 2
 $event='ctl00$ContentPlaceHolder1$ddlDistrict'
 $arg=''
 $seen=@{}
 $chooseRole=$role -ne '8'
 while($true){

   $b=@{}
   foreach($m in [regex]::Matches($r.Content,'<input[^>]*type="hidden"[^>]*name="([^"]+)"[^>]*value="([^"]*)"')){$b[$m.Groups[1].Value]=[Net.WebUtility]::HtmlDecode($m.Groups[2].Value)}
   $b['__EVENTTARGET']=if($chooseRole){'ctl00$ContentPlaceHolder1$DropDownList1'}else{$event};$b['__EVENTARGUMENT']=$arg;$b['ctl00$ContentPlaceHolder1$DropDownList1']=$role;$b['ctl00$ContentPlaceHolder1$ddlDistrict']=if($chooseRole){'0'}else{$district.Id}
   $r=Invoke-WebRequest $u -WebSession $sec -Method Post -Body $b -TimeoutSec 90 -MaximumRetryCount 2
  if($chooseRole){$chooseRole=$false;continue}
  $before=$all.Count
  foreach($row in [regex]::Matches($r.Content,'(?is)<tr[^>]*>\s*((?:<td>.*?</td>\s*){16})</tr>')){
   $c=@([regex]::Matches($row.Groups[1].Value,'(?is)<td>(.*?)</td>')|ForEach-Object {[Net.WebUtility]::HtmlDecode($_.Groups[1].Value).Trim()})
   if($c[0] -ne $district.Name -or $c.Count -ne 16 -or $c[2] -notmatch '^(\d+)\s*[-–.]?\s*(.*)$'){continue}
   $key="$($c[0])/$($c[1])/$($matches[1])"
   if($seen.ContainsKey($key)){continue}
   $seen[$key]=1
   $all.Add(@($c[0],$role,$c[1],$matches[1],$matches[2],$c[4],$c[8],$(if($c[11] -match '^[6-9]\d{9}$'){$c[11]}else{''})))
  }
  if($all.Count -eq $before){break}
  if(!$r.Content.Contains('>Next<')){break}
  $event='ctl00$ContentPlaceHolder1$winnerdetail';$arg='Page$Next'
 }
}
[IO.File]::WriteAllText($file,(ConvertTo-Json -InputObject $all.ToArray() -Depth 3 -Compress))
[pscustomobject]@{Rows=$all.ToArray()}
break
}catch{if($attempt -eq 3){throw};Start-Sleep -Seconds 2}
}
} -ThrottleLimit 6
foreach($result in $results){foreach($row in $result.Rows){$all.Add($row)}}
$covered=@($all | ForEach-Object {$_[0]} | Sort-Object -Unique)
if($covered.Count -ne $districts.Count -or $all.Count -lt 10000){throw "Incomplete SEC export: $($all.Count) wards"}
[IO.Directory]::CreateDirectory('ui/public')|Out-Null
[IO.File]::WriteAllText((Join-Path (Get-Location) 'ui/public/wards-2023.json'),(ConvertTo-Json -InputObject $all.ToArray() -Depth 3 -Compress))
Write-Output "$($all.Count) published wards"
