'use client';

import { useEffect, useState } from 'react';

const lines = [
  'Turn it up, let the evening glow',
  'Every street is a melody',
  'Sing it back so the whole town knows',
  'This one is yours, and it plays free'
];

export default function LyricDemo() {
  const [activeLine, setActiveLine] = useState(1);
  const [activeWord, setActiveWord] = useState(0);

  useEffect(() => {
    const line = setInterval(() => {
      setActiveWord(0);
      setActiveLine(current => (current + 1) % lines.length);
    }, 4600);

    return () => clearInterval(line);
  }, []);

  useEffect(() => {
    setActiveWord(0);
    const word = setInterval(() => {
      setActiveWord(current => {
        const count = lines[activeLine].split(' ').length;
        return current < count ? current + 1 : current;
      });
    }, 480);

    return () => clearInterval(word);
  }, [activeLine]);

  return (
    <div className="lyrics-lines" aria-label="Animated timed lyrics">
      {lines.map((line, lineIndex) => (
        <p
          key={line}
          className={lineIndex === activeLine ? 'active' : lineIndex < activeLine ? 'passed' : ''}
        >
          {line.split(' ').map((word, wordIndex) => (
            <span
              key={`${word}-${wordIndex}`}
              className={
                lineIndex === activeLine && wordIndex < activeWord
                  ? 'word sung'
                  : lineIndex === activeLine && wordIndex === activeWord
                    ? 'word singing'
                    : 'word'
              }
            >
              {word}
            </span>
          ))}
        </p>
      ))}
    </div>
  );
}
