# TimeNest

Preserve Today's Memories, Deliver Them in the Future.

Laravel 11 API (Sanctum, MySQL) + React/Vite frontend (Redux Toolkit, React Router, Axios, Bootstrap 5).

## 1. Required software
PHP 8.2 or newer (XAMPP 8.2+), Composer, Node.js 18+ and npm, VS Code, XAMPP (Apache and MySQL).
PHP extensions needed: `fileinfo`, `mbstring`, `openssl`, `pdo_mysql`, `curl`, `zip` (all are on by default in XAMPP).
If `php` is not recognised in PowerShell, add `C:\xampp\php` to your Windows PATH.

## 2. Extract and open
Extract `TimeNest.zip` (for example to `C:\Projects\TimeNest`), then:
```powershell
cd C:\Projects\TimeNest
code .
```
In VS Code open two terminals (Terminal > New Terminal): one for the backend, one for the frontend.

## 3. Create the database
1. Open the XAMPP Control Panel and **Start MySQL**.
2. Open http://localhost/phpmyadmin, click **New**, name it `timenest`, collation `utf8mb4_unicode_ci`, click **Create**.

## 4. Backend setup (first terminal)
```powershell
cd backend
composer install
copy .env.example .env
php artisan key:generate
```
Open `backend\.env`. The defaults match a normal XAMPP MySQL (`root`, empty password, database `timenest`). Change them only if yours differ.
```powershell
php artisan migrate --seed
php artisan serve
```
The API now runs at http://127.0.0.1:8000 (leave this terminal open).

## 5. Run the Laravel Scheduler (automatic unlocking)
Open a third terminal:
```powershell
cd backend
php artisan schedule:work
```
It checks every minute and unlocks due capsules, records the unlock time and sends the email once.
To run the check by hand: `php artisan timenest:unlock`.
(Even without the scheduler, a capsule is unlocked and emailed the first time its owner opens it after the due time.)

## 6. Frontend setup (second terminal)
```powershell
cd frontend
npm install
npm run dev
```
Open **http://localhost:5173**. Vite forwards `/api` requests to Laravel, so no CORS setup is needed.
You only run `npm install` and `composer install` once. Later, just start `php artisan serve` and `npm run dev`.

## 7. Demo logins
| Role  | Email                | Password     |
|-------|----------------------|--------------|
| Admin | admin@timenest.test  | Admin@12345  |
| User  | demo@timenest.test   | Demo@12345   |
| User  | friend@timenest.test | Friend@12345 |

The demo user has a capsule that unlocks about 2 minutes after seeding: keep `schedule:work` running and watch it open.
Re-seed from scratch: `php artisan migrate:fresh --seed`.

## 8. Email
By default `MAIL_MAILER=log`: emails are written to `backend\storage\logs\laravel.log`.
For real email, set the `MAIL_*` SMTP values in `backend\.env` (an example is in `.env.example`) and set `MAIL_MAILER=smtp`.

## Notes
- Uploads are stored on the private disk (`backend/storage/app/private`) and are only served through an authenticated, time-checked API route.
- Limits: 5 files per capsule, 15 MB each. If uploads fail, raise `upload_max_filesize` and `post_max_size` in `C:\xampp\php\php.ini` (e.g. 80M) and restart Apache.
- Production build of the frontend: `npm run build` (output in `frontend/dist`). Set `VITE_API_URL` if the API is on another address.
- Admins can manage accounts, appeals and statistics but cannot read capsule content or download attachments.

## Email delivery for shared capsules

When creating a capsule, enter the recipient's name and email. TimeNest sends the recipient an email **only when the capsule reaches its unlock time**. The email contains a private link to the capsule; its content and attachments remain unavailable through that link until the capsule is unlocked.

### Configure real email delivery

The default `MAIL_MAILER=log` setting is for local testing only; it writes email messages to `backend/storage/logs/laravel.log` instead of sending them. To send real email, configure `backend/.env` with a working SMTP account. For Gmail, use a Google App Password (not your normal Google account password):

```env
APP_URL=http://localhost:8000
FRONTEND_URL=http://localhost:5173
MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your-address@gmail.com
MAIL_PASSWORD=your-16-character-app-password
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS=your-address@gmail.com
MAIL_FROM_NAME="TimeNest"
```

After changing `.env`, run `php artisan config:clear` in `backend/`.

### Apply the database update and run the unlock scheduler

1. In `backend/`, run `php artisan migrate` to add the capsule share-token column.
2. Keep Laravel's scheduler running during local development with `php artisan schedule:work` in a separate terminal. On a production server, configure Laravel's scheduler cron as described in the Laravel deployment documentation.
3. Ensure `FRONTEND_URL` points to the public website address when deployed. `APP_URL` must point to the backend address so shared attachment links work.

The scheduler checks every minute. A capsule's recipient is emailed when its unlock time has arrived. If an email fails, the delivery record is marked failed and can be reviewed in the admin delivery screen.
