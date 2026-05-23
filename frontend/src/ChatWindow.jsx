import "./ChatWindow.css";
import Chat from "./Chat.jsx";
import { MyContext } from "./MyContext.jsx";
import { useContext, useState } from "react";
import { ScaleLoader } from "react-spinners";
import { apiRequest } from "./api.js";

function ChatWindow() {
    const {
        prompt,
        setPrompt,
        setReply,
        currThreadId,
        setPrevChats,
        setNewChat,
        setAllThreads,
        theme,
        toggleTheme,
        token,
        user,
        logout,
        setView
    } = useContext(MyContext);
    const [loading, setLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);

    const getReply = async () => {
        const message = prompt.trim();

        if (!message || loading) {
            return;
        }

        setLoading(true);
        setPrompt("");
        setNewChat(false);
        setPrevChats((prevChats) => [
            ...prevChats,
            {
                role: "user",
                content: message
            }
        ]);

        try {
            const res = await apiRequest("/chat", {
                method: "POST",
                token,
                body: {
                    message,
                    threadId: currThreadId
                }
            });

            setReply(res.reply);
            setPrevChats((prevChats) => [
                ...prevChats,
                {
                    role: "assistant",
                    content: res.reply
                }
            ]);
            setAllThreads((threads) => {
                const existing = threads.filter((thread) => thread.threadId !== currThreadId);
                return [{ threadId: currThreadId, title: message }, ...existing];
            });
        } catch (err) {
            console.log(err);
            setPrevChats((prevChats) => [
                ...prevChats,
                {
                    role: "assistant",
                    content: err.message || "Sorry, I could not get a response right now."
                }
            ]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="chatWindow">
            <div className="navbar">
                <span>SigmaGPT <i className="fa-solid fa-chevron-down"></i></span>
                <div className="userIconDiv" onClick={() => setIsOpen(!isOpen)}>
                    <span className="userIcon"><i className="fa-solid fa-user"></i></span>
                </div>
            </div>

            {isOpen && (
                <div className="dropDown">
                    <div className="dropDownItem userName">{user.name}</div>
                    <button className="dropDownItem" onClick={toggleTheme}>
                        <i className={theme === "dark" ? "fa-solid fa-sun" : "fa-solid fa-moon"}></i>
                        {theme === "dark" ? "Light theme" : "Dark theme"}
                    </button>
                    <button className="dropDownItem" onClick={() => setView("dashboard")}>
                        <i className="fa-solid fa-chart-simple"></i>
                        Dashboard
                    </button>
                    <button className="dropDownItem" onClick={logout}>
                        <i className="fa-solid fa-arrow-right-from-bracket"></i>
                        Log out
                    </button>
                </div>
            )}

            <Chat></Chat>

            <ScaleLoader color={theme === "dark" ? "#fff" : "#111827"} loading={loading}></ScaleLoader>

            <div className="chatInput">
                <div className="inputBox">
                    <input
                        placeholder="Ask anything"
                        value={prompt}
                        onChange={(event) => setPrompt(event.target.value)}
                        onKeyDown={(event) => event.key === "Enter" ? getReply() : ""}
                    />
                    <button id="submit" onClick={getReply} disabled={loading}>
                        <i className="fa-solid fa-paper-plane"></i>
                    </button>
                </div>
                <p className="info">
                    SigmaGPT can make mistakes. Check important info.
                </p>
            </div>
        </div>
    );
}

export default ChatWindow;
