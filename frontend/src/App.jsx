import { useEffect, useState } from 'react'
import Sidebar from "./Sidebar.jsx"
import ChatWindow from "./ChatWindow.jsx"
import AuthPage from "./AuthPage.jsx"
import Dashboard from "./Dashboard.jsx"
import { MyContext } from './MyContext.jsx'
import { v1 as uuidv1} from "uuid"

import './App.css'

function App() {
  const [prompt,setPrompt]=useState("")
  const [reply,setReply]=useState(null)
  const [currThreadId,setCurrThreadId]=useState(uuidv1())
  const [prevChats,setPrevChats]=useState([])
  const [newChat,setNewChat]=useState(true)
  const [allThreads,setAllThreads]=useState([])
  const [view,setView]=useState("chat")
  const [theme,setTheme]=useState(localStorage.getItem("theme") || "dark")
  const [auth,setAuth]=useState(() => {
    const token = localStorage.getItem("token")
    const user = localStorage.getItem("user")
    return token && user ? { token, user: JSON.parse(user) } : null
  })

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem("theme", theme)
  }, [theme])

  const handleAuth = ({ token, user }) => {
    localStorage.setItem("token", token)
    localStorage.setItem("user", JSON.stringify(user))
    setAuth({ token, user })
  }

  const logout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    setAuth(null)
    setPrompt("")
    setReply(null)
    setPrevChats([])
    setAllThreads([])
    setNewChat(true)
    setCurrThreadId(uuidv1())
    setView("chat")
  }

  const toggleTheme = () => {
    setTheme((currentTheme) => currentTheme === "dark" ? "light" : "dark")
  }

  if (!auth) {
    return <AuthPage onAuth={handleAuth} />
  }

  const providerValues = {
    prompt,setPrompt,
    reply,setReply,
    currThreadId,setCurrThreadId,
    prevChats,setPrevChats,
    newChat,setNewChat,
    allThreads,setAllThreads,
    view,setView,
    theme,toggleTheme,
    token: auth.token,
    user: auth.user,
    logout

  };

  return (
    <div className='main'>
      <MyContext.Provider value={providerValues}>
        <Sidebar></Sidebar>
        {view === "dashboard" ? <Dashboard></Dashboard> : <ChatWindow></ChatWindow>}
      </MyContext.Provider>
    </div>
  )
}

export default App
