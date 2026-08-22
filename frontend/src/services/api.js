const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const getHeaders = (token, devEmployeeId) => {
  const headers = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  if (devEmployeeId) {
    headers["x-employee-id"] = devEmployeeId;
  }
  return headers;
};

export const fetchMyPayroll = async (token, devEmployeeId) => {
  const response = await fetch(`${API_BASE_URL}/payroll/me`, {
    headers: getHeaders(token, devEmployeeId),
  });
  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || "Failed to fetch personal payroll");
  }
  return await response.json();
};

export const fetchAllPayrolls = async (token, devEmployeeId) => {
  const response = await fetch(`${API_BASE_URL}/payroll/all`, {
    headers: getHeaders(token, devEmployeeId),
  });
  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || "Failed to fetch all payrolls");
  }
  return await response.json();
};

export const fetchPayrollByEmployeeId = async (id, token, devEmployeeId) => {
  const response = await fetch(`${API_BASE_URL}/payroll/employee/${id}`, {
    headers: getHeaders(token, devEmployeeId),
  });
  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || "Failed to fetch employee payroll");
  }
  return await response.json();
};

export const updateEmployeePayroll = async (id, data, token, devEmployeeId) => {
  const response = await fetch(`${API_BASE_URL}/payroll/employee/${id}`, {
    method: "PUT",
    headers: getHeaders(token, devEmployeeId),
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || "Failed to update employee payroll");
  }
  return await response.json();
};

export const fetchPayrollSummary = async (token, devEmployeeId) => {
  const response = await fetch(`${API_BASE_URL}/payroll/summary`, {
    headers: getHeaders(token, devEmployeeId),
  });
  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || "Failed to fetch payroll summary");
  }
  return await response.json();
};
