import "./Sidebar.css";
import { useCallback, useContext, useEffect } from "react";
import { MyContext } from "./MyContext.jsx";
import {v1 as uuidv1} from "uuid";
import { apiRequest } from "./api.js";
import logo from "./assets/blacklogo.png";

function Sidebar() {
    const {allThreads, setAllThreads, currThreadId, setNewChat, setPrompt, setReply, setCurrThreadId, setPrevChats, token, setView} = useContext(MyContext);

    const getAllThreads = useCallback(async () => {
        try {
            const res = await apiRequest("/thread", { token });
            setAllThreads(res);
        } catch(err) {
            console.log(err);
        }
    }, [setAllThreads, token]);

    useEffect(() => {
        getAllThreads();
    },[getAllThreads])


    const createNewChat = () => {
        setNewChat(true);
        setPrompt("");
        setReply(null);
        setCurrThreadId(uuidv1());
        setPrevChats([]);
        setView("chat");
    }

    const changeThread = async (newThreadId) => {
        setCurrThreadId(newThreadId);

        try {
            const res = await apiRequest(`/thread/${newThreadId}`, { token });
            setPrevChats(res);
            setNewChat(false);
            setReply(null);
            setView("chat");
        } catch(err) {
            console.log(err);
        }
    }   

    const deleteThread = async (threadId) => {
        try {
            await apiRequest(`/thread/${threadId}`, { method: "DELETE", token });

            //updated threads re-render
            setAllThreads(prev => prev.filter(thread => thread.threadId !== threadId));

            if(threadId === currThreadId) {
                createNewChat();
            }

        } catch(err) {
            console.log(err);
        }
    }

    return (
        <section className="sidebar">
            <button onClick={createNewChat}>
                <img src={logo} alt="gpt logo" className="logo"></img>
                <span><i className="fa-solid fa-pen-to-square"></i></span>
            </button>


            <ul className="history">
                {
                    allThreads?.map((thread, idx) => (
                        <li key={idx} 
                            onClick={() => changeThread(thread.threadId)}
                            className={thread.threadId === currThreadId ? "highlighted": " "}
                        >
                            {thread.title}
                            <i className="fa-solid fa-trash"
                                onClick={(e) => {
                                    e.stopPropagation(); //stop event bubbling
                                    deleteThread(thread.threadId);
                                }}
                            ></i>
                        </li>
                    ))
                }
            </ul>
 
            <div className="sign">
                <button className="dashboardButton" onClick={() => setView("dashboard")}>
                    <i className="fa-solid fa-chart-simple"></i>
                    Dashboard
                </button>
                <p>By Manan &hearts;</p>
            </div>
        </section>
    )
}

export default Sidebar;
