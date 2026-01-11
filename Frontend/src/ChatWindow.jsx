import { useState, useContext, useEffect } from "react";
import Chat from "./Chat.jsx";
import "./ChatWindow.css";
import { MyContext } from "./MyContext.jsx";
import { ScaleLoader } from "react-spinners";
import { isAuthenticated, logout } from "./utils/auth.js";
import { data, useNavigate } from "react-router-dom";
import { getUser } from "./utils/user.js";
import { ThemeContext } from "./context/ThemeContext";
import useSpeechRecognition from "./useSpeechRecognition.js";

function ChatWindow() {
  const {
    prompt,
    setPrompt,
    reply,
    setReply,
    currentThreadID,
    prevChats,
    setPrevChats,
    setNewChat,
  } = useContext(MyContext);

  const { theme, toggleTheme } = useContext(ThemeContext);

  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const navigate = useNavigate();
  const loggedIn = isAuthenticated();
  const user = getUser();
  const token = localStorage.getItem("token");

  const options = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: token ? `Bearer ${token}` : "",
      },
      body: JSON.stringify({
        message: prompt,
        threadID: currentThreadID,
      }),
    };

  const sendToAI = async (prompt) => {
    if (!prompt || prompt.trim() === "") {
      console.log("Empty voice input");
      return;
    }

    setPrompt(prompt);
    setLoading(true);
    setNewChat(false);

    console.log("User said: ", prompt);

    try {
      const response = await fetch("http://localhost:8080/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify({
          message: prompt,
          threadID: currentThreadID
        }),
      });

      const res = await response.json();
      console.log("AI reply ", res);

      setReply(res.reply);
    } catch(error) {
      console.log(error);
    }

    setLoading(false);
  };

  const { startListening, listening } = useSpeechRecognition(sendToAI)

  const getReply = async () => {
    setLoading(true);
    setNewChat(false);

    try {
      const response = await fetch("http://localhost:8080/api/chat", options);
      const res = await response.json();
      setReply(res.reply);
    } catch (error) {
      console.log(error);
    }

    setLoading(false);
  };

  // Append new chat
  useEffect(() => {
    if (prompt && reply) {
      setPrevChats((prev) => [
        ...prev,
        { role: "user", content: prompt },
        { role: "assistant", content: reply },
      ]);
      setPrompt("");
    }
  }, [reply]);

  const handleProfileClick = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div className="chatWindow">
      {/* NAVBAR */}
      <div className="navbar">
        <span>
          KaiwaAI <i className="fa-solid fa-chevron-down"></i>
        </span>

        <div className="navRight">
          {/* THEME TOGGLE */}
          <button className="toggleBtn" onClick={toggleTheme}>
            {theme === "dark" ? "🌞 Light" : "🌙 Dark"}
          </button>

          {!loggedIn && (
            <div className="authButtons">
              <button className="navBtn" onClick={() => navigate("/login")}>
                Login
              </button>
              <button className="navBtn" onClick={() => navigate("/signup")}>
                Signup
              </button>
            </div>
          )}

          <div className="userIconDiv">
            <span
              className="userIcon"
              onClick={loggedIn ? handleProfileClick : null}
              style={{ pointerEvents: loggedIn ? "auto" : "none" }}
            >
              <i className="fa-solid fa-user"></i>
            </span>
          </div>
        </div>
      </div>

      {/* DROPDOWN */}
      {isOpen && loggedIn && (
        <div className="dropDown">
          <div
            className="dropDownItem"
            style={{
              cursor: "default",
              borderBottom: "1px solid var(--border)",
              paddingBottom: "0.6rem",
              marginBottom: "0.4rem",
            }}
          >
            <div style={{ fontWeight: "500" }}>{user.name}</div>
          </div>

          <div className="dropDownItem">
            <i className="fa-solid fa-gear"></i> Settings
          </div>
          <div className="dropDownItem">
            <i className="fa-solid fa-cloud-arrow-up"></i> Upgrade plan
          </div>
          <div className="dropDownItem" onClick={logout}>
            <i className="fa-solid fa-arrow-right-from-bracket"></i> Log out
          </div>
        </div>
      )}

      {/* CHAT BODY */}
      <Chat />

      <ScaleLoader color="var(--primary)" loading={loading} />

      {/* INPUT */}
      <div className="chatInput">
        <div className="inputBox">
          <input
            placeholder="Ask anything..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => (e.key === "Enter" ? getReply() : null)}
          />
          <div className="mic" onClick={startListening}>
            <i className="fa-solid fa-microphone">
            </i>
          </div>
          <div id="submit" onClick={getReply}>
            <i className="fa-solid fa-paper-plane"></i>
          </div>
        </div>

        <p className="info">
          KaiwaAI can make mistakes. Check important info.{" "}
          <a href="#">Cookie Preferences</a>.
        </p>
      </div>
    </div>
  );
}

export default ChatWindow;
