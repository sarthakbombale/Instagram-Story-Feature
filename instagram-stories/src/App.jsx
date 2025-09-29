import { useState, useEffect, useRef } from "react";
import "./index.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import LikeButton from "./components/LikeButton";

export default function App() {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [progress, setProgress] = useState(0);
  const [liked, setLiked] = useState(false);
  const [message, setMessage] = useState("");
  const [seenStories, setSeenStories] = useState([]);
  const timerRef = useRef(null);

  useEffect(() => {
    fetch("/stories.json")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch stories");
        return res.json();
      })
      .then((json) => setStories(json))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (active !== null) {
      setProgress(0);
      setLoaded(false);
      setLiked(false);
      setMessage("");
      if (!seenStories.includes(active)) {
        setSeenStories((prev) => [...prev, active]);
      }
      timerRef.current = setInterval(() => {
        setProgress((p) => {
          if (p >= 100) {
            handleNext();
            return 0;
          }
          return p + 2;
        });
      }, 100);
    }
    return () => clearInterval(timerRef.current);
  }, [active]);

  const handleNext = () => {
    if (active < stories.length - 1) {
      setActive(active + 1);
    } else {
      setActive(null);
    }
  };

  const handlePrev = () => {
    if (active > 0) {
      setActive(active - 1);
    } else {
      setActive(null);
    }
  };

  const toggleLike = () => setLiked((prev) => !prev);

  return (
    <div className="app-root">
      <div className="desktop-warning">
        🚫 Please open this demo on mobile view (max-width: 768px).
      </div>

      <div className="mobile-only">
        <div className="topbar">
          <h1 className="app-title">Stories</h1>
        </div>

        {loading ? (
          <div className="viewer-spinner">
            <div className="spinner"></div>
          </div>
        ) : (
          <>
            <div className="story-list-wrap">
              <div className="story-list">
                {stories.map((s, idx) => {
                  const isSeen = seenStories.includes(idx);
                  return (
                    <button
                      key={s.id}
                      className={`story-thumb ${isSeen ? "seen" : "unseen"}`}
                      onClick={() => setActive(idx)}
                    >
                      <div className="story-thumb-inner">
                        <img src={s.image} alt={`Story ${s.id}`} />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {active !== null && (
              <div className="viewer-overlay">
                <div className="progress-container">
                  {stories.map((_, idx) => (
                    <div key={idx} className="progress-bar">
                      <div
                        className={`progress-bar-fill ${
                          idx < active ? "filled" : ""
                        }`}
                        style={{
                          width:
                            idx === active
                              ? `${progress}%`
                              : idx < active
                              ? "100%"
                              : "0%",
                        }}
                      />
                    </div>
                  ))}
                </div>

                <div className="viewer-topbar">
                  <button className="close-btn" onClick={() => setActive(null)}>
                    ✕
                  </button>
                </div>

                <div
                  className="viewer-content"
                  onClick={(e) =>
                    e.clientX < window.innerWidth / 2
                      ? handlePrev()
                      : handleNext()
                  }
                >
                  {!loaded && (
                    <div className="viewer-spinner">
                      <div className="spinner"></div>
                    </div>
                  )}
                  <img
                    src={stories[active].image}
                    alt="Story"
                    className={`viewer-image ${loaded ? "loaded" : ""}`}
                    onLoad={() => setLoaded(true)}
                  />
                </div>

                <div className="viewer-footer">
                  <LikeButton liked={liked} toggleLike={toggleLike} />
                  <input
                    type="text"
                    className="message-box"
                    placeholder="Send message..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}