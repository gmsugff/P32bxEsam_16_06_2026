const defaultQuestions = [
  { id: "1", text: "Какой хук отвечает за эффекты в React?", category: "React", answers: ["useState", "useEffect", "useContext", "useReducer"], correct: "useEffect" },
  { id: "2", text: "Что делает метод .filter()?", category: "JavaScript", answers: ["Изменяет элементы", "Ищет первый", "Создает массив по условию", "Сворачивает массив"], correct: "Создает массив по условию" }
];

const defaultLeaderboard = [
  { username: "Alex_JS", score: 28 }, 
  { username: "admin", score: 25 }, 
  { username: "React_God", score: 22 }
];

const initializeStorage = () => {
  if (!localStorage.getItem("quiz_questions")) localStorage.setItem("quiz_questions", JSON.stringify(defaultQuestions));
  if (!localStorage.getItem("quiz_rooms")) localStorage.setItem("quiz_rooms", JSON.stringify([]));
  if (!localStorage.getItem("quiz_leaderboard")) localStorage.setItem("quiz_leaderboard", JSON.stringify(defaultLeaderboard));
};

initializeStorage();

const listeners = {};

export const mockSocket = {
  subscribe: (event, callback) => {
    if (!listeners[event]) listeners[event] = [];
    listeners[event].push(callback);
  },
  unsubscribe: (event, callback) => {
    if (!listeners[event]) return;
    listeners[event] = listeners[event].filter(cb => cb !== callback);
  },
  emit: (event, data) => {
    if (listeners[event]) listeners[event].forEach(cb => cb(data));
    localStorage.setItem(`event_${event}`, JSON.stringify({ data, ts: Date.now() }));
  }
};

window.addEventListener('storage', (e) => {
  if (e.key?.startsWith('event_')) {
    const eventName = e.key.replace('event_', '');
    try {
      const { data } = JSON.parse(e.newValue);
      listeners[eventName]?.forEach(cb => cb(data));
    } catch (err) {}
  }
});

export const mockApi = {
  getQuestions: () => Promise.resolve(JSON.parse(localStorage.getItem("quiz_questions")) || []),
  addQuestion: (q) => {
    const questions = JSON.parse(localStorage.getItem("quiz_questions")) || [];
    const newQ = { id: Date.now().toString(), ...q };
    questions.push(newQ);
    localStorage.setItem("quiz_questions", JSON.stringify(questions));
    return Promise.resolve(newQ);
  },
  deleteQuestion: (id) => {
    const questions = (JSON.parse(localStorage.getItem("quiz_questions")) || []).filter(q => q.id !== id);
    localStorage.setItem("quiz_questions", JSON.stringify(questions));
    return Promise.resolve();
  },
  getRooms: () => Promise.resolve(JSON.parse(localStorage.getItem("quiz_rooms")) || []),
  createRoom: (name, creator) => {
    const rooms = JSON.parse(localStorage.getItem("quiz_rooms")) || [];
    const room = { id: `r-${Date.now()}`, name, creator, players: [creator], maxPlayers: 2, status: "waiting" };
    rooms.push(room);
    localStorage.setItem("quiz_rooms", JSON.stringify(rooms));
    mockSocket.emit("rooms_updated", rooms);
    return Promise.resolve(room);
  },
  joinRoom: (id, user) => {
    const rooms = JSON.parse(localStorage.getItem("quiz_rooms")) || [];
    const room = rooms.find(r => r.id === id);
    if (room && !room.players.includes(user)) {
      room.players.push(user);
      localStorage.setItem("quiz_rooms", JSON.stringify(rooms));
      mockSocket.emit("rooms_updated", rooms);
      mockSocket.emit(`room_changed_${id}`, room);
    }
    return Promise.resolve(room);
  },
  leaveRoom: (id, user) => {
    const rooms = JSON.parse(localStorage.getItem("quiz_rooms")) || [];
    let updatedRooms = rooms.map(room => {
      if (room.id === id) room.players = room.players.filter(p => p !== user);
      return room;
    }).filter(room => room.players.length > 0);
    localStorage.setItem("quiz_rooms", JSON.stringify(updatedRooms));
    mockSocket.emit("rooms_updated", updatedRooms);
    mockSocket.emit(`room_changed_${id}`, null);
    return Promise.resolve();
  },
  startGame: (id) => {
    const rooms = JSON.parse(localStorage.getItem("quiz_rooms")) || [];
    const room = rooms.find(r => r.id === id);
    if (room) {
      room.status = "playing";
      localStorage.setItem("quiz_rooms", JSON.stringify(rooms));
      mockSocket.emit("rooms_updated", rooms);
      mockSocket.emit(`game_started_${id}`, room);
    }
    return Promise.resolve(room);
  },
  getLeaderboard: () => Promise.resolve(JSON.parse(localStorage.getItem("quiz_leaderboard")) || defaultLeaderboard),
  saveScore: (username, score) => {
    const board = JSON.parse(localStorage.getItem("quiz_leaderboard")) || [];
    const entry = board.find(u => u.username === username);
    if (entry) { if (score > entry.score) entry.score = score; } 
    else { board.push({ username, score }); }
    localStorage.setItem("quiz_leaderboard", JSON.stringify(board));
    localStorage.setItem("last_match_score", JSON.stringify({ username, score, date: new Date().toLocaleTimeString() }));
    return Promise.resolve();
  }
};