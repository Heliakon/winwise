# Windows 11 test plan: apply and restore

**Status for v1.9: not run.** A real apply and restore is unverified. The automated checks use mock services, so they don't prove that this round trip works.

This plan tests one service, once, in a disposable virtual machine (VM).

## Before you start

Run this plan only if all of these are true:

- You are allowed to use this VM for the test, and nobody else uses it.
- It runs Windows 11 and is not managed by an organization.
- You can open its local console. Don't test through Remote Desktop.
- It has a clean snapshot that you can return to.

Never run a generated script for this test on your own PC, a managed or shared computer, or a CI runner.

A service that is skipped is not a pass. If the script reports `Not installed`, `Already disabled` or `Skipped`, choose another service and start again from the snapshot.

## 1. Choose a service

`SysMain` is the suggested service: it is normally automatic and running, so the test covers stopping and starting. Confirm this in the VM, because defaults vary.

1. In the VM, open Windows PowerShell as administrator.
2. Record the versions:

   ```powershell
   Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion' | Select-Object DisplayVersion, CurrentBuild, UBR
   $PSVersionTable.PSVersion
   ```

3. Record the original state. These commands only read settings:

   ```powershell
   $name = 'SysMain'
   Get-Service -Name $name | Select-Object Name, StartType, Status
   Get-ItemProperty -LiteralPath "HKLM:\SYSTEM\CurrentControlSet\Services\$name" | Select-Object Start, DelayedAutoStart
   (Get-Service -Name $name).DependentServices | Select-Object Name, StartType, Status
   ```

**Expected:** the service exists, `Start` is 2 or 3, and `Status` is `Running` or `Stopped`. No dependent service is enabled or running. An empty `DelayedAutoStart` means that the value doesn't exist; record it as "absent".

If any of this is different, choose another service from the script builder.

## 2. Create the script

1. Open the `index.html` or `winwise.html` you want to test in the VM.
2. In the script builder, select only the chosen service.
3. Check that **Your selection** lists that service and nothing else.
4. Download the script into a new, empty folder, for example `C:\WinwiseTest`.
5. Open the script in a text editor. Check that `$SelectedServices` contains only that service.
6. In the PowerShell window, go to that folder with `Set-Location`.

If PowerShell blocks the script, follow **If PowerShell blocks the script** in the [README](README.md), and record what you did.

## 3. Preview

1. Run `.\Winwise-Services.ps1 -WhatIf`.
2. Repeat the commands from section 1, step 3.
3. Run `Get-ChildItem .\Winwise-backup-*.json`.

**Expected:** the preview names the service and ends with `Preview only`. Startup type, delayed start and running state are unchanged. No backup file exists.

## 4. Apply once

1. Run `.\Winwise-Services.ps1`.
2. Repeat the commands from section 1, step 3.
3. Open the backup file and compare it with the state you recorded.

**Expected:** the script reports `1 changed; 0 skipped; 0 failed`. `Start` is 4 and `Status` is `Stopped`. There is exactly one backup file. Its `Start`, `DelayedPresent`, `DelayedValue` and `State` match the original state.

## 5. Restore in a new window

1. Close PowerShell, then open it again as administrator.
2. Go to the script folder with `Set-Location`.
3. Run the restore with the backup from section 4:

   ```powershell
   .\Winwise-Services.ps1 -RestoreFrom '.\Winwise-backup-YOUR-RUN.json'
   ```

4. Repeat the commands from section 1, step 3.

**Expected:** the script reports `Restored SysMain`, or your chosen service, with no warnings. All values match the original state, including an absent `DelayedAutoStart`. If the script was blocked in the new window, a session policy from the earlier window has ended; record this.

## 6. Restart and check again

1. Restart the VM.
2. Repeat the commands from section 1, step 3.
3. Use the feature that belongs to the service. For `SysMain`, open a few apps and check the System log in Event Viewer for new errors from the service.

**Expected:** startup type and delayed start match the original state. An automatic service is running again. A manual service can be stopped until something needs it.

## 7. Record the result and clean up

Copy this table into the release notes or an issue. Leave out computer names, user names and paths. Don't attach the backup file: it contains the computer name and an ID for the Windows installation.

| Item | Result |
| --- | --- |
| Date and Winwise version | |
| Windows version and build | |
| PowerShell version | |
| Service | |
| Original startup, delayed start, state | |
| Preview: unchanged, no backup | |
| Apply: changed, backup correct | |
| Restore in a new window | |
| After restart | |
| Differences from the expected results | |

Then return the VM to its clean snapshot.
