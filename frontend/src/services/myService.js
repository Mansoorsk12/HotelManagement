import api from "./api";

export const getMyBookings = () => api.get("/my/bookings");
export const bookMyRoom = (data) => api.post("/my/bookings", data);
export const getAvailableRooms = (checkIn, checkOut) =>
  api.get("/rooms/available", { params: { checkIn, checkOut } });