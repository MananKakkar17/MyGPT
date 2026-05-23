import { useState } from "react";
import { apiRequest } from "./api.js";
import "./AuthPage.css";

function AuthPage({ onAuth }) {
    const [mode, setMode] = useState("login");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const isLogin = mode === "login";

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setLoading(true);

        try {
            const data = await apiRequest(isLogin ? "/auth/login" : "/auth/register", {
                method: "POST",
                body: isLogin ? { email, password } : { name, email, password }
            });
            onAuth(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="authPage">
            <form className="authPanel" onSubmit={handleSubmit}>
                <div>
                    <h1>SigmaGPT</h1>
                    <p>{isLogin ? "Sign in to continue your chats." : "Create an account to start chatting."}</p>
                </div>

                {!isLogin && (
                    <label>
                        Name
                        <input value={name} onChange={(event) => setName(event.target.value)} />
                    </label>
                )}

                <label>
                    Email
                    <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
                </label>

                <label>
                    Password
                    <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
                </label>

                {error && <p className="authError">{error}</p>}

                <button className="primaryButton" type="submit" disabled={loading}>
                    {loading ? "Please wait..." : isLogin ? "Sign in" : "Create account"}
                </button>

                <button className="textButton" type="button" onClick={() => setMode(isLogin ? "register" : "login")}>
                    {isLogin ? "Create a new account" : "Already have an account"}
                </button>
            </form>
        </main>
    );
}

export default AuthPage;
