import React from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip } from 'recharts';

const Stats = ({ stats, testStarted }) => {
  const wpmHistory = [{ time: 0, wpm: 0 }, { time: stats.time / 2, wpm: stats.wpm / 2 }, { time: stats.time, wpm: stats.wpm }];

  return (
    <div className="stats">
      <div>WPM: {stats.wpm}</div>
      <div>Accuracy: {stats.accuracy}%</div>
      <div>Errors: {stats.errors}</div>
      <div>Time: {stats.time.toFixed(1)}s</div>
      {testStarted && (
        <LineChart width={300} height={150} data={wpmHistory}>
          <Line type="monotone" dataKey="wpm" stroke="#58A6FF" />
          <XAxis dataKey="time" />
          <YAxis />
          <Tooltip />
        </LineChart>
      )}
    </div>
  );
};

export default Stats;