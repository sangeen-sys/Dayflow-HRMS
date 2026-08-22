const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

/**
 * Service to handle Employee feature API requests.
 * Uses dynamic endpoints supporting current employee or explicit employee_id.
 */
export const employeeService = {
  /**
   * Fetch aggregated dashboard data (profile, attendance summary, leave summary, payroll)
   * @param {string} [identifier='EMP001'] - Optional employee_id or UUID
   */
  async getDashboardData(identifier = "EMP001") {
    try {
      const url = identifier
        ? `${API_BASE_URL}/employees/dashboard/${identifier}`
        : `${API_BASE_URL}/employees/dashboard`;
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to fetch dashboard data: ${response.statusText}`);
      }
      const result = await response.json();
      return result.data;
    } catch (error) {
      console.error("employeeService.getDashboardData error:", error);
      throw error;
    }
  },

  /**
   * Fetch employee profile details
   */
  async getProfile(identifier = "EMP001") {
    try {
      const url = identifier
        ? `${API_BASE_URL}/employees/profile/${identifier}`
        : `${API_BASE_URL}/employees/profile`;

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to fetch profile: ${response.statusText}`);
      }
      const result = await response.json();
      return result.data;
    } catch (error) {
      console.error("employeeService.getProfile error:", error);
      throw error;
    }
  },

  /**
   * Fetch 5-month payroll history
   */
  async getPayrollHistory(identifier = "EMP001") {
    try {
      const url = identifier
        ? `${API_BASE_URL}/employees/payroll/${identifier}`
        : `${API_BASE_URL}/employees/payroll`;

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to fetch payroll history: ${response.statusText}`);
      }
      const result = await response.json();
      return result.data;
    } catch (error) {
      console.error("employeeService.getPayrollHistory error:", error);
      throw error;
    }
  },

  /**
   * Fetch attendance records
   */
  async getAttendance(identifier = "EMP001") {
    try {
      const url = identifier
        ? `${API_BASE_URL}/employees/attendance/${identifier}`
        : `${API_BASE_URL}/employees/attendance`;

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to fetch attendance: ${response.statusText}`);
      }
      const result = await response.json();
      return result.data;
    } catch (error) {
      console.error("employeeService.getAttendance error:", error);
      throw error;
    }
  },

  /**
   * Fetch leave requests
   */
  async getLeaveRequests(identifier = "EMP001") {
    try {
      const url = identifier
        ? `${API_BASE_URL}/employees/leaves/${identifier}`
        : `${API_BASE_URL}/employees/leaves`;

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to fetch leaves: ${response.statusText}`);
      }
      const result = await response.json();
      return result.data;
    } catch (error) {
      console.error("employeeService.getLeaveRequests error:", error);
      throw error;
    }
  },
};
