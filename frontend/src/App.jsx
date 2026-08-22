import { useState } from "react";
import { supabase } from "./lib/supabase";

function App() {
    const [email, setEmail] = useState("employee@dayflow.test");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");

    const login = async () => {
        setMessage("Logging in...");

        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) {
            setMessage(`Login failed: ${error.message}`);
            return;
        }

        console.log("Login successful:", data.user);

        setMessage(`Logged in as ${data.user.email}`);
    };

    const checkIn = async () => {
        const {
            data: { session },
        } = await supabase.auth.getSession();

        if (!session) {
            setMessage("Please login first");
            return;
        }

        const response = await fetch(
            "http://localhost:5000/api/attendance/check-in",
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${session.access_token}`,
                },
            }
        );

        const result = await response.json();

        console.log("Check-in response:", result);

        if (response.ok) {
            setMessage("Check-in successful!");
        } else {
            setMessage(
                `Check-in failed: ${result.error || "Unknown error"}`
            );
        }
    };

    const checkOut = async () => {
        const {
            data: { session },
        } = await supabase.auth.getSession();

        if (!session) {
            setMessage("Please login first");
            return;
        }

        const response = await fetch(
            "http://localhost:5000/api/attendance/check-out",
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${session.access_token}`,
                },
            }
        );

        const result = await response.json();

        console.log("Check-out response:", result);

        if (response.ok) {
            setMessage("Check-out successful!");
        } else {
            setMessage(
                `Check-out failed: ${result.error || "Unknown error"}`
            );
        }
    };

    return (
        <div style={{ padding: "40px" }}>
            <h1>Dayflow Attendance Test</h1>

            <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
            />

            <br />
            <br />

            <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
            />

            <br />
            <br />

            <button onClick={login}>
                Login
            </button>

            <button onClick={checkIn} style={{ marginLeft: "10px" }}>
                Check In
            </button>

            <button onClick={checkOut} style={{ marginLeft: "10px" }}>
                Check Out
            </button>

            <p>{message}</p>
        </div>
    );
}

export default App;