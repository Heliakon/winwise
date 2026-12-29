# Winwise v1.9

A guide to Windows 11 services: what each one does, what you gain or lose by turning it off, and a builder that creates a reversible PowerShell script for the services you choose.

Winwise is an independent personal project, intended for personal PCs. It doesn't approve changes to managed work devices: ask your IT team before changing services or running scripts on one.

## Use it

- **Online:** https://heliakon.github.io/winwise/
- **Offline:** [download winwise.html](https://github.com/heliakon/winwise/releases/latest/download/winwise.html) and open it in your browser. It's one self-contained file, so there's nothing to install and no internet connection needed.

Every release also has a `winwise.html.sha256` file. To check your download, run this in PowerShell and compare the result with it:

```
Get-FileHash .\winwise.html -Algorithm SHA256
```

## What's inside

- **157 Windows 11 service entries** explained in plain language, with privacy and performance tradeoffs, search, filters and sorting.
- **Script builder:** pick the features you don't use and Winwise selects the related services for your script.
- **Selection summary:** before you download, see each selected service, what stops working without it, and why a service was added automatically. The list matches the generated script.
- **Links to a single service:** use **Copy link** in a service's details. The link opens the same service in the reader's own language, for example https://heliakon.github.io/winwise/#service/Spooler. It never selects a service or contains your choices.
- **Safety built in:** every script supports a `-WhatIf` dry run, saves the original settings to a JSON backup before changing anything, and restores them with `-RestoreFrom`. Services that can break boot or sign-in are excluded.
- **Windows 11 backup options:** Windows Backup and OneDrive, File History, and a full disk image with Rescuezilla or Veeam Agent FREE.
- **Windows 11 repair options:** from Fix problems using Windows Update to a clean install, ordered from the mildest option, with what each one does to your files and apps. Plus a short list of useful Windows tools.
- **English, Polish and Swedish.** The page follows your browser's language list and falls back to English. A language you pick yourself is remembered in your browser.
- Opens in dark mode, with a light-mode switch for the current visit. No tracking or cookies; your motion and language preferences stay in your browser.

Version **1.9**, released **December 30, 2026**, adds links to single services and a selection summary, places work-computer guidance in the script builder, and makes the clean-install and script instructions safer. Version 1.8.1 added link previews, version 1.8 added automatic whole-drive backups with Veeam Agent FREE and explained when to choose Veeam or Rescuezilla, version 1.7.1 gave light mode stronger colors, and version 1.7 added Polish and Swedish and split the backup guide into **Windows 11 backup options** and **Windows 11 repair options**, with a new disk image section using Rescuezilla. See [CHANGELOG.md](CHANGELOG.md) for the release changes.

The guide content was last updated on **December 29, 2026**: the clean-install steps and the run and undo instructions. The service entries were not reviewed again for this release. The guide includes optional and build-dependent entries; your PC will not necessarily have every listed service.

## Using a generated script

The same steps are in the site under **How to run & undo**.

1. Create a System Restore point named "Before Winwise".
2. Open the script in a text editor. Check that `$SelectedServices` lists only services you want to disable, and read what each one does.
3. Copy the script folder’s full path from File Explorer, open PowerShell as Administrator, and use `Set-Location -LiteralPath "YOUR-COPIED-FOLDER-PATH"`. Administrator protection can give an elevated window a different user profile, so do not assume its Downloads folder is yours.
4. Preview: `.\Winwise-Services.ps1 -WhatIf`. This changes nothing and writes no backup.
5. If the preview shows what you expect, apply: `.\Winwise-Services.ps1`. Keep the backup path it prints, restart, and test your normal apps and devices.
6. Undo: `.\Winwise-Services.ps1 -RestoreFrom '.\Winwise-backup-....json'`. Use the first backup that lists the services you want to restore, because later backups can contain settings that an earlier run already changed.

The JSON backup covers only the settings of the selected services: startup type, delayed start and running state. It isn't a backup of your files or of Windows. A restore can fail for some services. The script then warns about each one and ends with an error; keep the backup, fix the reported problem and run the restore again.

### If PowerShell blocks the script

Skip this section if the preview runs. Otherwise, read the error message and check which execution policy applies. This command changes nothing:

```powershell
Get-ExecutionPolicy -List
```

If `MachinePolicy` or `UserPolicy` shows anything other than `Undefined`, an organization or administrator policy controls scripts on this PC. If that policy blocks the script, stop and ask your IT team. Don't try to work around it.

**If the error says the file isn't digitally signed:** Windows marks downloaded files. If you have reviewed this file and trust where it came from, you can remove the mark from this one file. The change stays with the file, also after you close the window.

```powershell
Unblock-File -LiteralPath ".\Winwise-Services.ps1"
```

**If the error says running scripts is disabled:** you can allow scripts in the current PowerShell window only. The change ends when you close the window. A later undo in a new window may need the same check again.

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned
```

If the script stays blocked after these checks, stop. Microsoft documents both commands: [Unblock-File](https://learn.microsoft.com/powershell/module/microsoft.powershell.utility/unblock-file) and [execution policies](https://learn.microsoft.com/powershell/module/microsoft.powershell.core/about/about_execution_policies).

The script only changes service startup settings and running state. It downloads nothing, creates no scheduled tasks and leaves security services alone. Read it before you run it: it comes with no warranty (see the license).

## Project structure

| Path | What it is |
| --- | --- |
| `index.html` | The whole site in one file, built from `src/`. Don't edit it by hand. |
| `src/` | The source files listed below |
| `tools/build.mjs` | Combines `src/` into `index.html`. Node.js only, no dependencies. |
| `tools/test-data.mjs`, `tools/test-script-dependencies.ps1` | Check directory data, selection rules, and script dependency handling using mock services. |
| `tools/test-i18n.mjs` | Checks language detection, plural forms, and that the Polish and Swedish text is complete and keeps the English markup. |
| `tools/test-app.mjs` | Checks service links, browser history, the selection summary, safety guidance, headings and accessible names. |
| `WINDOWS-TEST-PLAN.md` | How to test applying and restoring a script in a disposable Windows 11 VM, with expected results. |
| `.github/workflows/` | Checks that `index.html` matches `src/`, and attaches `winwise.html` to each release |

| File in `src/` | What it does |
| --- | --- |
| `index.html` | Page structure and all sections |
| `services.js` | Service data: descriptions, tradeoffs, risks and Microsoft sources |
| `script-builder.js` | Builds the script from the selected services |
| `script-template.ps1` | The PowerShell template the builder fills in |
| `app.js` | Directory, filters, service links, details dialog and builder interface |
| `intro.js`, `intro.css` | Opening animation |
| `galaxy.js` | Shared particle distribution, spiral shape, colors, and nebula glow for the three galaxy scenes |
| `launch-glass.js` | A rotating particle galaxy with mint and violet arms, a warm nebula glow, and compact gears in the START panel’s bottom-right corner; pauses with motion preferences and stops after START |
| `appearance-init.js`, `appearance.js` | Theme and motion settings |
| `i18n.js` | Language detection and switching, English interface text, and translation of data and page text |
| `i18n-pl.js`, `i18n-sv.js` | Polish and Swedish text: interface, static page text, the Tools, Backup and Repair pages, and service data |
| `theme.css`, `styles.css` | Colours and layout |

## Making changes

1. Edit the files in `src/`.
2. Run `node tools/build.mjs` (Node.js 18 or later).
3. Open `index.html` in your browser to check the change.
4. Commit `src/` and `index.html` together.

GitHub Actions rebuilds `index.html` on every push and pull request and fails if it doesn't match `src/`. While you edit, you can also serve `src/` with any local web server, for example `python3 -m http.server 8000 --directory src`, to see changes without rebuilding.

Run the data checks with `node tools/test-data.mjs` the translation checks with `node tools/test-i18n.mjs`, and the interface checks with `node tools/test-app.mjs`. Run the dependency regression checks with `pwsh -NoProfile -File tools/test-script-dependencies.ps1`, or use `powershell` instead of `pwsh` on Windows PowerShell 5.1. The dependency checks execute the template's ordering and preview/apply code against mock services; they do not change Windows services or the registry. GitHub Actions also runs all of these checks, including a Windows PowerShell 5.1 job. None of them prove that a real apply and restore works: use [WINDOWS-TEST-PLAN.md](WINDOWS-TEST-PLAN.md) for that, and only in a disposable VM.

Corrections and new services are welcome. Open an issue or a pull request, and link a Microsoft source for any change to what a service does. To report a security problem, see [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE) © 2026 Damian Machelski
