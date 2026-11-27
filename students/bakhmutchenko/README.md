# Порада дня (Quote of the Day)

Невеликий веб-застосунок і REST API на **Node.js + Express**, який показує випадкову DevOps-пораду дня та дозволяє додавати власні поради. Проєкт демонструє повний DevOps-ланцюжок: Git → автотести → Docker → Docker Hub → Terraform (AWS EC2) → автоматичний деплой через GitHub Actions.

## Можливості

| Метод | Шлях | Опис |
|---|---|---|
| `GET` | `/` | Веб-сторінка з порадою дня і формою додавання |
| `GET` | `/api/quotes` | Усі поради |
| `GET` | `/api/quotes/random` | Випадкова порада |
| `POST` | `/api/quotes` | Додати пораду: `{"text": "...", "author": "..."}` (`text` обов'язковий, до 280 символів) |
| `GET` | `/health` | Стан сервісу й версія образу |

Поради зберігаються в пам'яті процесу, тому після перезапуску контейнера залишається лише початковий набір.

## Структура

```
students/bakhmutchenko/
├── src/                     # Код застосунку
│   ├── app.js               # Express-застосунок і маршрути API
│   ├── quotes.js            # Сховище порад
│   ├── server.js            # Точка входу (запуск сервера)
│   └── public/index.html    # Веб-сторінка
├── tests/app.test.js        # Автотести (node:test)
├── infra/                   # Terraform: EC2 + Security Group, стан у S3
├── .github/workflows/       # Воркфлови GitHub Actions (deploy, destroy)
├── Dockerfile
├── .dockerignore
├── .gitignore
├── package.json / package-lock.json
└── README.md
```

> GitHub Actions виконує лише воркфлови з кореневої теки `.github/workflows/` репозиторію, тому там лежать ті самі файли `deploy.yml` і `destroy.yml`, що й у `students/bakhmutchenko/.github/workflows/`.

## Локальний запуск

### Без Docker (потрібен Node.js 22+)

```bash
cd students/bakhmutchenko
npm ci
npm test        # автотести
npm start       # http://localhost:3000
```

### У Docker

```bash
cd students/bakhmutchenko
docker build -t quote-of-the-day:local .
docker run -d --name quote-local -p 3000:3000 quote-of-the-day:local

curl http://localhost:3000/health
curl http://localhost:3000/api/quotes/random
# у браузері: http://localhost:3000

docker logs quote-local
docker rm -f quote-local
```

### Dockerfile

- базовий образ `node:22-alpine` (легкий офіційний образ);
- спочатку копіюються лише `package.json` і `package-lock.json` і виконується `npm ci --omit=dev` — шар із залежностями кешується, доки вони не змінюються;
- потім копіюється лише тека `src/` (тести, інфраструктура й документація в образ не потрапляють завдяки `.dockerignore`);
- застосунок працює від непривілейованого користувача `node`;
- `HEALTHCHECK` перевіряє `/health`.

## Змінні середовища

| Змінна | За замовчуванням | Опис |
|---|---|---|
| `PORT` | `3000` | Порт, на якому слухає застосунок у контейнері |
| `APP_VERSION` | `dev` | Версія, яку показує `/health` (у CI — тег образу, тобто хеш коміту) |
| `NODE_ENV` | `production` (в образі) | Режим Node.js |

## Інфраструктура (Terraform, `infra/`)

- `main.tf` — провайдер `aws`, бекенд `s3` (стан у бакеті `devops-final-tfstate-001048139729`, блокування через lock-файл), найсвіжіший AMI Ubuntu 24.04, Security Group (порти 22 і 80) та інстанс EC2; `user_data` встановлює Docker;
- `variables.tf` / `terraform.tfvars` — регіон (`eu-north-1`), назва проєкту, тип інстансу (`t3.micro`), назва SSH-ключа (`devops-key`), HTTP-порт;
- `outputs.tf` — `instance_ip`, `instance_id`, `app_url`.

Регіон `eu-north-1` обрано тому, що безкоштовний план AWS для нових акаунтів доступний лише в одному регіоні.

Ручний запуск (потрібні облікові дані AWS):

```bash
cd students/bakhmutchenko/infra
terraform init
terraform plan
terraform apply
terraform destroy   # після перевірки
```

## CI/CD (GitHub Actions)

### `deploy.yml` — при кожному push у `main` (зміни в `students/bakhmutchenko/**`) або вручну

1. **test** — `npm ci` і `npm test`;
2. **build** — збірка Docker-образу з тегом = перші 7 символів хешу коміту та `latest` (з кешем попереднього образу), smoke-тест контейнера через `/health`, пуш у Docker Hub `<DOCKER_USERNAME>/quote-of-the-day`;
3. **infra** (паралельно з build) — `terraform init`, `fmt -check`, `validate`, `plan`, `apply`; повертає IP сервера з `terraform output`;
4. **deploy** — підключення до EC2 по SSH, очікування готовності Docker, `docker pull` нового образу, заміна контейнера `quote-app` (`-p 80:3000`, `--restart unless-stopped`), перевірка `http://<IP>/health`.

### `destroy.yml` — вручну

Actions → **Destroy infrastructure** → Run workflow → ввести `destroy`. Виконує `terraform destroy` і видаляє EC2 та Security Group, щоб не було зайвих витрат.

## GitHub Secrets

| Секрет | Призначення |
|---|---|
| `DOCKER_USERNAME` | Логін Docker Hub |
| `DOCKER_TOKEN` | Personal Access Token Docker Hub (Read & Write) |
| `AWS_ACCESS_KEY_ID` | Ключ доступу IAM-користувача для Terraform (права: EC2 + бакет стану в S3) |
| `AWS_SECRET_ACCESS_KEY` | Секретний ключ цього IAM-користувача |
| `EC2_SSH_KEY_B64` | Приватний ключ пари `devops-key` у Base64 (`base64 -w 0 devops-key.pem`) |

Секрети не зберігаються в коді: `.gitignore` виключає `.env`, `*.pem`, `.terraform/`, `*.tfstate` та інші службові файли.

## Після перевірки

Запустіть воркфлов **Destroy infrastructure**, щоб видалити сервер і Security Group.
