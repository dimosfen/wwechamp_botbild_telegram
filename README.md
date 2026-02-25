# WWEChamp Bot — Telegram build helper

Репозиторий содержит рабочий scaffold Telegram-бота на Node.js с MongoDB и вспомогательными инструментами для локальной разработки и деплоя.

Текущая минимальная функциональность в репозитории:
- Бот (polling) с обработкой текстов и фото: `bot/bot.js` (экспорт `startBot()`).
- Локальный runner: `app.js` — запускает Express API (`/api/recognize`) и стартует бота в polling (`npm run local`).
- Заглушка распознавания в `core/recognition.js` (можно заменить реальным OpenAI Vision вызовом).
- Модель/сохранение: `database/models.js`, `database/queries.js`.
- Утилиты: `bootstrap.js`, `deploy.sh` (для автоматического развёртывания на Ubuntu), `tools/auto_push.js` (watcher для авто‑push).

---

## Быстрый старт (локально, для разработки)

1. Клонируйте репозиторий и установите зависимости:

```powershell
git clone <repo-url>
cd wwe_bot
npm install
```

2. Создайте `.env` из шаблона и заполните минимум:

```powershell
copy .env.example .env   # windows
notepad .env             # или другой редактор
# ОБЯЗАТЕЛЬНО заполните BOT_TOKEN и MONGO_URI
```

3. Запустите локально (Express + bot polling):

```powershell
npm run local
```

4. Проверки:
- http://localhost:3000 → привет от локального API
- В Telegram отправьте `/start` боту и фото — бот в polling должен ответить
- Вызов API распознавания (пример):

```powershell
curl -X POST http://localhost:3000/api/recognize -H "Content-Type: application/json" -d '{"imageUrl":"https://example.com/image.jpg"}'
```

---

## /api/recognize

- Принимает JSON `{ imageUrl: '...' }` или multipart form `image`.
- Вызывает `core/recognition.recognize()` и возвращает результат.
- По умолчанию `core/recognition` возвращает заглушку, если `OPENAI_API_KEY`/`OPENAI_VISION_URL` не заданы.

---

## Workflow без miniapp

- Пользователь отправляет фото боту. Бот получает `message.photo` и вызывает распознавание (`core/recognition`).
- Бот собирает/отправляет пользователю предложенный билд и может сохранить его в Mongo через `database/queries.saveBuild()`.

---

## Деплой на VPS (коротко)

В проекте есть `deploy.sh` — скрипт для автоматизации развёртывания на Ubuntu:
- устанавливает Node.js, nginx, certbot
- клонирует репозиторий (если передали `--repo`), создаёт/проверяет `.env`
- устанавливает зависимости и запускает `pm2` процесс
- опционально создаёт nginx proxy и запрашивает SSL для указанного домена

Пример запуска на VPS (от root):

```bash
sudo ./deploy.sh --repo https://github.com/<your-username>/wwechamp_botbild_telegram.git --dir /opt/wwe_bot --domain wwechampguid.lastnotice.ru
```

---

## Polling vs Webhook

- Для быстрого старта используйте polling (в `npm run local` и на VPS через pm2). Polling не требует публичного webhook URL.
- Для production с вашим доменом лучше настроить webhook (nginx + certbot) и проксировать `POST /telegram-webhook` на Node. Я могу добавить webhook-режим в `bot/bot.js` по запросу.

---

## Changelog (recent changes)

Короткое описание последних изменений, полезное для git-коммит сообщений:

- `bot/bot.js` — refactor: экспорт `startBot()`; support for polling + optional webhook mode.
- `app.js` — local runner (Express) + bot start (polling); exposes `POST /api/recognize`.
- `core/recognition.js` — recognition stub (calls external Vision API when configured).
- `database/models.js`, `database/queries.js` — Mongoose schemas and helpers.
- `package.json` — updated scripts (`local`, `autopush`), added deps (`chokidar`, `nodemon`).
- `tools/auto_push.js` — optional auto-commit/push watcher.
- `deploy.sh` — VPS deploy helper (Ubuntu, nginx, certbot, pm2).

Suggested single commit message for these changes:

```
feat: add local runner (app.js), refactor bot start, add deploy script and auto-push tool; update docs
```

---

## Git: how to add/commit/push all changes (PowerShell)

1) Проверить статус репозитория:

```powershell
cd D:\projects\wwe_bot
git status --porcelain
```

2) Убедиться, что `index.html` и `text.txt` не отслеживаются (они в `.gitignore`). Если они уже в индексе — удалить их из индекса, но оставить файлы локально:

```powershell
git rm --cached index.html text.txt || echo "not tracked"
```

3) Добавить все изменения и создать коммит (подправьте сообщение при желании):

```powershell
git add .
git commit -m "feat: local runner (app.js), bot refactor, deploy.sh, auto_push and docs"
```

4) Проверить remote и запушить на `origin` (если `origin` не настроен — добавьте его):

```powershell
git remote -v
# если origin не задан:
git remote add origin https://github.com/<your-username>/wwechamp_botbild_telegram.git
git branch -M main
git push -u origin main
```

Примечания:
- При использовании HTTPS GitHub запросит логин/пароль — используйте Personal Access Token (PAT) вместо пароля, или настройте SSH ключи.
- Для создания репозитория и пуша через CLI можно использовать GitHub CLI:

```powershell
gh auth login
gh repo create wwechamp_botbild_telegram --public --source=. --remote=origin --push
```

---

Если хотите, могу выполнить `git add/commit/push` из этого окружения прямо сейчас (но лучше, чтобы вы ввели свои GitHub учётные данные в вашем терминале). Хотите, чтобы я выполнил команды здесь, или вы предпочитаете запустить их в своём VS Code? 

