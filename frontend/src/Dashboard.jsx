import { useContext, useEffect, useState } from "react";
import { MyContext } from "./MyContext.jsx";
import { apiRequest } from "./api.js";
import "./Dashboard.css";

function Dashboard() {
    const { token, setView } = useContext(MyContext);
    const [stats, setStats] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadDashboard = async () => {
            try {
                const data = await apiRequest("/dashboard", { token });
                setStats(data);
            } catch (err) {
                setError(err.message);
            }
        };

        loadDashboard();
    }, [token]);

    return (
        <main className="dashboard">
            <div className="dashboardHeader">
                <div>
                    <h1>Dashboard</h1>
                    <p>Your chat activity and recent threads.</p>
                </div>
                <button onClick={() => setView("chat")}>
                    <i className="fa-solid fa-message"></i>
                    Chat
                </button>
            </div>

            {error && <p className="dashboardError">{error}</p>}

            {stats && (
                <>
                    <section className="statsGrid">
                        <div>
                            <span>Threads</span>
                            <strong>{stats.totalThreads}</strong>
                        </div>
                        <div>
                            <span>Messages</span>
                            <strong>{stats.totalMessages}</strong>
                        </div>
                        <div>
                            <span>AI replies</span>
                            <strong>{stats.assistantMessages}</strong>
                        </div>
                    </section>

                    <section className="recentThreads">
                        <h2>Recent threads</h2>
                        {stats.recentThreads.length === 0 ? (
                            <p>No chats yet.</p>
                        ) : (
                            stats.recentThreads.map((thread) => (
                                <div className="recentThread" key={thread.threadId}>
                                    <span>{thread.title}</span>
                                    <small>{thread.messages} messages</small>
                                </div>
                            ))
                        )}
                    </section>
                </>
            )}
        </main>
    );
}

export default Dashboard;
