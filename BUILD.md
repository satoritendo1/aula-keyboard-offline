# Build and verify · Сборка и проверка

## Rebuild on Windows x64

Use Windows 10/11 x64 with Node.js 22 or newer, Windows tar.exe and curl.exe. Download the source for **v1.0.0**, extract it and run these commands in its root folder. No npm package installation is needed.

```powershell
node --test tests.cjs
node build.cjs
```

The build downloads [Electron 45.8.2 for Windows x64](https://github.com/electron/electron/releases/tag/v45.8.2) from the Electron project and checks its SHA-256. To use a previously downloaded runtime, set `$env:ELECTRON_ZIP` to its absolute ZIP path before running the build. The script produces two ZIPs and `SHA256SUMS.txt` in `dist`. Each run creates new staging directories. ZIP timestamps can change between builds.

For the optional cached-driver tests, set `$env:DRIVER_TEST_CACHE` to the full path of the populated `drivers-v1` directory. Open both modules once before running the full suite. Tests never write to hardware.

## Verify a release

Compare the result for your ZIP with the matching line in [SHA256SUMS.txt](https://github.com/satoritendo1/aula-keyboard-offline/releases/download/v1.0.0/SHA256SUMS.txt).

```powershell
Get-FileHash -Algorithm SHA256 -Path .\AulaKeyboardOffline-1.0.0-win-x64-*.zip
```

The hashes detect different bytes. They are not a publisher signature. Windows releases are unsigned. For independent inspection, compare `AulaKeyboardOffline.exe` to `electron.exe` in the upstream ZIP and compare `resources/app` to the files listed in [build.cjs](build.cjs). The only generated app file is package.json, with an extra language field. Electron and Chromium notices are inside each distribution.

## What is loaded

| File | Purpose |
| --- | --- |
| [main.cjs](main.cjs) | Window, isolated browser session, request and permission checks, F2 / F5 / F11. |
| [home.cjs](home.cjs) | Local driver picker. |
| [devices.json](devices.json) | HERO device names, VID, PID and model IDs. HEA VID/PID candidates. No personal device serial numbers. |
| [drivers.cjs](drivers.cjs) | USB filters and changes to the pinned interface in memory. Firmware lookups disabled, offline routing and translations. |
| [cache.cjs](cache.cjs) and [files.json](files.json) | Download policy, per-file SHA-256, offline cache and size checks. |

Selecting **Download & open** requests fixed HTTPS paths at [hero.aulastar.com](https://hero.aulastar.com/) or [hea.aulacn.com](https://hea.aulacn.com/). The sites can see ordinary network request metadata. The shell does not upload profiles. Driver files stay in the Electron user data directory under %APPDATA%, in `drivers-v1`. The app verifies raw files before running them and refuses unexpected content. A removed upstream version can break first-time setup. A completed cache remains usable. The UI loads from a custom local protocol, with no HTTP server. Its external network requests are blocked. HERO may contact `ws://localhost:5170/` for optional music software, which is not bundled or started by the app.

The vendor code handles keyboard commands. A hash check does not certify the vendor's code or the firmware. **Use a single compatible keyboard.** Avoid flashing firmware via experimental drivers. The two drivers use different protocols, so a name or device ID seen in the source is not enough to establish full hardware compatibility. Switch illustrations and some localized help in the experimental module are omitted. Online updates are unavailable.

## По-русски

Для сборки нужны Windows x64 и Node.js 22 или новее. В папке исходников выполните две команды из первого блока. Скрипт скачивает официальный архив Electron, проверяет его и создаёт в папке `dist` две версии приложения и файл контрольных сумм. Устанавливать зависимости через npm не нужно.

Для проверки готового архива запустите команду Get-FileHash из второго блока в папке загрузок. Сравните результат со строкой для своего языка в SHA256SUMS.txt. Сумма подтверждает совпадение байтов с релизом, но не удостоверяет личность автора. EXE можно сверить с electron.exe официального архива. Исходники оболочки доступны в `resources/app`. Файл package.json при сборке получает дополнительное поле языка.

При первой загрузке сайт AULA видит обычные сетевые данные запроса. Кэш драйверов хранится в `drivers-v1` внутри папки данных приложения в %APPDATA%. Повторный запуск с полным кэшем работает офлайн. Если файлы на сайте изменились, нужна новая проверенная версия списка. Проверка SHA-256 не гарантирует корректность драйвера или прошивки. Для прошивки используйте официальные инструменты.
