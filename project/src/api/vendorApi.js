import axios from "axios";

export const API_URL = "http://localhost:8080";

export const getVendors = async () => {
  const res = await axios.get(`${API_URL}/api/vendors`);
  return res.data;
};

export const createVendor = async (formData) => {
  const res = await axios.post(`${API_URL}/api/vendors`, formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
  return res.data;
};
