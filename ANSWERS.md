# Week 05 Questions and Answers

### 1. You refresh the browser on `/events/2` and the page loads. Which program answered that request in development, and what must the production server do so it still works after deployment?

In development, Vite's development server handles the request and uses SPA fallback middleware to serve `index.html`. In production, the static web server (such as Nginx, Apache, or a cloud hosting provider) receives the incoming request for `/events/2`. Because `/events/2` does not exist as a physical file on disk, the production server must be configured with a fallback rule that rewrites all client-side routes to `index.html` (HTTP 200) so that Vue Router can initialize and load the page in the browser.

### 2. The guard stops students from opening `/events/new`. Can a student still create an event? How, and what must stop them?

Yes, a student can still create an event by sending an HTTP POST request directly to the API endpoint (such as `/events`) using tools like `curl`, Postman, or the browser DevTools console. Client-side navigation guards only control UI views in the browser and can be completely bypassed by directly contacting the server. To truly stop unauthorized creations, the backend API server itself must validate authentication credentials and enforce role-based access control, rejecting unauthorized requests with a 401 Unauthorized or 403 Forbidden response.

### 3. EventDetailPage loads its event in a watch on the id with immediate: true, not in onMounted. What bug would onMounted alone cause?

Vue Router reuses the same component instance without unmounting and remounting when navigating between routes that use the same component definition (such as navigating from `/events/2` to `/events/3`). If `onMounted` alone were used, it would only run once when the component initially mounts, failing to reload or display the new event when the ID parameter changes. Watching `eventId` with `immediate: true` ensures the data-fetching function executes both upon initial mount and whenever navigating to a different event ID.

### 4. Why does EventsPage use storeToRefs(store) instead of const { events } = store?

In Pinia, store state is wrapped in Vue's `reactive()` object, which loses its reactivity if destructured using standard JavaScript destructuring syntax (`const { events } = store`). Destructuring directly turns properties into plain variables that do not track subsequent changes in the store. Using `storeToRefs(store)` wraps each state property and getter into a `Ref`, preserving reactive tracking so the template and computed properties automatically re-render when the store updates.

### 5. Booking makes two requests: POST the booking, then PATCH the seat count. What happens to the data if the second one fails? How could the server avoid this?

If the second request fails after the first succeeds, the data is left in an inconsistent state where a booking record has been created, but the event's booked seat count was never incremented. This discrepancy results in phantom bookings and can cause the event to be overbooked. The server could avoid this by providing a single transactional booking endpoint (for example, `POST /events/:id/bookings`) that creates the booking record and updates the seat count atomically within a single database transaction, rolling back all changes if any part fails.
