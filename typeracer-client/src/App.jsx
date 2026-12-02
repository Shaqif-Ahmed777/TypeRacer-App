import { useEffect, useRef, useState } from "react";
import socket from "./socket";
const roomId = "room-1";



export default function App() {
  const inputRef = useRef(null);
  const [typed, setTyped] = useState("");
  //const prompt = "The quick brown fox jumps over the lazy dog";
  const prompt = "test";
  const [oppTyped, setOppTyped] = useState("");
  const [countdown, setCountdown] = useState(null);
  const [started, setStarted] = useState(false);
  const [wpm, setWpm] = useState(null);
  const [opponentWpm, setOpponentWpm] = useState(null); // opponent's WPM
  const [winner, setWinner] = useState(null);
  const [startTime, setStartTime] = useState(null);
  const [finished, setFinished] = useState(false);
  const [myId, setMyId] = useState(socket.id);
  const [raceEnd, setRaceEnd] = useState(false);
  useEffect(() => {
  socket.on("connect", () => {
    setMyId(socket.id);
    console.log("connect");
  });

  return () => {
    socket.off("connect");
  };
}, []);

  useEffect(() => {
    socket.on("countdown", (time) => setCountdown(time));
    socket.on("raceStart", () => {
      setStartTime(Date.now());
      setStarted(true);
      
      setCountdown(null);
      
      setTimeout(() => {
        if (inputRef.current) {
        console.log("Focused");
        inputRef.current.focus();
      }
      }, 10);
      
    });
    return () => {
      socket.off("countdown");
      socket.off("raceStart");
    }
  }, []);

  useEffect(() => {
  socket.on("playerFinished", ({ id, wpm: oppWpm }) => {
    if (id !== socket.id) {
      setOpponentWpm(oppWpm);
    }
  });

  return () => {
    socket.off("playerFinished");
  };
}, []);

  useEffect(() => {
  socket.emit("joinRoom", roomId);
  }, []);

  useEffect(() => {
  if (wpm !== null && opponentWpm !== null) {
    setRaceEnd(true);
    if (wpm > opponentWpm) {
      setWinner("you");
    } else if (wpm < opponentWpm) {
      setWinner("opponent");
    } else {
      setWinner("tie");
    }
  }
}, [wpm, opponentWpm]);
  
  
  useEffect(() => {
    socket.on("resetRace", () => {
      resetRace();
    });
  });

  useEffect(() => {
    socket.on("oppProgress", (data) => {
      setOppTyped(data);
    });
    return () => {
      socket.off("oppProgress");
    };
  }, []);

  useEffect(() => {
    socket.emit("progress", {roomId, typed});

    if (!finished && typed===prompt) {
      const finishTime = Date.now();
      const elapsed = (finishTime-startTime)/1000;
      const wpm = (typed.length/5)/(elapsed/60);
      socket.emit("finishRace", { roomId, wpm });
      setFinished(true);
      setWpm(wpm);
    }
  }, [typed]);

  return (
    <div>
      <h1>Type Racer</h1>
      <input
        disabled={!started||finished}
        ref={inputRef}
        type="text"
        value={typed}
        onChange={(e) => setTyped(e.target.value)}
        placeholder="Start typing..."
      />
      {countdown!==null&&<p>Race Starts in: {countdown}</p>}
      <p>You typed:</p>
      <TypingDisplay prompt={prompt} typed={typed}></TypingDisplay>
      <p>Opponent typed:</p>
      <TypingDisplay prompt={prompt} typed={oppTyped}></TypingDisplay>
      {raceEnd ? (<button onClick={() => socket.emit("resetRace", roomId)}>Reset Race</button>) : 
      (<button className="button" disabled={countdown !== null || started} onClick={() => socket.emit("startRace", roomId)}>Start Race</button>)
      }
      <p>Your WPM: {wpm}</p>
    {opponentWpm !== null ? (
      <>
        <p>Opponent WPM: {opponentWpm}</p>
        <p>
          {winner === "you" && "You won"}
          {winner === "opponent" && "Opponent won"}
          {winner === "tie" && "It's a tie"}
        </p>
      </>
    ) : (
      <p>Waiting for opponent to finish...</p>
    )}
    </div>
  );

  function resetRace() {
  setTyped("");
  setOppTyped("");
  setCountdown(null);
  setStarted(false);
  setWpm(null);
  setOpponentWpm(null);
  setWinner(null);
  setStartTime(null);
  setFinished(false);
  setRaceEnd(false);
}
}

function TypingDisplay({ prompt, typed }) {
  return (
  <p>
        {prompt.split("").map((char, i) => {
          const correct = typed[i] === char;
          const notTypedYet = i >= typed.length;
          let color = "red";

          if (correct) {
            color = "blue";
          } else if (notTypedYet) {
            color = "white";
          }

          return (
            <span key={i} style={{ color }}>
              {char}
            </span>
          );
        })}
      </p>
  );
}
