import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { mockApi } from "../services/api.js";

const Leaderboard = () => {
  const [activeTab, setActiveTab] = useState("global");
  const [globalBoard, setGlobalBoard] = useState([]);
  const [lastMatch, setLastMatch] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    mockApi.getLeaderboard().then((data) => {
      const uniquePlayers = data.reduce((acc, current) => {
        const x = acc.find((item) => item.username === current.username);
        if (!x) return acc.concat([current]);
        if (current.score > x.score) x.score = current.score; 
        return acc;
      }, []);

      const sorted = uniquePlayers.sort((a, b) => b.score - a.score);
      setGlobalBoard(sorted.slice(0, 10)); 
    });

    const last = localStorage.getItem("last_match_score");
    if (last) setLastMatch(JSON.parse(last));
  }, []);

  return (
    <div className="card card-center">
      <h2>Результаты и рейтинги</h2>

      <div className="tabs-row">
        <button className={`btn ${activeTab === "global" ? "btn-tab-active" : "btn-tab-inactive"}`} onClick={() => setActiveTab("global")}>Глобальный топ-10</button>
        <button className={`btn ${activeTab === "last" ? "btn-tab-active" : "btn-tab-inactive"}`} onClick={() => setActiveTab("last")}>Последний матч</button>
      </div>

      {activeTab === "global" ? (
        <table className="table-responsive">
          <thead>
            <tr>
              <th className="table-text-center">Место</th>
              <th>Игрок</th>
              <th className="table-text-center">Очки</th>
            </tr>
          </thead>
          <tbody>
            {globalBoard.map((row, index) => (
              <tr key={row.username} className="table-text-center">
                <td>{index + 1}</td>
                <td className="table-text-left">{row.username}</td>
                <td><b>{row.score}</b></td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="last-match-box">
          {lastMatch ? (
            <div>
              <h4>Ваш последний результат:</h4>
              <p className="score-highlight"><b>{lastMatch.score} очков</b></p>
              <p>Игрок: {lastMatch.username}</p>
            </div>
          ) : (
            <p>Вы еще не сыграли ни одного матча.</p>
          )}
        </div>
      )}
      <button className="btn btn-block" style={{ marginTop: '20px' }} onClick={() => navigate("/lobby")}>Вернуться в Лобби</button>
    </div>
  );
};

export default Leaderboard;