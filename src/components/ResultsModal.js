import React from 'react';

const ResultsModal = ({ stats, restartTest }) => {
  return (
    <div className="modal">
      <div className="modal-content" style={{ animation: 'slideUp 0.5s ease-out' }}>
        <h2>Well Done!</h2>
        <p>WPM: {stats.wpm}</p>
        <p>Accuracy: {stats.accuracy}%</p>
        <p>Errors: {stats.errors}</p>
        <p>Time: {stats.time.toFixed(1)}s</p>
        <p>CPM: {stats.cpm}</p>
        <p>Consistency: {stats.consistency}%</p>
        <button onClick={restartTest}>Restart</button>
      </div>
    </div>
  );
};

export default ResultsModal;