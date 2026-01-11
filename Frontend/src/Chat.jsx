import "./Chat.css";
import { useContext, useEffect, useState, useRef } from "react";
import { MyContext } from "./MyContext.jsx";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import { ThemeContext } from "./context/ThemeContext.jsx";

function Chat() {
  const { newChat, prevChats, reply } = useContext(MyContext);
  const { theme } = useContext(ThemeContext);

  const [latestReply, setLatestReply] = useState(null);
  const [autoScroll, setAutoScroll] = useState(true);

  const chatsRef = useRef(null);
  const bottomRef = useRef(null);

  /* ---------------- Detect manual scroll ---------------- */
  useEffect(() => {
    const el = chatsRef.current;
    if (!el) return;

    const handleScroll = () => {
      const isAtBottom =
        el.scrollHeight - el.scrollTop - el.clientHeight < 80;

      setAutoScroll(isAtBottom);
    };

    el.addEventListener("scroll", handleScroll);
    return () => el.removeEventListener("scroll", handleScroll);
  }, []);

  /* ---------------- Auto scroll ---------------- */
  useEffect(() => {
    if (autoScroll) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [prevChats, latestReply, autoScroll]);

  /* ---------------- Highlight.js theme switch ---------------- */
  useEffect(() => {
    const existing = document.getElementById("hljs-theme");
    if (existing) existing.remove();

    const link = document.createElement("link");
    link.id = "hljs-theme";
    link.rel = "stylesheet";
    link.href =
      theme === "dark"
        ? "https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/github-dark.min.css"
        : "https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/github.min.css";

    document.head.appendChild(link);
  }, [theme]);

  /* ---------------- Typing animation ---------------- */
  useEffect(() => {
    if (!reply) {
      setLatestReply(null);
      return;
    }

    if (!prevChats?.length) return;

    const words = reply.split(" ");
    let index = 0;

    const interval = setInterval(() => {
      setLatestReply(words.slice(0, index + 1).join(" "));
      index++;

      if (index >= words.length) clearInterval(interval);
    }, 40);

    return () => clearInterval(interval);
  }, [reply, prevChats]);

  return (
    <>
      {newChat && <h1>Start a new Chat!</h1>}

      <div className="chats" ref={chatsRef}>
        {/* Previous chats */}
        {prevChats?.slice(0, -1).map((chat, idx) => (
          <div
            key={idx}
            className={chat.role === "user" ? "userDiv" : "gptDiv"}
          >
            {chat.role === "user" ? (
              <p className="userMessage">{chat.content}</p>
            ) : (
              <ReactMarkdown rehypePlugins={[rehypeHighlight]}>
                {chat.content}
              </ReactMarkdown>
            )}
          </div>
        ))}

        {/* Latest assistant message */}
        {prevChats.length > 0 && (
          <div className="gptDiv">
            <ReactMarkdown rehypePlugins={[rehypeHighlight]}>
              {latestReply ?? prevChats[prevChats.length - 1].content}
            </ReactMarkdown>
          </div>
        )}

        {/* Scroll anchor */}
        <div ref={bottomRef} />
      </div>
    </>
  );
}

export default Chat;
