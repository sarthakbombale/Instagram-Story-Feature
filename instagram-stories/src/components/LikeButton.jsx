import React from "react";

export default function LikeButton({ liked, toggleLike }) {
  return (
    <p onClick={toggleLike} style={{ margin: 0, cursor: "pointer" }}>
      {liked ? (
        <i className="fa-solid fa-heart liked-icon"></i>
      ) : (
        <i className="fa-regular fa-heart liked-icon"></i>
      )}
    </p>
  );
}