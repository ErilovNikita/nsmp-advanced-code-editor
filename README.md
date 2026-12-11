# Advanced Code Editor

[![Vite](https://img.shields.io/badge/Vite-8.x-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Userscript](https://img.shields.io/badge/userscript-Tampermonkey-2C7A3F?logo=tampermonkey&logoColor=white)](https://tampermonkey.net/)
[![Userscript](https://img.shields.io/badge/userscript-Violentmonkey-5A4FCF?logo=tampermonkey&logoColor=white)](https://violentmonkey.github.io)
[![Userscript](https://img.shields.io/badge/userscript-Naumen-ff6720?logo=tampermonkey&logoColor=white)](https://naumen.ru/)

> Редактор кода с подсветкой Java/Groovy и XML, поддержкой блоков Groovy внутри XML, поиском, миникартой, сворачиванием блоков и статус-баром — для администратора NSMP.

<p align="center">
  <img src="docs/logo.svg" alt="Script Editor" width="512" height="512">
</p>

<p align="center">
  <a href="https://github.com/ErilovNikita/nsmp-advanced-code-editor/raw/main/install.user.js">
    <img src="https://img.shields.io/badge/Tampermonkey-Установить-blue?style=for-the-badge&logo=tampermonkey" alt="Установить в Tampermonkey">
  </a>
</p>

## 📋 Что это

**Advanced Code Editor** — userscript-кастомизация, которая превращает стандартный блок `CodeMirror` на страницах `*/sd/admin*` в удобный редактор:
- 🎨 **Подсветка Java/Groovy** — резервный режим Java с поддержкой Javadoc.
- 🔍 **Поиск по коду** — `Ctrl+F` / `Cmd+F`, навигация `Enter` / `Shift+Enter`, подсветка всех совпадений.
- 🗺 **Миникарта** — справа от редактора, клик и клавиши (`↑ ↓ PageUp PageDown Home End`).
- 📂 **Сворачивание блоков** — собственный gutter, не требует аддонов CodeMirror.
- 🧩 **Подсветка XML и блоков Groovy внутри XML** — подсветка тегов и атрибутов, сворачивание вложенных тегов, CDATA и многострочных комментариев стрелками рядом с номерами строк. Внутри секций `<![CDATA[ … ]]>` по умолчанию используется подсветка Groovy: строки, интерполяция `${…}`, регулярные выражения и комментарии. Блоки Groovy `{…}` также можно сворачивать; развернуть блок можно стрелкой или нажатием на `…`.
- 💬 **Комментарии** — `Ctrl+/` / `Cmd+/` с поддержкой мультивыделения (в т.ч. на нелатинской раскладке).
- 📊 **Статус-бар** — позиция курсора, количество строк, режим «только чтение».
- 🧹 **Отключение редактора** — `window.AdvancedCodeEditor.destroy()` в консоли снимает кастомизацию.

Скрипт не трогает обработчики сохранения, не заменяет документ, не грузит ничего с CDN. Устанавливается как отдельная кастомизация и безопасно переустанавливается.

## 🔥 Скриншоты
<p align="center">
    <img src="docs/console.png" alt="Admin Console" width="80%">
</p>

<p align="center">Консоль администратора</p>

<p align="center">
    <img src="docs/modal.png" alt="Admin Script Event Action" width="80%">
</p>

<p align="center">Модальное окно редактирования ДПС</p>

<p align="center">
    <img src="docs/import.png" alt="Admin XML Configuration Import" width="80%">
</p>

<p align="center">Модальное окно редактирования конфигурации импорта</p>

## 🚀 Установка

Есть **два способа** — выбирайте по ситуации.

### Вариант 1: Tampermonkey / Violentmonkey (для разработки и локального тестирования)

Подходит, если вы работаете со скриптом на своей машине и вам не нужно «проводить» его через инсталляцию.

1. Установите [Tampermonkey](https://www.tampermonkey.net/) или [Violentmonkey](https://violentmonkey.github.io/).
2. Соберите бандл **без подписи**:
   ```bash
   npm install
   npm run preview
   ```

На выходе: `dist/AdvancedCodeEditor.build.v<version>.user.js` — это валидный userscript.

Откройте менеджер userscript'ов → Create new script → вставьте содержимое файла → сохраните.<br>
Либо перетащите .js-файл в окно Tampermonkey — он предложит установку.<br>
Откройте страницу `*/sd/admin*` — редактор должен «похорошеть».

### Вариант 2: установка в инсталляцию Naumen (продакшн)
Подходит, если скрипт должен работать в целевом окружении, где инсталляция проверяет подпись каждого загружаемого скрипта.

1. Соберите и подпишите бандл:
    ```bash
    npm install
    npm run build   # = preview + sign
    ```

    На выходе:<br>
    `dist/AdvancedCodeEditor.build.v<version>.user.js` — без подписи (не трогается);<br>
    `dist/AdvancedCodeEditor.build.v<version>.user.signed.user.js` — с подписью, именно этот файл загружается в инсталляцию.<br>
    Установите подписанный файл через интерфейс инсталляции (раздел кастомизаций / загрузки скриптов — зависит от версии Naumen).<br>
    🔑 Для подписи нужны OpenSSL и приватный ключ в `secrets/private.pem`. Для установки в инсталляцию обращайтесь в поддержку Naumen.


## 📄 Лицензия
Код распространяется по [лицензии MIT](LICENSE), «как есть», без гарантий.

Подпись и приватный ключ — внутренние артефакты Naumen, в репозиторий не входят.
