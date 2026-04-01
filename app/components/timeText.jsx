import React, { useEffect, useState } from "react";

const TimeText = (item) => {
  const [timeText, setTimeText] = useState("");

  useEffect(() => {
    if (!item?.createdAt?.seconds) return;

    const updateTime = () => {
      const created = item.createdAt.seconds * 1000;
      const diff = Math.floor((Date.now() - created) / 1000);

      if (diff < 60) return setTimeText(`${diff} seconds ago`);
      const minutes = Math.floor(diff / 60);
      if (minutes < 60) return setTimeText(`${minutes} minutes ago`);
      const hours = Math.floor(minutes / 60);
      if (hours < 24) return setTimeText(`${hours} hours ago`);
      const days = Math.floor(hours / 24);
      setTimeText(`${days} days ago`);
    };

    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, [item]);

  return timeText;
};

export default TimeText;
