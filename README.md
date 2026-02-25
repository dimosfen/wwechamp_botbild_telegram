# WWEChamp Bot — Telegram build helper

Репозиторий содержит рабочий scaffold Telegram-бота на Node.js с MongoDB, примером мини‑приложения (Web App) и базовой интеграцией с внешним Vision API (OpenAI Vision).

В репозитории находятся ключевые модули для бота; `index.html` и `text.txt` — mockups/документы и в удалённый репозиторий не включаются по просьбе.

---

## Содержание

- `bot/` — запуск бота, обработчики (`handlers/`), утилиты (`utils/`).
- `core/` — логика распознавания и сборки билдов.
- `database/` — Mongoose-модели и простые запросы.
- `config/` — загрузка переменных окружения.
- `bootstrap.js` — скрипт для быстрого создания `.env` и запуска `npm install`.
- `Dockerfile`, `docker-compose.yml` — для контейнеризации и локального Mongo.

---

## Перед началом — что получить

1. Telegram Bot Token
	- Откройте Telegram, найдите `@BotFather`.
	- Отправьте `/newbot` и следуйте инструкциям: название → username → получите токен.
	- Поместите токен в `.env` → `BOT_TOKEN=`.

2. OpenAI Vision API Key (или другой провайдер для распознавания)
	- Зарегистрируйтесь на https://platform.openai.com/ и создайте API Key.
	- Проверьте документацию Vision API и установите `OPENAI_VISION_URL` в `.env` (пример: `https://api.openai.com/v1/vision` — уточните у провайдера).
	- Поместите ключ в `.env` → `OPENAI_API_KEY=`.

3. MongoDB
	- Вариант A: MongoDB Atlas (recommended) — создайте Free Tier кластер, добавьте DB user и IP-allowlist, получите connection string.
	- Вариант B: локальный Mongo / Docker (`docker-compose.yml` уже включает сервис `mongo`).
	- Поместите URI в `.env` → `MONGO_URI=` (например `mongodb+srv://user:pass@cluster0.mongodb.net/wwe_bot`).

4. (Опционально) VPS и домен для production
	- DigitalOcean, Hetzner, AWS, Vultr и т.д.
	- SSH-ключи, домен для HTTPS/webhook.

---

## Локальная подготовка и запуск

1. Склонируйте репозиторий и перейдите в директорию:

```bash
git clone <repo-url> wwechamp_botbild_telegram
cd wwechamp_botbild_telegram
```

2. Создайте `.env` по шаблону и заполните ключи (можно использовать `bootstrap.js`):

```bash
node bootstrap.js
# затем отредактируйте .env
```

3. Установите зависимости и запустите бота (polling):

```bash
npm install
npm start
```

4. Тестирование в Telegram:
	- Отправьте `/start` боту.
	- Отправьте текст или фото, проверьте ответы.

5. Быстрая разработка (hot reload):

```bash
npm run dev
```

---

## Web App (miniapp) и взаимодействие с ботом

- Miniapp (Web App) загружается из интерфейса Telegram. В примере `index.html` показана логика: загрузка изображения → POST `/api/recognize` → результат → `Telegram.WebApp.sendData(JSON)`.
- Бот получает данные через `message.web_app_data` и обрабатывает их (см. `bot/bot.js` и пример в `index.html`).

---

## Пример серверного endpoint для распознавания

В репозитории пока есть заглушка `core/recognition.js` — чтобы сделать реальную интеграцию, добавьте Express endpoint `/api/recognize`, который принимает `multipart/form-data` (image), загружает изображение (или пересылает URL) и вызывает OpenAI Vision.

Короткий псевдо‑пример (см. `index.html`):

```js
// POST /api/recognize
// req.file -> отправить в OpenAI Vision (замените URL/формат на актуальный от OpenAI)
const res = await axios.post(process.env.OPENAI_VISION_URL, { image: uploadedUrl }, { headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` } });
```

---

## Деплой на VPS (polling — проще) — шаги

1. Создать сервер (Ubuntu 22.04) у провайдера и добавить SSH-ключ.
2. Подключиться и установить Node/Docker/nginx:

```bash
ssh root@your_vps_ip
apt update && apt upgrade -y
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs git nginx certbot docker.io docker-compose
```

3. Клонировать проект и настроить `.env`:

```bash
git clone <repo-url> /opt/wwe_bot
cd /opt/wwe_bot
cp .env.example .env
# отредактируйте .env
npm install --production
```

4. Менеджер процессов (pm2):

```bash
npm install -g pm2
pm2 start npm --name wwe_bot -- start
pm2 save
pm2 startup
```

5. (Опционально) Настройка nginx + SSL + webhook
	- Создайте nginx конфиг, проксирующий HTTPS на локальный порт приложения.
	- Получите сертификат через certbot.
	- Установите webhook у Telegram (если используете webhook):

```bash
curl -F "url=https://yourdomain.com/telegram-webhook" "https://api.telegram.org/bot$BOT_TOKEN/setWebhook"
```

6. Docker вариант: используйте `docker-compose.yml` для локальной Mongo и приложения; дополните сервис для приложения в `docker-compose` для продакшн.

---

## Рекомендации по безопасности и эксплуатации

- Не храните ключи в публичных репозиториях. Используйте secrets/CI/CD environment or Docker secrets.
- Закройте ненужные порты и включите `ufw`.
- Регулярно делайте бэкапы Mongo (`mongodump` / Atlas backup).
- Мониторинг: `pm2 monit`, логирование (winston), внешние алерты.

---

## Что включено/исключено в удалённый репозиторий

- В удалённый репозиторий будут загружены все файлы проекта, кроме `index.html` и `text.txt` (по вашей просьбе). `.gitignore` уже настроен на исключение `node_modules` и `.env`.

---

Если нужно — я могу:
- Автоматически инициализировать git-репозиторий и попробовать создать репозиторий на GitHub через `gh` CLI (если у вас настроен `gh`).
- Добавить готовый `nginx` конфиг и `systemd` unit / `pm2` инструкции для вашего сервера.
- Реализовать рабочий `/api/recognize` с примером вызова OpenAI Vision (нужен `OPENAI_API_KEY` и точный endpoint).

Напишите, хотите ли, чтобы я попытался создать GitHub-репозиторий и запушил проект сейчас.
