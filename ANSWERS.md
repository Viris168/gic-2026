# Week 06 Questions and Answers

### 1. `DELETE /events/2` returns 204 and the second call returns 404. Is DELETE still idempotent? Explain with what idempotent means.

Yes. Idempotent means that sending the same request once or many times leaves the server in the same state; it says nothing about the response being identical. After the first `DELETE /events/2` the event is gone, and after the second call it is still gone, so the state of the server did not change again. The 404 only tells the client that there was nothing left to delete.

### 2. The Vue app on port 5173 calls the API on port 3000. Which program blocks the response when CORS is not configured, and why can curl read it anyway?

The browser blocks it. The API still receives the request and sends a response, but because `localhost:5173` and `localhost:3000` are different origins, the browser hides the response from the page's JavaScript unless it carries an `Access-Control-Allow-Origin` header that allows that origin. CORS is a rule the browser enforces to protect its users, not a server-side lock, so curl, which is not a browser and runs no page scripts, simply prints whatever the server returns. That is why `app.enableCors({ origin: 'http://localhost:5173' })` in `setup.ts` is needed for the Vue app but not for curl.

### 3. `EventsController` never writes `new EventsService()`. Who creates the service, when, and how many are created?

Nest's dependency injection container creates it. When the application starts (`NestFactory.create`), Nest reads `providers: [EventsService]` in `EventsModule`, sees that the `EventsController` constructor asks for an `EventsService`, creates the service and passes it in. Providers are singletons by default, so only one instance exists for the whole app: `BookingsService` receives the same instance through `exports`/`imports`, which is why a booking changes the `booked` count that `GET /events` returns.

### 4. A client sends `{ "title": "Pitch Night", ..., "booked": 50 }`. Which line of code refuses it, and what would happen to `booked` without it?

`forbidNonWhitelisted: true` in the `ValidationPipe` options in `src/setup.ts` refuses it: `booked` has no decorator in `CreateEventDto`, so the request gets 400 with "property booked should not exist". Without that option, `whitelist: true` would still strip `booked` silently and the event would be created with 201 and `booked: 0`, so the client would not learn that its field was ignored. Without `whitelist` as well, `booked: 50` could reach the service, and a client could set a value that only the server should decide.

### 5. Why is the "not enough seats" rule in `BookingsService` and not in `BookingsController` or only in the Vue form?

The Vue form is only one client: anyone can send `POST /events/2/bookings` with curl or another app and skip the form, so the server must check the rule itself. Inside the server, the controller only maps HTTP to service calls; the service owns the data and the rules, so the check sits next to the code that changes `event.booked`, and every caller of `create()` gets it, including the unit tests. Because the check and the update happen in one request on the server, two users cannot both book the last seats, and the data cannot be left half updated as in week 5.
