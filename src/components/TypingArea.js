import React, { useState, useEffect, useRef } from 'react';

const TypingArea = ({ mode, testLength, wordsList, startTest, endTest, testStarted, punctuation, numbers, sounds, useAPI }) => {
  const [testContent, setTestContent] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [inputValue, setInputValue] = useState('');
  const [startTime, setStartTime] = useState(null);
  const [errors, setErrors] = useState(0);
  const [timer, setTimer] = useState(testLength);
  const [wordTimes, setWordTimes] = useState([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const typeSound = useRef(new Audio('https://freesound.org/data/previews/256/256549_4772965-lq.mp3'));
  const errorSound = useRef(new Audio('https://freesound.org/data/previews/411/411551_5121236-lq.mp3'));

  const fallbackQuotes = [
    "The rhythms of typing favor short, concise sentences, sentences with oral form.",
    "I place my fingers upon these keys typing 2,000 dreams per minute.",
    "I started out typing and filing and answering the phones for a little nine-person firm.",
    "Practice typing great quotes from great books and stimulate your mind.",
    "Learn to type faster as you apply the technique taught in our free touch typing lessons.",
    "Life has a way of testing a person's will, either by having nothing happen at all or by having everything happen at once.",
    "The test of good manners is to be patient with the bad ones.",
    "Its peace must be planted upon the tested foundations of political liberty.",
    "Communication is a skill that you can learn. It's like riding a bicycle or typing.",
    "That isn't writing at all, it's typing.",
    "To shoot a gun proficiently, including speed shooting, is much less of a skill than typing.",
    "I loved tests because it was another form of competing, a healthy competition.",
    "Typing a three-page story, when they have to spend minutes hunting for every letter, can take forever.",
    "Follow your dreams and never give up.",
    "Success is not final, failure is not fatal: It is the courage to continue that counts.",
    "Believe you can and you're halfway there.",
    "The only way to do great work is to love what you do.",
    "Don't watch the clock; do what it does. Keep going.",
    "You miss 100% of the shots you don't take.",
    "The future belongs to those who believe in the beauty of their dreams.",
    "It always seems impossible until it's done.",
    "Act as if what you do makes a difference. It does.",
    "Keep your face always toward the sunshine—and shadows will fall behind you."
  ];

  useEffect(() => {
    generateTest();
    inputRef.current.focus();
  }, [mode, testLength, punctuation, numbers, useAPI]);

  useEffect(() => {
    if (testStarted && mode === 'time' && timer > 0) {
      const interval = setInterval(() => setTimer(t => t - 1), 1000);
      return () => clearInterval(interval);
    }
    if (timer === 0 && mode === 'time') {
      handleEndTest();
    }
  }, [testStarted, timer, mode]);

  const fetchRandomQuote = async () => {
    try {
      const response = await fetch('https://api.quotable.io/random?tags=technology,society&maxLength=150');
      if (!response.ok) throw new Error('API failed');
      const data = await response.json();
      return data.content;
    } catch (error) {
      console.warn('API fetch failed, using fallback:', error);
      return fallbackQuotes[Math.floor(Math.random() * fallbackQuotes.length)];
    }
  };

  const generateTest = async () => {
    setLoading(true);
    let content = [];
    if (mode === 'quotes' || useAPI) {
      for (let i = 0; i < testLength; i++) {
        const quote = await fetchRandomQuote();
        let processed = quote;
        if (mode === 'grok') {
          processed = `Grok this: ${quote}`;
        }
        if (punctuation) processed += '.';
        if (numbers) processed += ` ${Math.floor(Math.random() * 100)}`;
        content.push(processed);
      }
    } else {
      const list = wordsList;
      const count = mode === 'time' ? 200 : testLength;
      for (let i = 0; i < count; i++) {
        let word = list[Math.floor(Math.random() * list.length)];
        if (punctuation && Math.random() > 0.7) word += '.';
        if (numbers && Math.random() > 0.8) word += Math.floor(Math.random() * 10);
        content.push(word);
      }
    }
    setTestContent(content);
    setCurrentIndex(0);
    setInputValue('');
    setErrors(0);
    setStartTime(null);
    setTimer(testLength);
    setWordTimes([]);
    setLoading(false);
  };

  const handleInput = (e) => {
    const value = e.target.value.trimStart();
    setInputValue(value);
    if (!startTime) {
      setStartTime(Date.now());
      startTest();
    }

    const current = testContent[currentIndex];
    if (value === current + ' ') {
      if (sounds) typeSound.current.play();
      const wordTime = (Date.now() - (wordTimes[wordTimes.length - 1] || startTime)) / 1000;
      setWordTimes([...wordTimes, Date.now()]);
      setInputValue('');
      setCurrentIndex(currentIndex + 1);
      if (currentIndex + 1 >= testLength && mode !== 'time') {
        handleEndTest();
      }
    } else if (value.length > current.length || !current.startsWith(value.trim())) {
      setErrors(errors + 1);
      if (sounds) errorSound.current.play();
    }
  };

  const handleEndTest = () => {
    const elapsed = (Date.now() - startTime) / 1000;
    const typedWords = currentIndex;
    const wpm = Math.round((typedWords / elapsed) * 60) || 0;
    const totalChars = testContent.slice(0, typedWords).join(' ').length;
    const cpm = Math.round((totalChars / elapsed) * 60) || 0;
    const accuracy = Math.round(((typedWords * currentIndex - errors) / (typedWords * currentIndex)) * 100) || 100;
    const consistency = calculateConsistency(wordTimes);
    endTest({ wpm, accuracy, errors, time: elapsed, cpm, consistency });
  };

  const calculateConsistency = (times) => {
    if (times.length < 2) return 100;
    const diffs = times.slice(1).map((t, i) => (t - times[i]) / 1000);
    const avg = diffs.reduce((a, b) => a + b, 0) / diffs.length;
    const variance = diffs.reduce((a, b) => a + Math.pow(b - avg, 2), 0) / diffs.length;
    return Math.round(100 - Math.sqrt(variance) * 10);
  };

  const displayContent = () => {
    if (loading) {
      return <div className="loading">Fetching fresh content... <span className="spinner">⏳</span></div>;
    }
    return testContent.map((item, i) => {
      if (i < currentIndex) return <span key={i} className="correct">{item} </span>;
      if (i === currentIndex) {
        const typed = inputValue.trim();
        const match = item.slice(0, typed.length);
        const rest = item.slice(typed.length);
        const isMatch = typed === match;
        return (
          <span key={i}>
            <span className={isMatch ? 'correct' : 'incorrect'}>{match}</span>
            <span className="current-word">{rest}</span>
          </span>
        );
      }
      return <span key={i}>{item} </span>;
    });
  };

  return (
    <div className="typing-area">
      <div className="words">{displayContent()}</div>
      <input
        ref={inputRef}
        type="text"
        value={inputValue}
        onChange={handleInput}
        placeholder={loading ? "Loading new sentences..." : "Start typing..."}
        disabled={testEnded || (mode === 'time' && timer === 0) || loading}
      />
      {mode === 'time' && <div className="timer">Time left: {timer}s</div>}
    </div>
  );
};

export default TypingArea;