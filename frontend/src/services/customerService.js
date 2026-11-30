import api from "./api";

export const getCustomers = () => api.get("/customers");
export const addCustomer = (customer) => api.post("/customers", customer);
export const updateCustomer = (id, customer) => api.put(`/customers/${id}`, customer);
export const deleteCustomer = (id) => api.delete(`/customers/${id}`);