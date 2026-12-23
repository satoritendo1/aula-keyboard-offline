# AULA Keyboard Offline

**Windows x64 · English / Русский · USB · v1.0.0**

Configure an AULA HERO or WIN HE keyboard in a desktop window. Download the matching AULA web interface once, then open your profiles, key assignments, lighting and trigger settings offline. This is an independent community project.

**[Download English ZIP](https://github.com/satoritendo1/aula-keyboard-offline/releases/download/v1.0.0/AulaKeyboardOffline-1.0.0-win-x64-EN.zip)** · **[Скачать русскую версию](https://github.com/satoritendo1/aula-keyboard-offline/releases/download/v1.0.0/AulaKeyboardOffline-1.0.0-win-x64-RU.zip)** · [SHA-256](https://github.com/satoritendo1/aula-keyboard-offline/releases/download/v1.0.0/SHA256SUMS.txt) · [Инструкция на русском](README.ru.md)

![AULA Keyboard Offline driver selection screen](launcher-en.png)

## Start here

1. Extract the entire ZIP to a folder you can write to. Open **AulaKeyboardOffline.exe**. No administrator access, installer, Node.js or browser extension is required.
2. Close any other configurator. Connect **one** keyboard by USB. Choose the driver for your exact edition below. On first use, **Download & open** contacts the corresponding AULA site. Keep the app open until setup finishes.
3. Next time choose **Open offline**. The HERO module looks for the keyboard automatically. In the Pro / Max module, press **Connect keyboard**. Use **F2** for the family selector, **F5** to reload and **F11** for full screen.
4. Export your current profile if available before editing. The firmware may save changes immediately. If the model or layout looks wrong, stop without applying changes.

## Compatibility

| Driver | Models | Evidence |
| --- | --- | --- |
| [HERO](https://hero.aulastar.com/) | **HERO 68 HE** | Tested on USB hardware with firmware 0320. Connection, profile reads, A/D SOCD display and profile export checked. |
| HERO | HERO 68 Air, Mini, HE NEO, HE JIS, HE Wireless in USB mode | Listed by the pinned driver. Hardware untested. |
| HERO | HERO 84 HE, 84 HE JIS, 87 HE, 99, 99 HE, 100, WIN68HE Ultra | Listed by the pinned driver. Hardware untested. |
| [Pro / Max / Ultra](https://hea.aulacn.com/) | WIN 60 HE Pro / Max, WIN 68 HE Pro / Max / Ultra, HERO 68 HE Pro / Ultra | Experimental. Driver starts offline. Model references and USB filters checked in code only. |

Use the driver family for your revision. **WIN 68 HE Ultra appears in both**. The app checks the USB name and vendor/product IDs for the selected family. Unrecognized names, Bluetooth, wireless dongles, bootloaders, other keyboard families and mice are outside this release. See [AULA's model directory](https://www.aulastar.com/aula-hub) for other devices. We cannot verify which models have an official desktop app in every region.

Profiles, lighting, key remapping, Rapid Trigger, calibration, macros and advanced keys depend on the original driver and firmware. We have not tested every write operation. Use the official tools for firmware, recovery and music software. The shell includes no firmware files or music service.

## What runs on your PC

- The ZIP contains the [Electron runtime](https://github.com/electron/electron/releases/tag/v45.8.2) and plain source under `resources/app`. Compare it with [the v1.0.0 source](https://github.com/satoritendo1/aula-keyboard-offline/tree/v1.0.0). The Windows build is unsigned.
- The desktop shell uses WebHID. It has no game-process integration, memory reader, system keyboard hook, background Snap Tap switcher or anti-cheat bypass. It does not install a Windows service. Macro recording and key tests inside the driver can receive key events.
- Setup downloads only [listed files](files.json) and verifies their SHA-256 hashes. The vendor interface runs in a sandboxed renderer. The shell blocks external web requests from that renderer. The HERO music page can talk to an optional local service on port 5170. [Technical details and build instructions](BUILD.md)
- **Game rules still apply.** Hardware macros or SOCD / Snap Tap may be restricted even with the app closed. [Valve advises turning Snap Tap off before playing CS2](https://store.steampowered.com/news/posts/?appids=730&enddate=1724364740&feed=steam_community_announcements). There is no anti-cheat certification or guarantee.

## Troubleshooting

If setup reports a changed or missing file, check your connection and [newer releases](https://github.com/satoritendo1/aula-keyboard-offline/releases). AULA can replace files upstream. The app fails closed on a checksum mismatch. Keep an existing working cache. If a keyboard is missing, check wired mode and disconnect other keyboards before retrying.

[Report compatibility](https://github.com/satoritendo1/aula-keyboard-offline/issues/new) with model, edition, firmware, selected driver, Windows version and what worked. Remove serial numbers, profile data and personal details. **Never attach macros, private settings or tokens.**

AULA and its driver interfaces belong to their respective owners. This project has no affiliation with AULA. Vendor scripts, artwork, user profiles and third-party music executables are excluded from the repository and release ZIPs.
