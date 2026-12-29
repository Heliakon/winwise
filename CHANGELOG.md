# Changelog

## v1.9 — December 30, 2026

### Added

- **Links to a single service.** **Copy link** in the service details copies an address such as `#service/Spooler`. It uses the Windows service name, so it works in every language. Back, Forward, Escape and reload work as expected, and an unknown or damaged link opens the directory with a message. A link never selects a service, and it contains no choices or system data.
- In the downloaded file, the button is called **Copy public link** and copies the address of the online guide, so your local file path isn't shared. If the browser blocks copying, the link appears in a field you can copy from.
- **Selection summary** in the script builder: each service with its display name, service name and what stops working, plus the reason when Windows Search adds Work Folders. It uses the same list, in the same order, as the generated script, and explains that the real run can skip services.
- **Work-computer guidance** near the top of the script builder and beside both download buttons. The guide is intended for personal PCs and doesn't approve changes to managed devices. The Remote Registry note stays.
- `tools/test-app.mjs` checks links, history, the summary, the safety guidance, headings and accessible names. GitHub Actions runs it.
- `WINDOWS-TEST-PLAN.md` describes how to test a real apply and restore in a disposable Windows 11 VM.

### Fixed

- **Clean install** no longer tells you to delete the partitions on Disk 0. It now asks for a checked backup, has you identify the Windows drive by model, disk ID, location path and size before and during Setup, explains why a disk number alone isn't enough, and tells you to stop if you aren't sure. The warning comes before the steps.
- **Running a script:** the README, the instructions in the site and the comments in the script now describe the same steps. Applying comes only after your review, undo uses the first backup that lists the service, and a restore that fails for some services is explained.
- **Blocked scripts:** unblocking one reviewed file and allowing scripts in the current window are now separate steps, each only for the error it solves. The instructions tell you to stop if an organization policy blocks the script.
- Accessibility: **Useful tools** no longer skips a heading level, and the accessible names of the service count, service entries and **View** controls contain their visible text.

### Updated

- The visible version is **v1.9**. Generated scripts carry the v1.9 label and new comments; their behavior is unchanged.
- The displayed guide-content date is **December 29, 2026**, for the clean-install steps and the run and undo instructions.

The directory still has **157 entries**, and the builder still offers **28 services** in **12 feature groups**. Service entries were not changed or reviewed again. The clean-install steps were compared with Microsoft's reinstall and multiple-drive documentation on December 29, 2026, but not tested on a PC. Applying and restoring a script was not tested on a real Windows 11 installation for this release.

## v1.8.1 — November 27, 2026

### Added

- **Link previews:** a shared Winwise link shows the title, description and a preview image on social media and in chat apps. The image is `social-preview.jpg` at the repository root.

### Updated

- The visible version is **v1.8.1**. Generated scripts carry the v1.8.1 label; their behavior is unchanged.

## v1.8 — November 3, 2026

### Added

- **Automatic disk image with Veeam Agent FREE:** setting up scheduled whole-drive backups from inside Windows, making the recovery USB stick, getting single files back, and restoring the whole PC. Based on Veeam's user guide for build 13.1.2.812.
- The Rescuezilla and Veeam sections each say when to choose one over the other. The **Back up the whole drive** choice and the comparison table include Veeam.

### Removed

- `SERVICE-REVIEW.md`, which was out of date, and the links to it.
- From the start of the backup page: the **Keep important files in two places** note and the paragraph about availability and checking restores. The note about restore points stays.

### Updated

- The visible version is **v1.8**. Generated scripts carry the v1.8 label; their behavior is unchanged.

## v1.7.1 — November 3, 2026

### Changed

- Light mode has stronger colors: darker borders and secondary text, a page background that sets off the white cards, and stronger green, amber, purple, blue, and red labels. All text pairs keep at least 4.5:1 contrast. Dark mode is unchanged.
- The backup page starts with **What are you looking for?** and two choices: **Back up only my personal files** and **Back up the whole drive**. Polish and Swedish use the same wording.
- The links to Windows Backup and OneDrive, File History, and Rescuezilla are larger, and each has a one-line explanation of the tool.

### Updated

- The visible version is **v1.7.1**. Generated scripts carry the v1.7.1 label; their behavior is unchanged.

## v1.7 — November 3, 2026

### Changed

- The backup page is split into two pages. **Windows 11 backup options** (`#backup`) covers copies of your files and your whole PC. **Windows 11 repair options** (`#repair`) covers what to do when Windows doesn't work. The menu shows **Backup options** and **Repair options**.
- Every option uses the same layout: **What it does**, **What you need**, **Watch out**, and **Steps**. Warnings about data loss come before the steps.
- The backup page starts with **Which option do I need?** and a table that compares Windows Backup and OneDrive, File History, and a disk image.
- The repair page starts with two tables, **Windows starts** and **Windows doesn't start**, each ordered from the option that changes the least. Startup Repair and Uninstall Updates have their own sections, and the Recovery Drive is a full section again.
- The script builder, the change guide, and the run instructions now link to **How to create a restore point** on the repair page.
- Each page has its own accent so you can tell them apart: green for **Backup options** and amber for **Repair options**. The color appears on the section borders, the key word in the page title, and the word in the menu.

### Added

- **Polish and Swedish.** Every view, including the service directory, the script builder, dialogs, messages, and accessibility labels, is available in English, Polish, and Swedish. A switcher in the header shows **English**, **Polski**, and **Svenska**.
- The language is chosen from a saved manual choice, then the browser's language list (regional variants such as pl-PL or sv-SE count), then English. Only a manual choice is saved, in the browser's local storage; without storage, switching still works until the page is reloaded. Location and IP addresses are not used.
- Windows menu paths in the Polish and Swedish text use the labels of Polish and Swedish Windows, checked against Microsoft's localized support pages. Where no localized page shows a label, the English label follows in parentheses. Service display names, product names, commands, and URLs stay unchanged.
- `tools/test-i18n.mjs` checks language detection, storage fallback, plural forms, complete dictionaries, and that translated pages keep the English markup. GitHub Actions runs it.
- **Disk image with Rescuezilla:** making and restoring a full disk image with Rescuezilla 2.6.2 or newer, written to a USB stick with balenaEtcher. It includes checking the image with Verify Image and Image Explorer, and links to Rescuezilla on GitHub.

### Removed

- Backup and Restore (Windows 7) and the old full system image section.

### Updated

- The visible version is **v1.7**, and the displayed update date is **November 3, 2026**. Generated scripts carry the v1.7 label; their behavior is unchanged, and they are the same in every language.

## v1.6.2 — October 30, 2026

### Changed

- **How to back up your OS** is wider (up to 1,320 px) and shows each section as a separate card, with page background between them.
- On screens wider than 1,100 px, each section uses two columns: the introduction, summary and sources on the left, and the steps on the right. Smaller screens keep a single column.
- The overview shows **Back up my files**, **Recover Windows** and **A practical combination** side by side.

### Removed

- The clean install no longer asks you to check that the digital license is linked to a Microsoft account, or to have a product key, before you start.

### Updated

- The visible version is **v1.6.2**, and the displayed update date is **October 30, 2026**. Generated scripts carry the v1.6.2 label; their behavior is unchanged.
- The standalone `index.html` has been rebuilt with all changes.

The directory still has **157 entries**, and the builder still offers **28 services** in **12 feature groups**. Service entries were not changed. The backup content was last checked against Microsoft documentation on October 29, 2026; this release changes its layout and removes one sentence.

## v1.6.1 — October 29, 2026

### Fixed

- **Clean install** now includes Microsoft's safety steps: check that the digital license is linked or have a product key, choose the matching edition, delete partitions only on **Disk 0**, and don't change partitions on any other disk.
- **Recovery Drive** has short creation steps again, with the warning that creating it erases the selected USB drive. The practical combination suggests an installation USB or a Recovery Drive, and mentions manufacturer recovery media, as Microsoft's recovery guidance does.
- **Reinstall and keep everything** follows Microsoft's steps: **Change what to keep → Keep personal files and apps**. The unsourced language-and-edition condition is replaced by Microsoft's edition-match requirement.
- **System Image Recovery** no longer gives an exact menu path. It may appear only after **See more recovery options**, and the page again notes that a Microsoft technical reference describes the tool as Windows Server-only.
- The Windows on Arm note links to Microsoft's Windows 11 Arm64 download, which may need manufacturer drivers.
- **Reset this PC** warns not to restart the PC during a reset, even if the screen stays black for more than 15 minutes, and mentions **Clean data** before giving a PC away.
- **Fix problems using Windows Update** lists Microsoft's minimum version: Windows 11, version 22H2 or later with the February 2024 optional update or a later update.
- Startup Repair is no longer described as keeping files and apps; only Uninstall Updates carries that statement, as Microsoft documents.
- The BitLocker note again says to check the key from another device and to keep any copy private and secure.
- Option summaries include **Protects**, **Stored**, and **Useful when** rows where they apply.
- Accessibility: sections under **Back up my files** and **Recover Windows** are now one heading level below those group headings, and the personal-files table has explicit table roles so it stays a table for screen readers in the phone layout.

### Updated

- The clean install now has its own full-width card below the other two installation USB uses.
- The visible version is **v1.6.1**, and the displayed update date is **October 29, 2026**. Generated scripts carry the v1.6.1 label; their behavior is unchanged.
- The standalone `index.html` has been rebuilt with all changes.

The directory still has **157 entries**, and the builder still offers **28 services** in **12 feature groups**. Service entries were not changed.

The corrected backup sections were checked against Microsoft documentation on October 29, 2026. The steps were not tested on a Windows PC.

## v1.6 — October 28, 2026

### Updated

- **How to back up your OS** now covers Windows 11 only and starts with two entry points: **Back up my files** and **Recover Windows**.
- A new table, **Which options keep your personal files?**, shows what each option does to personal files and to apps and settings, and whether Windows must start.
- **Fix problems using Windows Update** and **Reset this PC** have their own sections instead of sitting in a collapsed list. Reset this PC explains both entry paths, Keep my files versus Remove everything, and that Cloud download is not a cloud backup.
- A new **Windows 11 installation USB** section replaces the Recovery Drive as the main external recovery option. It covers making the USB (8 GB or larger, erased, x64 media) and its three uses: Repair my PC, reinstalling from inside Windows with Keep personal files and apps, and a clean install, with the removal warning beside the clean install.
- The Recovery Drive is now a short optional note. The BitLocker recovery key is a short note that also mentions Device Encryption on Windows 11 Home.
- System Restore and Point-in-time restore now include their Windows RE restore steps. System images are shorter, with the Backup and Restore (Windows 7) steps moved into a collapsed legacy section that notes deprecated is not the same as removed.
- The OneDrive warning is more precise and mentions OneDrive's Recycle bin and Version history.
- The visible version is **v1.6**, and the displayed update date is **October 28, 2026**. Generated scripts carry the v1.6 label; their behavior is unchanged.
- The standalone `index.html` has been rebuilt with all changes.

The directory still has **157 entries**, and the builder still offers **28 services** in **12 feature groups**. Service entries were not changed.

The new sections were written from Microsoft's support documentation but were not re-fetched or tested on a Windows PC for this change. Microsoft documents the Windows RE path for Reset this PC (**Troubleshoot → Reset this PC**) on its Recovery options and Reset your PC pages; it has not been tested on a Windows 11 PC.

## v1.5 — October 27, 2026

### Updated

- **How to back up your OS** is now an overview of Windows 11 backup and recovery options. It covers File History, Windows Backup and OneDrive, System Restore, Point-in-time restore, a Recovery Drive with the BitLocker recovery key, and full system images, followed by steps for Windows Recovery Environment.
- Each option shows what it protects, where the copy is stored, what happens to personal files, what it needs, and when it is useful. Warnings sit next to the steps they apply to.
- Point-in-time restore is described as available on supported Windows 11, version 24H2 and later devices, not only 26H2. The 200 GB default-on condition refers to the size of the Windows volume, not its free space.
- The page no longer compares the Winwise JSON backup with a restore point, and it no longer uses script-specific wording. The script builder still explains its own backup and undo features.
- The Volume Shadow Copy (`VSS`) entry explains that VSS coordinates the snapshots used by System Restore and Point-in-time restore, and that not every file backup or cloud sync depends on it. The recommendation to keep it available is unchanged. A new Microsoft source covers both features' use of VSS.
- The visible version is **v1.5**, and the displayed update date is **October 27, 2026**. Generated scripts carry the v1.5 label; their behavior is unchanged.
- The standalone `index.html` has been rebuilt with all changes.

The directory still has **157 entries**, and the builder still offers **28 services** in **12 feature groups**. Apart from `VSS`, service entries were not re-reviewed for this release.

The backup guide was checked against Microsoft documentation on October 27, 2026. Microsoft's sources currently differ on the Point-in-time restore default for organization-managed 26H2 devices, so the guide makes no claim about it. The recovery steps were not tested on a Windows PC.

## v1.4 — October 10, 2026

### Added

- Eleven directory entries, bringing the total to **157**: System Monitor (`Sysmon`), Windows MIDI Service (`MidiSrv`), App Readiness, Application Identity, Background Tasks Infrastructure Service, CoreMessaging, System Events Broker, Time Broker, CNG Key Isolation, Network Connection Broker, and Windows Event Collector.
- Guidance for built-in Sysmon and Windows MIDI Services, including their availability and the consequences of interrupting their work. These features arrived through 2026 updates and are not exclusive to 26H2.
- A documented connection between `CDPUserSvc` and Network Connection Broker (`NcbService`).
- Regression checks for service data, script selections, and dependency handling. GitHub Actions runs the dependency checks with mock services under PowerShell 7 and Windows PowerShell 5.1.

### Fixed

- The `-WhatIf` preview now propagates blocked dependencies through the selected service chain. Selecting a dependent no longer makes its parent appear eligible when another service blocks that dependent. The actual apply pass continues to inspect live service state.
- The run instructions now use a full folder path copied from File Explorer. They no longer assume that an elevated PowerShell window's `$env:USERPROFILE` points to the user's Downloads folder, which can be incorrect with Administrator protection.

### Updated

- Windows Search guidance now includes reviewing automatic indexing of frequently used folders, where that control is available.
- The visible version is **v1.4**, and the displayed update date is **October 10, 2026**.
- The standalone `index.html` has been rebuilt with all changes.

The builder still offers **28 services** in **12 feature groups**. The new directory entries are excluded from generated scripts. Windows Search still includes Work Folders, and the three-service conservative preset is unchanged.

Validation covers the data, generated scripts, dependency logic with mocked services, and the browser interface. This release does not claim a complete Windows 11 26H2 service inventory or execution testing against live Windows services.
