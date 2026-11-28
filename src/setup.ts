import { INestApplication, ValidationPipe } from '@nestjs/common';

// Shared by main.ts and the e2e tests, so tests run the app exactly as it runs for real
export function configureApp(app: INestApplication) {
  // Validate every request body and query against its DTO class
  app.useGlobalPipes(
    new ValidationPipe({
      // whitelist: strip properties that are not in the DTO...
      //   Without it: extra fields such as `booked` or `id` reach the controller and
      //   service, so a client could set values that only the server should decide.
      whitelist: true,

      // forbidNonWhitelisted: ...or rather, refuse the request with 400
      //   Without it: unknown properties are removed silently and the client gets no
      //   error (a typo like "capasity" just disappears). The contract says POST /events
      //   must return "400 invalid or unknown field", so this option is required.
      //   Only works together with whitelist.
      forbidNonWhitelisted: true,

      // transform: turn the plain JSON into an instance of the DTO
      //   Without it: validation still runs, but the handler receives a plain object,
      //   not a CreateEventDto instance, so class-based conversions and defaults are lost.
      transform: true,
    }),
  );
  // Experiment: Invalid request { "title": "Hi", "capacity": 0, "booked": 99 }
  //   With forbidNonWhitelisted:    400, one message per problem, including
  //                                 "property booked should not exist".
  //   Without forbidNonWhitelisted: still 400 (the other fields are invalid), but the
  //                                 "booked" message is gone: "booked": 99 was silently
  //                                 stripped by whitelist. With an otherwise valid body
  //                                 the request succeeds (201) and booked is ignored.
  //   Option put back afterwards.

  // Allow the Vue dev server to call this API from the browser (lecture: CORS)
  app.enableCors({ origin: process.env.WEB_ORIGIN ?? 'http://localhost:5173' });
}
