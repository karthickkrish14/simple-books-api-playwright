import { test, expect } from '@playwright/test';

const BASE_URL = 'https://simple-books-api.click';

test.describe.serial('Simple Books API - end-to-end order lifecycle', () => {
  let accessToken: string;
  let orderId: string;

  test('GET /status - API is available', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/status`);
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.status).toBeTruthy();
  });

  test('GET /books - list books and validate response', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/books`);
    expect(response.status()).toBe(200);

    const books = await response.json();
    expect(Array.isArray(books)).toBe(true);
    expect(books.length).toBeGreaterThan(0);
    expect(books[0]).toHaveProperty('id');
    expect(books[0]).toHaveProperty('name');
  });

  test('GET /books with query parameters - filter fiction books', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/books`, {
      params: { type: 'fiction', limit: 5 },
    });
    expect(response.status()).toBe(200);

    const books = await response.json();
    expect(books.length).toBeLessThanOrEqual(5);
    for (const book of books) {
      expect(book.type).toBe('fiction');
    }
  });

  test('POST /api-clients - register client and capture bearer token', async ({ request }) => {
    const clientEmail = `playwright-${Date.now()}@example.com`;

    const response = await request.post(`${BASE_URL}/api-clients/`, {
      data: {
        clientName: 'Playwright API Automation',
        clientEmail,
      },
    });

    expect(response.status()).toBe(201);
    const body = await response.json();
    expect(body.accessToken).toBeTruthy();
    accessToken = body.accessToken;
  });

  test('GET /orders without token - reject unauthorized request', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/orders`);
    expect(response.status()).toBe(401);
  });

  test('POST /orders - create an order using bearer token', async ({ request }) => {
    const response = await request.post(`${BASE_URL}/orders`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      data: {
        bookId: 1,
        customerName: 'Playwright Test Customer',
      },
    });

    expect(response.status()).toBe(201);
    const body = await response.json();
    expect(body.orderId).toBeTruthy();
    orderId = body.orderId;
  });

  test('GET /orders - verify newly created order exists', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/orders`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    expect(response.status()).toBe(200);
    const orders = await response.json();
    expect(Array.isArray(orders)).toBe(true);
    expect(orders.some((order: { id: string }) => order.id === orderId)).toBe(true);
  });

  test('PATCH /orders/{orderId} - update customer name', async ({ request }) => {
    const updatedName = 'Updated Playwright Customer';

    const response = await request.patch(`${BASE_URL}/orders/${orderId}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      data: { customerName: updatedName },
    });
    expect(response.status()).toBe(204);

    // Confirm the update through the order details endpoint.
    const getResponse = await request.get(`${BASE_URL}/orders/${orderId}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    expect(getResponse.status()).toBe(200);

    const updatedOrder = await getResponse.json();
    expect(updatedOrder.customerName).toBe(updatedName);
  });

  test('DELETE /orders/{orderId} - delete the order', async ({ request }) => {
    const response = await request.delete(`${BASE_URL}/orders/${orderId}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    expect(response.status()).toBe(204);
  });

  test('GET deleted order - verify it no longer exists', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/orders/${orderId}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    expect(response.status()).toBe(404);
  });

  test('GET invalid order ID - return not found', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/orders/not-a-real-order-id`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    expect(response.status()).toBe(404);
  });
});
