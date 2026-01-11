import "./Sidebar.css";
import { useContext, useEffect } from "react";
import { MyContext } from "./MyContext";
import { v1 as uuidv1 } from "uuid";
import { isAuthenticated } from "./utils/auth";
import { authFetch } from "./utils/authFetch";

function Sidebar() {
  const {
    allThreads,
    setAllThreads,
    currentThreadID,
    setNewChat,
    setPrompt,
    setReply,
    setCurrentThreadID,
    setPrevChats,
    isAuth,
    setIsAuth,
  } = useContext(MyContext);

  const token = localStorage.getItem("token");

  const getAllThreads = async () => {
    if (!token) {
      setAllThreads([]);
      return;
    }

    try {
      const response = await authFetch("http://localhost:8080/api/thread", {
        headers: {
          Authorization: `Bearer ${token}`
        },
      });

      if (!response.ok) {
        // handles 401 safely
        setAllThreads([]);
        return;
      }

      const threads = await response.json();

      // 🛡 Safety check
      if (!Array.isArray(threads)) {
        setAllThreads([]);
        return;
      }

      const filteredData = threads.map((thread) => ({
        _id: thread._id,
        threadID: thread.threadID,
        title: thread.title,
      }));

      setAllThreads(filteredData);
    } catch (error) {
      console.log(error);
      setAllThreads([]);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      getAllThreads();
    }
  }, [currentThreadID]);

  const createNewChat = () => {
    setNewChat(true);
    setPrompt("");
    setReply(null);
    setCurrentThreadID(uuidv1());
    setPrevChats([]);
  };

  const changeThread = async (newThreadID) => {
  
    try {
      const response = await authFetch(
        `http://localhost:8080/api/thread/${newThreadID}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const res = await response.json();

      setPrevChats(res);
      setNewChat(false);
      setReply(null);
      setCurrentThreadID(newThreadID);
    } catch (error) {
      console.log(error);
    }
  };

  const deleteThread = async (threadID) => {

    try {
      const response = await authFetch(
        `http://localhost:8080/api/thread/${threadID}`,
        { method: "DELETE" },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const res = await response.json();

      // updated threads re-render
      setAllThreads((prev) =>
        prev.filter((thread) => thread.threadID !== threadID)
      );

      if (threadID === currentThreadID) {
        createNewChat();
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <section className="sidebar">
      {/* new chat button */}
      <button onClick={createNewChat}>
        <img
          src="src/assets/blacklogo.png"
          alt="gpt logo"
          className="logo"
        ></img>
        <span>
          <i className="fa-solid fa-pen-to-square"></i>
        </span>
      </button>

      {/* history */}
      {isAuthenticated() && (
        <p className="yourChats">Your chats</p>
      )}
      {!isAuthenticated() ? (
        <p className="sidebarMsg">Login to view your chats</p>
      ) : (
        <ul className="history">
          {allThreads.map((thread) => (
            <li
              key={thread.threadID}
              onClick={() => changeThread(thread.threadID)}
              className={
                thread.threadID === currentThreadID ? "highlighted" : ""
              }
            >
              {thread.title}
              <i
                className="fa-solid fa-trash"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteThread(thread.threadID);
                }}
              ></i>
            </li>
          ))}
        </ul>
      )}

      {/* sign */}
      <div className="sign">
        <p>By Sujit Andhale 🩶</p>
      </div>
    </section>
  );
}

export default Sidebar;
