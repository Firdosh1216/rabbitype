import { useMemo } from "react";
import "./background.css";

// const characters = [
//   "A", "S", "D", "F", "J", "K", "L",
//   "Q", "W", "E", "R", "T", "Y",
//   "Z", "X", "C", "V", "B", "N", "M",
//   "1", "2", "3", "4", "5", "6", "7", "8", "9", "0",
//   ";", ":", ".", ",", "?", "!", "@", "#", "$", "%",
//   "Tab", "Shift", "Ctrl", "Alt", "Enter", "Space"
// ];

const characters = [

  // Lowercase Letters
  "a","b","c","d","e","f","g","h","i","j","k","l","m",
  "n","o","p","q","r","s","t","u","v","w","x","y","z",

  // Uppercase Letters
  "A","B","C","D","E","F","G","H","I","J","K","L","M",
  "N","O","P","Q","R","S","T","U","V","W","X","Y","Z",

  // Numbers
  "0","1","2","3","4","5","6","7","8","9",

  // Basic Symbols
  "!","@","#","$","%","^","&","*",
  "(",")","-","_","=","+",

  // Brackets
  "[","]","{","}","<",">",

  // Slash & Backslash
  "/","\\","|",

  // Currency
  "₹","$","€","£","¥","¢",

  // Math Symbols
  "+","-","×","÷","=","≠","<",">","≤","≥","±",

  // Keyboard Keys
  "Tab",
  "Caps",
  "Shift",
  "Ctrl",
  "Alt",
  "Fn",
  "Esc",
  "Enter",
  "Space",
  "Insert",

  // Arrow Keys
  "↑",
  "↓",
  "←",
  "→",

  // Function Keys
  "F1",
  "F2",
  "F3",
  "F4",
  "F5",
  "F6",
  "F7",
  "F8",
  "F9",
  "F10",
  "F11",
  "F12",
];

export default function TypingBackground() {

  const particles = useMemo(() => {

    return Array.from({ length: 50 }, (_, index) => ({

      id: index,

      char:
        characters[
          Math.floor(Math.random() * characters.length)
        ],

      left: Math.random() * 100,

      delay: Math.random() * 10,

      duration: 8 + Math.random() * 10,

      size: 18 + Math.random() * 22,

      opacity: 0.05 + Math.random() * 0.12,

      rotate: Math.random() * 360

    }));

  }, []);

  return (

    <div className="typing-background">

      {particles.map((item) => (

        <span
          key={item.id}
          className="falling-char"
          style={{
            left: `${item.left}%`,
            animationDelay: `${item.delay}s`,
            animationDuration: `${item.duration}s`,
            fontSize: `${item.size}px`,
            opacity: item.opacity,
            transform: `rotate(${item.rotate}deg)`
          }}
        >
          {item.char}
        </span>

      ))}

    </div>

  );
}