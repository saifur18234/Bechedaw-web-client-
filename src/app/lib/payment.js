import { api } from "./api";

// Backend-verified Stripe flow (no webhooks, no frontend price trust):
// create-checkout -> redirect to Stripe -> payment/success calls verify.
export const createCheckout = (listingId, shippingAddress) =>
  api.post("/api/payments/create-checkout", { listingId, shippingAddress });
export const retryCheckout = (orderId) =>
  api.post("/api/payments/create-checkout", { orderId });
export const verifyPayment = (sessionId) => api.post("/api/payments/verify", { sessionId });
export const syncPaymentStatus = (orderId) => api.get(`/api/payments/status/${orderId}`);
