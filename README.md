# Simple Books API - Playwright API Tests

This project uses Playwright's `APIRequestContext` with TypeScript to test the public
Simple Books API: https://simple-books-api.click

## Covered scenarios

- `GET /status` - API availability
- `GET /books` - list and validate books
- `GET /books?type=fiction&limit=5` - query parameter filtering
- `POST /api-clients/` - register an API client and capture its access token
- `GET /orders` without a token - unauthorized access
- `POST /orders` - create an order with Bearer authentication
- `GET /orders` - verify the order
- `PATCH /orders/{orderId}` - update the customer name
- `DELETE /orders/{orderId}` - delete the order
- `GET /orders/{orderId}` - verify deletion
- `GET /orders/{invalidId}` - not-found handling

## Prerequisites

- Node.js 18 or newer
- npm
- Internet access to reach the public API

## Install

```bash
npm install
npx playwright install
```

## Run tests

```bash
npm test
```

View the HTML report:

```bash
npm run report
```

## Notes

- The suite uses `test.describe.serial()` because the order lifecycle shares an
  access token and a dynamically generated order ID.
- The client email is generated uniquely on each run.
- Tests make real requests to the public API, so availability and API behavior
  are controlled by the external service.
- This is a Playwright/TypeScript project, not a REST Assured/Java project.
