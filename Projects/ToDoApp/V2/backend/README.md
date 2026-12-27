# Todo API

Use Node.js 20.19 or later and a running MongoDB server. From the project root, run

```sh
cd backend
npm install
npm start
```

The API listens on `http://localhost:3333` and uses `mongodb://127.0.0.1:27017/todo_app` by default. Run `npm run dev` to restart automatically after edits.

To change the defaults, copy `.env.example` to `.env`. Set `SESSION_SECRET` to a long, random value to keep sessions valid across restarts. Development uses a new random secret at each startup if you leave it blank. Production requires a secret and HTTPS for the session cookie.

## Try it with curl

Sign up once, then log in. Save the cookie from the login response and send it with each todo request.

```sh
base=http://localhost:3333
cookies=$(mktemp)
credentials='{"username":"sam","password":"example-password"}'

curl --json "$credentials" "$base/signup"
curl -c "$cookies" --json "$credentials" "$base/login"
curl -b "$cookies" -G "$base/add-todo" \
  --data-urlencode "name=Buy groceries" \
  --data-urlencode "description=Milk and bread" \
  --data-urlencode "status=pending" \
  --data-urlencode "priority=1"
curl -b "$cookies" "$base/todos"
```

Copy the todo's `_id` from the response to update it, then sign out.

```sh
id=PASTE_TODO_ID_HERE
curl -b "$cookies" -d "_id=$id" -d "status=done" "$base/update-todo"
curl -b "$cookies" -X POST "$base/logout"
```

## Endpoints

GET requests use query parameters. POST requests accept JSON or URL-encoded forms. The server derives `user_id` from the login session.

| Method | Path | Input or result |
| --- | --- | --- |
| POST | `/signup` | Create an account with `username` and `password`. |
| POST | `/login` | Send `username` and `password` to start a session. |
| GET | `/todos` | Get your todos in priority order. |
| GET | `/add-todo` | Supply `name`. Optional fields are `description`, `status` (default `pending`) and `priority`. |
| POST | `/update-todo` | Supply `_id` and at least one field to change. |
| GET | `/delete-todo` | Delete by `_id` and reduce each later priority number by one. |
| GET | `/increase-priority` | Move `_id` up one place. |
| GET | `/decrease-priority` | Move `_id` down one place. |
| POST | `/logout` | End the session. |

Priority is a positive integer. Smaller numbers come first. Omitting priority appends a todo. Adding at an occupied number shifts that todo and all later ones down. Updating to an occupied number swaps the two todos. Moving above the first or below the last returns HTTP 409 and leaves the order unchanged.

The requested GET routes change data, so avoid using them as links or putting private information in their URLs. The server orders requests per user within one Node.js process. Multiple server instances would need shared coordination for priority changes.

## Tests

Run `npm test` from `backend/`. The tests use a uniquely named database on local MongoDB and drop it afterward. Set `TEST_MONGODB_URI` in the shell to use a different test server.
