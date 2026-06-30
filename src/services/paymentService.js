import api from "./api";

export const createPayment = (data) =>
  api.post("/payment/create-order", data);