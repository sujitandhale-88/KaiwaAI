import { MyContext } from './MyContext.jsx';
import { useState } from 'react';
import {v1 as uuidv1} from "uuid";  
import { Routes, Route } from 'react-router-dom';
import './App.css'
import Sidebar from './Sidebar.jsx';
import ChatWindow from './ChatWindow.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';


function App() {
  const [ prompt, setPrompt ] = useState("");
  const [ reply, setReply ] = useState(null);
  const [ currentThreadID, setCurrentThreadID ] = useState(uuidv1());
  const [ prevChats, setPrevChats ] = useState([]); // stores all chats of current thread
  const [ newChat, setNewChat ] = useState(true);
  const [ allThreads, setAllThreads] = useState([]);
  const [isAuth, setIsAuth] = useState(!!localStorage.getItem("token"));

  const providerValues = {
    prompt, setPrompt, 
    reply, setReply,
    currentThreadID, setCurrentThreadID,
    prevChats, setPrevChats,
    newChat, setNewChat,
    allThreads, setAllThreads,
    isAuth, setIsAuth,
  }; 

  return (
    <div className='app'>
      <MyContext.Provider value={providerValues}>
        <Routes>
          <Route 
            path='/'
            element={
              <>
                <Sidebar />
                <ChatWindow />
              </>
            }
          />
          <Route path='/login' element={<Login />} />
          <Route path='/signup' element={<Signup />} />
          <Route />
        </Routes>
      </MyContext.Provider>
    </div>
  )
}

export default App; 
