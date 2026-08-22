import React, { createContext, useContext, useState, useEffect } from "react";
import supabase from "../lib/supabaseClient";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch employee record associated with auth user
  const fetchEmployeeProfile = async (authUser) => {
    if (!authUser) {
      setEmployee(null);
      return null;
    }

    try {
      // 1. Try finding by user_id
      let { data, error } = await supabase
        .from("employees")
        .select("*")
        .eq("user_id", authUser.id)
        .maybeSingle();

      // 2. If not found by user_id, try finding by email
      if (!data && authUser.email) {
        const { data: byEmail } = await supabase
          .from("employees")
          .select("*")
          .eq("email", authUser.email)
          .maybeSingle();

        if (byEmail) {
          data = byEmail;
          // Optionally link user_id if missing
          if (!byEmail.user_id) {
            await supabase
              .from("employees")
              .update({ user_id: authUser.id })
              .eq("id", byEmail.id);
          }
        }
      }

      if (data) {
        setEmployee(data);
        return data;
      }

      // Default fallback profile if database has no record yet
      const fallback = {
        id: authUser.id,
        user_id: authUser.id,
        employee_id: authUser.user_metadata?.employee_id || "EMP001",
        email: authUser.email,
        first_name: authUser.user_metadata?.first_name || authUser.email?.split("@")[0] || "User",
        last_name: authUser.user_metadata?.last_name || "",
        department: "General",
        job_title: "Staff Member",
        role: authUser.user_metadata?.role || "employee",
        status: "active",
      };
      setEmployee(fallback);
      return fallback;
    } catch (err) {
      console.error("Error fetching employee profile:", err);
      return null;
    }
  };

  useEffect(() => {
    let mounted = true;

    async function initializeAuth() {
      try {
        const { data } = await supabase.auth.getSession();
        if (mounted) {
          const currentSession = data?.session || null;
          setSession(currentSession);
          const currentUser = currentSession?.user || null;
          setUser(currentUser);
          if (currentUser) {
            await fetchEmployeeProfile(currentUser);
          }
        }
      } catch (err) {
        console.error("Auth init error:", err);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    initializeAuth();

    const { data: listener } = supabase.auth.onAuthStateChange(
      async (_event, newSession) => {
        if (!mounted) return;
        setSession(newSession);
        const newUser = newSession?.user || null;
        setUser(newUser);
        if (newUser) {
          await fetchEmployeeProfile(newUser);
        } else {
          setEmployee(null);
        }
        setLoading(false);
      }
    );

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe?.();
    };
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      setSession(data.session);
      setUser(data.user);
      const profile = await fetchEmployeeProfile(data.user);
      return { user: data.user, employee: profile };
    } finally {
      setLoading(false);
    }
  };

  const signUp = async ({ employeeId, fullName, email, password, role = "employee" }) => {
    setLoading(true);
    try {
      const nameParts = fullName.trim().split(/\s+/);
      const firstName = nameParts.shift() || "User";
      const lastName = nameParts.join(" ") || "";

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            employee_id: employeeId,
            first_name: firstName,
            last_name: lastName,
            role: role,
          },
        },
      });
      if (error) throw error;

      const userId = data?.user?.id || null;

      // Insert record into employees table
      const { error: insertError } = await supabase.from("employees").insert([
        {
          employee_id: employeeId,
          email,
          first_name: firstName,
          last_name: lastName,
          role,
          user_id: userId,
          status: "active",
        },
      ]);

      if (insertError) {
        console.warn("Could not insert employee row immediately (might already exist or RLS):", insertError);
      }

      setSession(data.session);
      setUser(data.user);
      if (data.user) {
        await fetchEmployeeProfile(data.user);
      }
      return data;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await supabase.auth.signOut();
      setUser(null);
      setSession(null);
      setEmployee(null);
    } finally {
      setLoading(false);
    }
  };

  const value = {
    user,
    session,
    token: session?.access_token || null,
    employee,
    role: employee?.role || "employee",
    isAdmin: employee?.role === "admin" || employee?.role === "hr",
    loading,
    login,
    signUp,
    logout,
    refreshProfile: () => user && fetchEmployeeProfile(user),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
