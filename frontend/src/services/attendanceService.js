import supabase from "../lib/supabaseClient";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const getHeaders = async (token) => {
  const headers = {
    "Content-Type": "application/json",
  };
  let authToken = token;
  if (!authToken && supabase?.auth?.getSession) {
    try {
      const { data } = await supabase.auth.getSession();
      authToken = data?.session?.access_token;
    } catch {
      // ignore
    }
  }
  if (authToken) {
    headers["Authorization"] = `Bearer ${authToken}`;
  }
  return headers;
};

export const attendanceService = {
  /**
   * Fetch personal attendance history and stats
   */
  async getMyAttendance(token) {
    const headers = await getHeaders(token);
    const res = await fetch(`${API_BASE_URL}/attendance/me`, { headers });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || "Failed to fetch attendance history");
    }
    return await res.json();
  },

  /**
   * Fetch today's punch state
   */
  async getTodayStatus(token) {
    const headers = await getHeaders(token);
    const res = await fetch(`${API_BASE_URL}/attendance/today`, { headers });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || "Failed to fetch today's status");
    }
    return await res.json();
  },

  /**
   * Record check-in
   */
  async checkIn(token) {
    const headers = await getHeaders(token);
    const res = await fetch(`${API_BASE_URL}/attendance/check-in`, {
      method: "POST",
      headers,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || "Check-in failed");
    }
    return data;
  },

  /**
   * Record check-out
   */
  async checkOut(token) {
    const headers = await getHeaders(token);
    const res = await fetch(`${API_BASE_URL}/attendance/check-out`, {
      method: "POST",
      headers,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || "Check-out failed");
    }
    return data;
  },

  /**
   * HR / Admin: Fetch all attendance records
   */
  async getAllAttendance(token, { date, month } = {}) {
    const params = new URLSearchParams();
    if (date) params.append("date", date);
    if (month) params.append("month", month);

    const qs = params.toString() ? `?${params.toString()}` : "";
    const headers = await getHeaders(token);
    const res = await fetch(`${API_BASE_URL}/attendance/all${qs}`, { headers });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || "Failed to fetch all attendance");
    }
    return await res.json();
  },
};

export default attendanceService;
