import React from 'react';

const Settings = ({
  mode, setMode,
  testLength, setTestLength,
  punctuation, setPunctuation,
  numbers, setNumbers,
  theme, setTheme,
  sounds, setSounds,
  highScores
}) => {
  return (
    <div className="settings">
      <select value={mode} onChange={e => setMode(e.target.value)}>
        <option value="words">Words</option>
        <option value="time">Time</option>
        <option value="quotes">Quotes</option>
        <option value="grok">Grok Mode</option>
      </select>
      <input
        type="number"
        value={testLength}
        onChange={e => setTestLength(parseInt(e.target.value))}
        placeholder="Length"
      />
      <label>
        Punctuation
        <input type="checkbox" checked={punctuation} onChange={e => setPunctuation(e.target.checked)} />
      </label>
      <label>
        Numbers
        <input type="checkbox" checked={numbers} onChange={e => setNumbers(e.target.checked)} />
      </label>
      <select value={theme} onChange={e => setTheme(e.target.value)}>
        <option value="dark">Dark</option>
        <option value="light">Light</option>
        <option value="grok">Grok</option>
      </select>
      <label>
        Sounds
        <input type="checkbox" checked={sounds} onChange={e => setSounds(e.target.checked)} />
      </label>
      <div className="high-scores">
        <h3>High Scores</h3>
        {Object.keys(highScores).map(m => (
          <div key={m}>{m}: {highScores[m].join(', ')}</div>
        ))}
      </div>
    </div>
  );
};

export default Settings;