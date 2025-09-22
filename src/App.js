import React, { useState } from 'react';
import TypingArea from './components/TypingArea';
import Stats from './components/Stats';
import Settings from './components/Settings';
import ResultsModal from './components/ResultsModal';
import ChatBot from './components/ChatBot';

const commonWords = [
  'the', 'of', 'and', 'a', 'to', 'in', 'is', 'you', 'that', 'it', 'he', 'was', 'for', 'on', 'are', 'as', 'with', 'his', 'they', 'I',
  'at', 'be', 'this', 'have', 'from', 'or', 'one', 'had', 'by', 'word', 'but', 'not', 'what', 'all', 'were', 'we', 'when', 'your', 'can', 'said',
  'there', 'use', 'an', 'each', 'which', 'she', 'do', 'how', 'their', 'if', 'will', 'up', 'other', 'about', 'out', 'many', 'then', 'them', 'these', 'so',
  'some', 'her', 'would', 'make', 'like', 'him', 'into', 'time', 'has', 'look', 'two', 'more', 'write', 'go', 'see', 'number', 'no', 'way', 'could', 'people'
];

const grokWords = [
  'grok', 'xai', 'neuralink', 'tesla', 'mars', 'space', 'ai', 'robot', 'future', 'universe', 'truth', 'curious', 'explore', 'innovate', 'build',
  'engine', 'rocket', 'starship', 'cybertruck', 'autopilot', 'dojo', 'optimus', 'quantum', 'physics', 'simulation', 'meme', 'tweet', 'post', 'like', 'reply'
];

function App() {
  const [mode, setMode] = useState('words');
  const [testLength, setTestLength] = useState(25);
  const [punctuation, setPunctuation] = useState(false);
  const [numbers, setNumbers] = useState(false);
  const [theme, setTheme] = useState('dark');
  const [sounds, setSounds] = useState(true);
  const [testStarted, setTestStarted] = useState(false);
  const [testEnded, setTestEnded] = useState(false);
  const [stats, setStats] = useState({ wpm: 0, accuracy: 100, errors: 0, time: 0, cpm: 0, consistency: 0 });
  const [highScores, setHighScores] = useState(JSON.parse(localStorage.getItem('highScores')) || {});
  const [showChat, setShowChat] = useState(false);

  const startTest = () => {
    setTestStarted(true);
    setTestEnded(false);
  };

  const endTest = (newStats) => {
    setStats(newStats);
    setTestEnded(true);
    updateHighScores(newStats);
  };

  const updateHighScores = (newStats) => {
    const modeScores = highScores[mode] || [];
    const updated = [...modeScores, newStats.wpm].sort((a, b) => b - a).slice(0, 5);
    const newHighScores = { ...highScores, [mode]: updated };
    setHighScores(newHighScores);
    localStorage.setItem('highScores', JSON.stringify(newHighScores));
  };

  const restartTest = () => {
    setTestStarted(false);
    setTestEnded(false);
  };

  const getWordsList = () => {
    let list = mode === 'grok' ? grokWords : commonWords;
    if (punctuation) list = list.map(w => Math.random() > 0.7 ? w + '.' : w);
    if (numbers) list = list.map(w => Math.random() > 0.8 ? w + Math.floor(Math.random() * 10) : w);
    return list;
  };

  return (
    <div className={`app ${theme}`}>
      <h1>TypeKey</h1>
      <Settings
        mode={mode} setMode={setMode}
        testLength={testLength} setTestLength={setTestLength}
        punctuation={punctuation} setPunctuation={setPunctuation}
        numbers={numbers} setNumbers={setNumbers}
        theme={theme} setTheme={setTheme}
        sounds={sounds} setSounds={setSounds}
        highScores={highScores}
      />
      <TypingArea
        mode={mode}
        testLength={testLength}
        wordsList={getWordsList()}
        startTest={startTest}
        endTest={endTest}
        testStarted={testStarted}
        punctuation={punctuation}
        numbers={numbers}
        sounds={sounds}
        useAPI={mode === 'quotes'}
      />
      <Stats stats={stats} testStarted={testStarted} />
      {testEnded && (
        <ResultsModal
          stats={stats}
          restartTest={restartTest}
        />
      )}
      <button className="chat-toggle" onClick={() => setShowChat(!showChat)}>
        💬
      </button>
      {showChat && (
        <ChatBot
          apiKey={process.env.REACT_APP_OPENROUTER_API_KEY}
          onClose={() => setShowChat(false)}
        />
      )}
    </div>
  );
}

export default App;