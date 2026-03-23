import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Home,
  User,
  Activity,
  Music,
  CheckCircle2,
  XCircle,
  Zap,
  Trophy,
  Crown,
  Keyboard,
  Lock,
  Unlock,
  ChevronLeft,
  Layers,
  Waves,
  Clock,
  Delete,
  Sparkles,
  Key,
  MessageCircle,
  Heart,
  Star,
  Flame,
} from 'lucide-react';

// --- 音高与频率核心配置 ---
const FREQUENCIES = {
  C3: 130.81,
  'C#3': 138.59,
  D3: 146.83,
  'D#3': 155.56,
  E3: 164.81,
  F3: 174.61,
  'F#3': 185.0,
  G3: 196.0,
  'G#3': 207.65,
  A3: 220.0,
  'A#3': 233.08,
  B3: 246.94,
  C4: 261.63,
  'C#4': 277.18,
  D4: 293.66,
  'D#4': 311.13,
  E4: 329.63,
  F4: 349.23,
  'F#4': 369.99,
  G4: 392.0,
  'G#4': 415.3,
  A4: 440.0,
  'A#4': 466.16,
  B4: 493.88,
  C5: 523.25,
  'C#5': 554.37,
  D5: 587.33,
  'D#5': 622.25,
  E5: 659.25,
  F5: 698.46,
  'F#5': 739.99,
  G5: 783.99,
  'G#5': 830.61,
  A5: 880.0,
  'A#5': 932.33,
  B5: 987.77,
};

const NOTE_ORDER = Object.keys(FREQUENCIES);
const ALL_NOTES = NOTE_ORDER;
const NATURAL_NOTES = NOTE_ORDER.filter((n) => !n.includes('#'));
const PITCH_CLASSES = [
  'C',
  'C#',
  'D',
  'D#',
  'E',
  'F',
  'F#',
  'G',
  'G#',
  'A',
  'A#',
  'B',
];

const NATURAL_TRIADS = [
  ['C4', 'E4', 'G4'],
  ['D4', 'F4', 'A4'],
  ['E4', 'G4', 'B4'],
  ['F4', 'A4', 'C5'],
  ['G4', 'B4', 'D5'],
  ['A4', 'C5', 'E5'],
  ['B4', 'D5', 'F5'],
];
const NATURAL_TETRADS = [
  ['C4', 'E4', 'G4', 'B4'],
  ['D4', 'F4', 'A4', 'C5'],
  ['E4', 'G4', 'B4', 'D5'],
  ['F4', 'A4', 'C5', 'E5'],
  ['G4', 'B4', 'D5', 'F5'],
  ['A4', 'C5', 'E5', 'G5'],
  ['B4', 'D5', 'F5', 'A5'],
];

// 节奏分级题库 (保证每级至少4个混淆项)
const RHYTHM_PATTERNS = [
  // Level 1: 纯四分与二分音符
  { id: 1, level: 1, sequence: [1, 1, 1, 1], label: '♩ ♩ ♩ ♩' },
  { id: 2, level: 1, sequence: [2, 1, 1], label: '𝅗𝅥 ♩ ♩' },
  { id: 3, level: 1, sequence: [1, 2, 1], label: '♩ 𝅗𝅥 ♩' },
  { id: 4, level: 1, sequence: [1, 1, 2], label: '♩ ♩ 𝅗𝅥' },
  // Level 2: 加入少量八分音符
  { id: 5, level: 2, sequence: [0.5, 0.5, 1, 1, 1], label: '♫ ♩ ♩ ♩' },
  { id: 6, level: 2, sequence: [1, 0.5, 0.5, 1, 1], label: '♩ ♫ ♩ ♩' },
  { id: 7, level: 2, sequence: [1, 1, 0.5, 0.5, 1], label: '♩ ♩ ♫ ♩' },
  { id: 8, level: 2, sequence: [1, 1, 1, 0.5, 0.5], label: '♩ ♩ ♩ ♫' },
  // Level 3: 密集的八分音符组合
  { id: 9, level: 3, sequence: [0.5, 0.5, 0.5, 0.5, 1, 1], label: '♫ ♫ ♩ ♩' },
  { id: 10, level: 3, sequence: [1, 0.5, 0.5, 0.5, 0.5, 1], label: '♩ ♫ ♫ ♩' },
  { id: 11, level: 3, sequence: [0.5, 0.5, 1, 0.5, 0.5, 1], label: '♫ ♩ ♫ ♩' },
  { id: 12, level: 3, sequence: [1, 1, 0.5, 0.5, 0.5, 0.5], label: '♩ ♩ ♫ ♫' },
];

const COMPANIONS = [
  {
    id: 'c1',
    name: '贴心学伴',
    type: 'free',
    icon: Heart,
    color: 'text-pink-400',
    bgColor: 'bg-pink-500',
    desc: '温和、耐心，最适合新手入门的陪伴者',
    dialogues: {
      welcome: ['又是新的一天，我们开始吧！'],
      correct: ['太棒了！', '完全正确，继续保持！'],
      wrong: ['没关系，再听一遍找找感觉。'],
      streak_3: ['连续答对3题啦！你今天状态真好！'],
      wrong_3: ['遇到瓶颈了吗？点击右上角的键盘去按一按放松下吧！'],
      weakness: ['这个地方确实容易混淆，多练几次就会形成肌肉记忆的！'],
    },
  },
  {
    id: 'c2',
    name: '阳光奶狗',
    type: 'pro',
    icon: Flame,
    color: 'text-orange-400',
    bgColor: 'bg-orange-500',
    desc: '阳光、真诚、充满活力',
    dialogues: {
      welcome: ['开始练琴吧！'],
      correct: ['哇！你也太厉害了吧！'],
      wrong: ['没关系没关系！我第一次也听不出来。'],
      streak_3: ['今天开挂了？我要向你学习！'],
      wrong_3: ['要不要休息一下？点右上角弹弹琴放松下。'],
      weakness: ['咱们一起把它拿下！'],
    },
  },
];

export default function App() {
  // 核心路由与模式
  const [activeTab, setActiveTab] = useState('home');
  const [practiceMode, setPracticeMode] = useState('single');
  const [currentLevel, setCurrentLevel] = useState(1);
  const [melodyCategory, setMelodyCategory] = useState('pure');

  // 练习与积分状态
  const [playState, setPlayState] = useState('idle');
  const [feedback, setFeedback] = useState(null);
  const [streak, setStreak] = useState(0);
  const [score, setScore] = useState(0);

  // 题目与输入状态
  const [targetSingle, setTargetSingle] = useState('');
  const [targetChord, setTargetChord] = useState([]);
  const [chordInput, setChordInput] = useState([]);
  const [targetMelody, setTargetMelody] = useState([]);
  const [melodyInput, setMelodyInput] = useState([]);
  const [targetRhythm, setTargetRhythm] = useState({});
  const [rhythmOptions, setRhythmOptions] = useState([]);

  // AI 陪伴与气泡状态
  const [activeCompanionId, setActiveCompanionId] = useState('c1');
  const [companionMsg, setCompanionMsg] = useState('');
  const [isMsgVisible, setIsMsgVisible] = useState(false);
  const [wrongStreak, setWrongStreak] = useState(0);
  const [mistakeStats, setMistakeStats] = useState({});
  const msgTimeoutRef = useRef(null);

  // Gemini 大模型状态
  const [apiKey, setApiKey] = useState('');
  const [aiReport, setAiReport] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);

  // 音频引用管理 (实现强打断核心)
  const audioContextRef = useRef(null);
  const playTimersRef = useRef([]);
  const activeNodesRef = useRef([]);

  const initAudio = () => {
    if (!audioContextRef.current)
      audioContextRef.current = new (window.AudioContext ||
        window.webkitAudioContext)();
    if (audioContextRef.current.state === 'suspended')
      audioContextRef.current.resume();
    return audioContextRef.current;
  };

  const clearTimers = () => {
    playTimersRef.current.forEach(clearTimeout);
    playTimersRef.current = [];

    activeNodesRef.current.forEach(({ osc, gainNode }) => {
      try {
        osc.stop();
        osc.disconnect();
        gainNode.disconnect();
      } catch (e) {}
    });
    activeNodesRef.current = [];
  };

  const playAudioFreq = (
    frequency,
    startTimeOffset = 0,
    duration = 1.0,
    type = 'sine'
  ) => {
    const ctx = initAudio();
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = type;
    const startTime = ctx.currentTime + startTimeOffset;
    osc.frequency.setValueAtTime(frequency, startTime);

    gainNode.gain.setValueAtTime(0, startTime);
    if (type === 'triangle') {
      gainNode.gain.linearRampToValueAtTime(0.8, startTime + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + 0.15);
    } else {
      gainNode.gain.linearRampToValueAtTime(0.5, startTime + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    }

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration);

    activeNodesRef.current.push({ osc, gainNode });
  };

  const playSequenceWithReference = (targetPlayFn, delayAfterRef = 1.2) => {
    clearTimers();
    setPlayState('reference');
    playAudioFreq(FREQUENCIES['C4'], 0, 1.0);
    const t = setTimeout(() => {
      setPlayState('target');
      targetPlayFn();
    }, delayAfterRef * 1000);
    playTimersRef.current.push(t);
  };

  const playChord = (notes) => {
    playSequenceWithReference(() => {
      notes.forEach((note) => playAudioFreq(FREQUENCIES[note], 0, 2.0));
      const t = setTimeout(() => setPlayState('idle'), 1500);
      playTimersRef.current.push(t);
    });
  };

  const playMelody = (melodyArray) => {
    playSequenceWithReference(() => {
      let currentTimeOffset = 0;
      const BEAT_LENGTH = 0.6;
      melodyArray.forEach((item) => {
        playAudioFreq(
          FREQUENCIES[item.note],
          currentTimeOffset,
          item.duration * BEAT_LENGTH
        );
        currentTimeOffset += item.duration * BEAT_LENGTH;
      });
      const t = setTimeout(
        () => setPlayState('idle'),
        currentTimeOffset * 1000 + 400
      );
      playTimersRef.current.push(t);
    });
  };

  const playRhythm = (sequence) => {
    clearTimers();
    setPlayState('target');
    let currentTimeOffset = 0;
    const beatDuration = 0.5;
    sequence.forEach((beats) => {
      playAudioFreq(440, currentTimeOffset, 0.2, 'triangle');
      currentTimeOffset += beats * beatDuration;
    });
    const t = setTimeout(
      () => setPlayState('idle'),
      currentTimeOffset * 1000 + 400
    );
    playTimersRef.current.push(t);
  };

  const triggerCompanionMsg = (category) => {
    const comp = COMPANIONS.find((c) => c.id === activeCompanionId);
    if (!comp || !comp.dialogues[category]) return;
    const msgs = comp.dialogues[category];
    setCompanionMsg(msgs[Math.floor(Math.random() * msgs.length)]);
    setIsMsgVisible(true);
    if (msgTimeoutRef.current) clearTimeout(msgTimeoutRef.current);
    msgTimeoutRef.current = setTimeout(() => setIsMsgVisible(false), 4000);
  };

  const startPracticeMode = () => {
    setActiveTab('practice');
    setTimeout(() => triggerCompanionMsg('welcome'), 500);
  };

  const generateSingle = (level) => {
    let pool =
      level === 1
        ? ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4']
        : level === 2
        ? NATURAL_NOTES
        : ALL_NOTES;
    const note = pool[Math.floor(Math.random() * pool.length)];
    setTargetSingle(note);
    setFeedback(null);
    playSequenceWithReference(() => {
      playAudioFreq(FREQUENCIES[note]);
      const t = setTimeout(() => setPlayState('idle'), 1000);
      playTimersRef.current.push(t);
    });
  };

  const generateChord = (level) => {
    let notes = [];
    if (level === 1)
      notes = NATURAL_TRIADS[Math.floor(Math.random() * NATURAL_TRIADS.length)];
    else if (level === 2)
      notes =
        NATURAL_TETRADS[Math.floor(Math.random() * NATURAL_TETRADS.length)];
    else {
      const rootIdx = 12 + Math.floor(Math.random() * 12);
      const root = ALL_NOTES[rootIdx];
      const isMinor = Math.random() > 0.5;
      const thirdIdx = rootIdx + (isMinor ? 3 : 4);
      const fifthIdx = rootIdx + 7;
      if (level === 3) notes = [root, ALL_NOTES[thirdIdx], ALL_NOTES[fifthIdx]];
      else {
        const seventhIdx =
          rootIdx + (isMinor ? 10 : Math.random() > 0.5 ? 11 : 10);
        notes = [
          root,
          ALL_NOTES[thirdIdx],
          ALL_NOTES[fifthIdx],
          ALL_NOTES[seventhIdx],
        ];
      }
    }
    setTargetChord(notes);
    setChordInput([]);
    setFeedback(null);
    playChord(notes);
  };

  const generateMelody = (category, level) => {
    const melody = [];
    const pool = level === 3 ? ALL_NOTES : NATURAL_NOTES;
    if (category === 'pure') {
      const noteCount = level === 1 ? 8 : 12;
      for (let i = 0; i < noteCount; i++)
        melody.push({
          note: pool[Math.floor(Math.random() * pool.length)],
          duration: 1,
        });
    } else {
      let remainingBeats = 8;
      const durationOptions =
        level === 1
          ? [1, 2]
          : level === 2
          ? [0.5, 1, 1.5]
          : [0.25, 0.5, 0.75, 1];
      while (remainingBeats > 0) {
        let d =
          durationOptions[Math.floor(Math.random() * durationOptions.length)];
        if (d > remainingBeats) d = remainingBeats;
        melody.push({
          note: pool[Math.floor(Math.random() * pool.length)],
          duration: d,
        });
        remainingBeats -= d;
      }
    }
    setTargetMelody(melody);
    setMelodyInput([]);
    setFeedback(null);
    playMelody(melody);
  };

  const generateRhythm = (level) => {
    const levelPatterns = RHYTHM_PATTERNS.filter((p) => p.level === level);
    const target =
      levelPatterns[Math.floor(Math.random() * levelPatterns.length)];
    const others = levelPatterns
      .filter((p) => p.id !== target.id)
      .sort(() => 0.5 - Math.random())
      .slice(0, 3);
    const options = [target, ...others].sort(() => 0.5 - Math.random());
    setTargetRhythm(target);
    setRhythmOptions(options);
    setFeedback(null);
    playRhythm(target.sequence);
  };

  useEffect(() => {
    if (activeTab !== 'practice') {
      clearTimers();
      setPlayState('idle');
      setIsMsgVisible(false);
    }
  }, [activeTab]);

  const handleSuccess = (pointsMultiplier = 1) => {
    setFeedback('correct');
    setScore((prev) => prev + 10 * pointsMultiplier + streak * 2);
    setStreak((prev) => {
      const newStreak = prev + 1;
      if (newStreak === 3) triggerCompanionMsg('streak_3');
      else triggerCompanionMsg('correct');
      return newStreak;
    });
    setWrongStreak(0);
  };

  const handleFail = (targetId) => {
    setFeedback('wrong');
    setStreak(0);
    setWrongStreak((prev) => {
      const newVal = prev + 1;
      if (newVal === 3) triggerCompanionMsg('wrong_3');
      else {
        setMistakeStats((stats) => {
          const count = (stats[targetId] || 0) + 1;
          if (count >= 3) {
            triggerCompanionMsg('weakness');
            return { ...stats, [targetId]: 0 };
          }
          triggerCompanionMsg('wrong');
          return { ...stats, [targetId]: count };
        });
      }
      return newVal;
    });
    setTimeout(() => setFeedback(null), 1000);
  };

  const handleSingleGuess = (guessedNote) => {
    const actualBaseNote = targetSingle.replace(/[0-9]/g, '');
    if (guessedNote === actualBaseNote) {
      handleSuccess(1 * currentLevel);
      setTimeout(() => generateSingle(currentLevel), 1200);
    } else {
      handleFail(actualBaseNote);
    }
  };

  const toggleChordNote = (pitchClass) => {
    if (feedback === 'correct' || playState !== 'idle') return;
    setChordInput((prev) =>
      prev.includes(pitchClass)
        ? prev.filter((n) => n !== pitchClass)
        : [...prev, pitchClass]
    );
  };

  const submitChord = () => {
    const targetPitchClasses = [
      ...new Set(targetChord.map((n) => n.replace(/[0-9]/g, ''))),
    ].sort();
    const userSelected = [...chordInput].sort();
    if (targetPitchClasses.join(',') === userSelected.join(',')) {
      handleSuccess(1.5 * currentLevel);
      setTimeout(() => generateChord(currentLevel), 1500);
    } else {
      handleFail(targetPitchClasses.join(','));
    }
  };

  const handleMelodyClick = (note) => {
    if (
      feedback === 'correct' ||
      playState !== 'idle' ||
      melodyInput.length >= targetMelody.length
    )
      return;
    playAudioFreq(FREQUENCIES[note], 0, 0.5);
    const newInput = [...melodyInput, note];
    setMelodyInput(newInput);

    if (newInput.length === targetMelody.length) {
      const targetNoteArray = targetMelody.map((m) => m.note);
      if (newInput.join(',') === targetNoteArray.join(',')) {
        handleSuccess(2 * currentLevel);
        setTimeout(() => generateMelody(melodyCategory, currentLevel), 1500);
      } else {
        handleFail('melody_seq');
        setTimeout(() => {
          setFeedback(null);
          setMelodyInput([]);
        }, 1200);
      }
    }
  };

  const handleRhythmGuess = (id) => {
    if (id === targetRhythm.id) {
      handleSuccess(1.2 * currentLevel);
      setTimeout(() => generateRhythm(currentLevel), 1200);
    } else {
      handleFail('rhythm_' + id);
    }
  };

  // ================= Gemini API 调用逻辑 =================
  const fetchAIAnalysis = async () => {
    if (!apiKey) {
      setAiReport('请先输入您的 Gemini API Key。');
      return;
    }

    setIsAiLoading(true);
    setAiReport('');

    const modeName =
      practiceMode === 'single'
        ? '单音听辨'
        : practiceMode === 'chord'
        ? '和弦拆解'
        : practiceMode === 'melody'
        ? '旋律复刻'
        : '节奏感知';

    const prompt = `你是一个专业的音乐私教。我目前正在使用一款练耳软件学习音乐。
    我的当前学习状态如下：
    - 总积分：${score}分
    - 最高连对纪录：${streak}题
    - 最近常练模块：${modeName} (当前位于等级 ${currentLevel})
    
    请根据以上数据，用中文给我一段非常简短的、有洞察力的听力学习建议和鼓励。
    要求：语气要专业且亲切，字数控制在100字左右，不要输出Markdown格式。`;

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        }
      );

      const data = await response.json();
      if (data.error) {
        setAiReport(`调用错误: ${data.error.message}`);
      } else {
        const text = data.candidates[0].content.parts[0].text;
        setAiReport(text);
      }
    } catch (err) {
      setAiReport('网络请求失败，请检查您的网络连接或 API Key 是否正确。');
    }
    setIsAiLoading(false);
  };

  // ================= 路由组件 =================

  const renderHome = () => (
    <div className="flex flex-col h-full bg-gray-950 text-white p-6 pb-24 overflow-y-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">
            随时练
          </h1>
          <p className="text-gray-400 text-sm mt-1">强力打断·多维分级版</p>
        </div>
        <div className="flex items-center text-yellow-400 bg-gray-900 px-3 py-1 rounded-full border border-gray-800 shadow-md">
          <Trophy size={14} className="mr-1" />
          <span className="text-sm font-bold">{score}</span>
        </div>
      </div>
      <h3 className="text-lg font-bold mb-3">核心训练</h3>
      <div className="grid grid-cols-2 gap-4 mb-6">
        <button
          onClick={() => setActiveTab('level_single')}
          className="bg-gradient-to-br from-purple-900/60 to-indigo-900/60 rounded-2xl p-5 flex flex-col items-center justify-center border border-purple-500/30 hover:border-purple-500 active:scale-95 transition-all"
        >
          <div className="w-12 h-12 bg-purple-500/20 rounded-full flex items-center justify-center mb-3">
            <Music size={24} className="text-purple-300" />
          </div>
          <span className="font-bold text-gray-100">单音听辨</span>
          <span className="text-[10px] text-purple-300/70 mt-1">
            绝对音高捕捉
          </span>
        </button>
        <button
          onClick={() => setActiveTab('level_chord')}
          className="bg-gradient-to-br from-pink-900/60 to-rose-900/60 rounded-2xl p-5 flex flex-col items-center justify-center border border-pink-500/30 hover:border-pink-500 active:scale-95 transition-all"
        >
          <div className="w-12 h-12 bg-pink-500/20 rounded-full flex items-center justify-center mb-3">
            <Layers size={24} className="text-pink-300" />
          </div>
          <span className="font-bold text-gray-100">和弦听辨</span>
          <span className="text-[10px] text-pink-300/70 mt-1">
            色彩与组成音
          </span>
        </button>
        <button
          onClick={() => setActiveTab('melody_category')}
          className="bg-gradient-to-br from-blue-900/60 to-cyan-900/60 rounded-2xl p-5 flex flex-col items-center justify-center border border-blue-500/30 hover:border-blue-500 active:scale-95 transition-all"
        >
          <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center mb-3">
            <Waves size={24} className="text-blue-300" />
          </div>
          <span className="font-bold text-gray-100">旋律记忆</span>
          <span className="text-[10px] text-blue-300/70 mt-1">
            乐句复刻挑战
          </span>
        </button>
        <button
          onClick={() => setActiveTab('level_rhythm')}
          className="bg-gradient-to-br from-orange-900/60 to-amber-900/60 rounded-2xl p-5 flex flex-col items-center justify-center border border-orange-500/30 hover:border-orange-500 active:scale-95 transition-all"
        >
          <div className="w-12 h-12 bg-orange-500/20 rounded-full flex items-center justify-center mb-3">
            <Clock size={24} className="text-orange-300" />
          </div>
          <span className="font-bold text-gray-100">节奏感知</span>
          <span className="text-[10px] text-orange-300/70 mt-1">
            拍号与律动
          </span>
        </button>
      </div>

      <h3 className="text-lg font-bold mb-3">实用工具</h3>
      <button
        onClick={() => setActiveTab('piano')}
        className="w-full bg-neutral-900 rounded-2xl p-5 flex items-center border border-neutral-800 hover:bg-neutral-800 transition-colors"
      >
        <div className="w-12 h-12 bg-neutral-800 rounded-full flex items-center justify-center mr-4">
          <Keyboard size={24} className="text-gray-300" />
        </div>
        <div className="text-left">
          <span className="text-white block font-bold text-lg">
            钢琴听音面板
          </span>
          <span className="text-gray-500 text-sm">随时随地弹奏找音高</span>
        </div>
      </button>
    </div>
  );

  const renderMelodyCategory = () => (
    <div className="flex flex-col h-full bg-gray-950 text-white p-6 pb-24 overflow-y-auto">
      <div className="flex items-center mb-8">
        <button
          onClick={() => setActiveTab('home')}
          className="text-gray-400 hover:text-white mr-3 bg-gray-900 p-2 rounded-full"
        >
          <ChevronLeft size={20} />
        </button>
        <h2 className="text-xl font-bold flex-1">选择旋律模式</h2>
      </div>
      <div className="space-y-4">
        <button
          onClick={() => setActiveTab('level_melody_pure')}
          className="w-full bg-gradient-to-r from-blue-900/60 to-cyan-900/60 rounded-2xl p-6 flex flex-col items-start border border-blue-500/30 hover:border-blue-500 transition-colors"
        >
          <span className="text-xl text-blue-100 font-bold mb-2">纯音旋律</span>
          <span className="text-gray-400 text-sm text-left">
            所有音符时值相同，不受节奏干扰，专注于音高记忆训练。
          </span>
        </button>
        <button
          onClick={() => setActiveTab('level_melody_rhythm')}
          className="w-full bg-gradient-to-r from-orange-900/60 to-amber-900/60 rounded-2xl p-6 flex flex-col items-start border border-orange-500/30 hover:border-orange-500 transition-colors"
        >
          <span className="text-xl text-orange-100 font-bold mb-2">
            律动旋律
          </span>
          <span className="text-gray-400 text-sm text-left">
            结合长短不一的节奏律动，极度考验综合音乐追踪能力。
          </span>
        </button>
      </div>
    </div>
  );

  const renderLevelMelodyPure = () => (
    <div className="flex flex-col h-full bg-gray-950 text-white p-6 pb-24 overflow-y-auto">
      <div className="flex items-center mb-6">
        <button
          onClick={() => setActiveTab('melody_category')}
          className="text-gray-400 hover:text-white mr-3 bg-gray-900 p-2 rounded-full"
        >
          <ChevronLeft size={20} />
        </button>
        <h2 className="text-xl font-bold text-blue-300">纯音旋律难度</h2>
      </div>
      <div className="space-y-3">
        {[
          { l: 1, t: '难度一：两小节 (8个音)', d: 'C3-C5 纯自然音' },
          {
            l: 2,
            t: '难度二：三小节 (12个音)',
            d: 'C3-C5 纯自然音，考验记忆极限',
          },
          {
            l: 3,
            t: '难度三：变调三小节 (12个音)',
            d: 'C3-C5 包含所有升降变化音',
          },
        ].map((lvl) => (
          <button
            key={lvl.l}
            onClick={() => {
              setCurrentLevel(lvl.l);
              setPracticeMode('melody');
              setMelodyCategory('pure');
              startPracticeMode();
              generateMelody('pure', lvl.l);
            }}
            className="w-full bg-gray-900 rounded-xl p-4 flex items-center justify-between border border-gray-800 hover:border-blue-500 transition-colors text-left"
          >
            <div>
              <span className="text-gray-200 block font-bold">{lvl.t}</span>
              <span className="text-gray-500 text-xs">{lvl.d}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  const renderLevelMelodyRhythm = () => (
    <div className="flex flex-col h-full bg-gray-950 text-white p-6 pb-24 overflow-y-auto">
      <div className="flex items-center mb-6">
        <button
          onClick={() => setActiveTab('melody_category')}
          className="text-gray-400 hover:text-white mr-3 bg-gray-900 p-2 rounded-full"
        >
          <ChevronLeft size={20} />
        </button>
        <h2 className="text-xl font-bold text-orange-300">律动旋律难度</h2>
      </div>
      <div className="space-y-3">
        {[
          { l: 1, t: '难度一：基础律动', d: '仅含四分/二分音符，纯自然音' },
          { l: 2, t: '难度二：密集律动', d: '加入八分音符与附点，纯自然音' },
          { l: 3, t: '难度三：高阶切分', d: '加入十六分音符/切分音，含变化音' },
        ].map((lvl) => (
          <button
            key={lvl.l}
            onClick={() => {
              setCurrentLevel(lvl.l);
              setPracticeMode('melody');
              setMelodyCategory('rhythm');
              startPracticeMode();
              generateMelody('rhythm', lvl.l);
            }}
            className="w-full bg-gray-900 rounded-xl p-4 flex items-center justify-between border border-gray-800 hover:border-orange-500 transition-colors text-left"
          >
            <div>
              <span className="text-gray-200 block font-bold">{lvl.t}</span>
              <span className="text-gray-500 text-xs">{lvl.d}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  const renderLevelRhythm = () => (
    <div className="flex flex-col h-full bg-gray-950 text-white p-6 pb-24 overflow-y-auto">
      <div className="flex items-center mb-8">
        <button
          onClick={() => setActiveTab('home')}
          className="text-gray-400 hover:text-white mr-3 bg-gray-900 p-2 rounded-full"
        >
          <ChevronLeft size={20} />
        </button>
        <h2 className="text-xl font-bold flex-1">节奏感知</h2>
      </div>
      <div className="space-y-3">
        {[
          { l: 1, t: '等级一：基础节拍', d: '基础的四分与二分音符组合' },
          { l: 2, t: '等级二：加入八分', d: '包含跳跃的八分音符' },
          { l: 3, t: '等级三：密集与切分', d: '复杂组合，挑战神经反应' },
        ].map((lvl) => (
          <button
            key={lvl.l}
            onClick={() => {
              setCurrentLevel(lvl.l);
              setPracticeMode('rhythm');
              startPracticeMode();
              generateRhythm(lvl.l);
            }}
            className="w-full bg-gray-900 rounded-xl p-4 flex items-center justify-between border border-gray-800 hover:border-orange-500 transition-colors text-left"
          >
            <div>
              <span className="text-gray-200 block font-bold">{lvl.t}</span>
              <span className="text-gray-500 text-xs">{lvl.d}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  const renderLevelSingle = () => (
    <div className="flex flex-col h-full bg-gray-950 text-white p-6 pb-24 overflow-y-auto">
      <div className="flex items-center mb-8">
        <button
          onClick={() => setActiveTab('home')}
          className="text-gray-400 hover:text-white mr-3 bg-gray-900 p-2 rounded-full"
        >
          <ChevronLeft size={20} />
        </button>
        <h2 className="text-xl font-bold flex-1">单音听辨</h2>
      </div>
      <div className="space-y-3">
        {[
          { l: 1, t: '等级一：基础 C4 组', d: '仅含纯自然音' },
          { l: 2, t: '等级二：跨八度自然音', d: 'C3-B5 音区敏感度' },
          { l: 3, t: '等级三：十二平均律', d: '包含升降调整' },
        ].map((lvl) => (
          <button
            key={lvl.l}
            onClick={() => {
              setCurrentLevel(lvl.l);
              setPracticeMode('single');
              startPracticeMode();
              generateSingle(lvl.l);
            }}
            className="w-full bg-gray-900 rounded-xl p-4 flex items-center justify-between border border-gray-800 hover:border-purple-500 transition-colors text-left"
          >
            <div>
              <span className="text-gray-200 block font-bold">{lvl.t}</span>
              <span className="text-gray-500 text-xs">{lvl.d}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  const renderLevelChord = () => (
    <div className="flex flex-col h-full bg-gray-950 text-white p-6 pb-24 overflow-y-auto">
      <div className="flex items-center mb-8">
        <button
          onClick={() => setActiveTab('home')}
          className="text-gray-400 hover:text-white mr-3 bg-gray-900 p-2 rounded-full"
        >
          <ChevronLeft size={20} />
        </button>
        <h2 className="text-xl font-bold flex-1">和弦拆解听辨</h2>
      </div>
      <div className="space-y-3">
        {[
          { l: 1, t: '三音和弦 (纯自然音)', d: '基础三和弦，无需黑键' },
          { l: 2, t: '四音和弦 (纯自然音)', d: '七和弦结构' },
          { l: 3, t: '三音和弦 (含变化音)', d: '大/小三和弦' },
          { l: 4, t: '四音和弦 (含变化音)', d: '终极难度' },
        ].map((lvl) => (
          <button
            key={lvl.l}
            onClick={() => {
              setCurrentLevel(lvl.l);
              setPracticeMode('chord');
              startPracticeMode();
              generateChord(lvl.l);
            }}
            className="w-full bg-gray-900 rounded-xl p-4 flex items-center justify-between border border-gray-800 hover:border-pink-500 transition-colors text-left"
          >
            <div>
              <span className="text-gray-200 block font-bold">
                难度 {lvl.l}：{lvl.t}
              </span>
              <span className="text-gray-500 text-xs">{lvl.d}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  // === 彻底修复的钢琴面板（带有完整的引导文案） ===
  const renderPiano = () => {
    const WHITE_KEYS = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'];
    const HAS_BLACK_AFTER = ['C4', 'D4', 'F4', 'G4', 'A4'];

    // 如果是从练习界面跳转过来的，点返回就回到练习界面
    const handlePianoBack = () => {
      if (practiceMode !== 'single' && activeTab === 'piano') {
        // 为了避免逻辑复杂化，统一返回主页，您可以按需改回练习页
        setActiveTab('home');
      } else {
        setActiveTab('home');
      }
    };

    return (
      <div className="flex flex-col h-full bg-gray-950 text-white p-6 pb-24">
        <div className="flex justify-between items-center mb-8">
          <button
            onClick={handlePianoBack}
            className="text-gray-400 hover:text-white flex items-center"
          >
            <ChevronLeft size={16} className="mr-1" />
            返回
          </button>
          <h2 className="text-lg font-bold text-gray-200">自由听音</h2>
          <div className="w-10"></div>
        </div>
        <div className="flex-1 flex flex-col justify-center items-center">
          <div className="w-full max-w-[340px] bg-neutral-800 rounded-xl p-2 pb-3 shadow-[0_20px_50px_rgba(0,0,0,0.8)] border-t-[10px] border-t-red-900 border-x border-b border-neutral-900 mb-8">
            <div className="flex w-full h-40 relative bg-black rounded-b-md">
              {WHITE_KEYS.map((note, index) => {
                const isLast = note === 'C5';
                const blackNote = note.charAt(0) + '#' + note.charAt(1);
                const hasBlack = HAS_BLACK_AFTER.includes(note);
                return (
                  <div key={note} className="relative flex-1">
                    <button
                      onClick={() => playAudioFreq(FREQUENCIES[note])}
                      className={`w-full h-full bg-gradient-to-b from-white to-gray-200 active:from-gray-300 active:to-gray-400 border border-gray-400/50 shadow-[inset_0_-4px_4px_rgba(0,0,0,0.15)] z-0 flex items-end justify-center pb-2 transition-all duration-75 active:scale-[0.97] origin-top ${
                        index === 0 ? 'rounded-bl-md' : ''
                      } ${isLast ? 'rounded-br-md' : ''}`}
                    >
                      <span className="text-gray-400 text-[10px] font-bold pointer-events-none">
                        {note.replace('4', '').replace('5', '')}
                      </span>
                    </button>
                    {hasBlack && (
                      <button
                        onClick={() => playAudioFreq(FREQUENCIES[blackNote])}
                        className="absolute top-0 -right-1/4 w-1/2 h-[60%] bg-gradient-to-b from-gray-800 to-black active:from-black active:to-gray-800 rounded-b-sm shadow-[2px_4px_6px_rgba(0,0,0,0.7),inset_0_-2px_4px_rgba(255,255,255,0.15)] z-10 border border-black transition-all duration-75 active:scale-[0.97] origin-top"
                      ></button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 补充回被删减的提示文字，这让钢琴面板看起来更完整 */}
          <div className="text-center px-4">
            <h4 className="text-purple-400 font-bold mb-2">
              随时弹奏，寻找乐感
            </h4>
            <p className="text-gray-500 text-sm leading-relaxed">
              在听力练习卡壳时，可以随时来这里按一按。
              <br />
              尝试先按中央C (最左侧的按键)，再感受色彩差异。
            </p>
          </div>
        </div>
      </div>
    );
  };

  const renderProfile = () => (
    <div className="flex flex-col h-full bg-gray-950 text-white p-6 pb-24 overflow-y-auto">
      <div className="flex items-center space-x-4 mb-8">
        <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 p-1">
          <div className="w-full h-full bg-gray-900 rounded-full flex items-center justify-center">
            <User size={32} />
          </div>
        </div>
        <div>
          <h2 className="text-xl font-bold">音乐练习生</h2>
          <p className="text-gray-400 text-sm">
            当前积分：{score} · 连对：{streak}
          </p>
        </div>
      </div>

      <div className="mb-8">
        <h3 className="text-lg font-bold mb-3 flex items-center">
          <MessageCircle size={18} className="mr-2 text-pink-400" />{' '}
          选择你的陪伴私教
        </h3>
        <div className="space-y-3">
          {COMPANIONS.map((comp) => {
            const isLocked = comp.type === 'pro';
            const isActive = activeCompanionId === comp.id;
            const Icon = comp.icon;

            return (
              <button
                key={comp.id}
                onClick={() => !isLocked && setActiveCompanionId(comp.id)}
                className={`w-full rounded-xl p-3 flex items-center border transition-all ${
                  isActive
                    ? `bg-${comp.bgColor.replace(
                        'bg-',
                        ''
                      )}/10 border-${comp.color.replace('text-', '')} shadow-md`
                    : 'bg-gray-900 border-gray-800 hover:border-gray-700'
                } ${isLocked ? 'opacity-70' : ''}`}
              >
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center mr-4 ${comp.bgColor} bg-opacity-20`}
                >
                  <Icon size={24} className={comp.color} />
                </div>
                <div className="flex-1 text-left">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-100">{comp.name}</span>
                    {isLocked && <Lock size={14} className="text-gray-500" />}
                    {isActive && (
                      <CheckCircle2 size={16} className={comp.color} />
                    )}
                  </div>
                  <span className="text-xs text-gray-400 mt-1 block">
                    {comp.desc}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-gradient-to-br from-indigo-900 to-purple-900 rounded-2xl p-5 mb-6 border border-purple-500/50 shadow-[0_0_20px_rgba(168,85,247,0.2)]">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-white flex items-center">
            <Sparkles size={20} className="mr-2 text-yellow-300" /> 深度学习报告
            (Gemini)
          </h3>
          <span className="text-[10px] bg-purple-500/30 text-purple-200 px-2 py-1 rounded">
            Pro+
          </span>
        </div>

        <div className="relative mb-4">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Key size={14} className="text-purple-400" />
          </div>
          <input
            type="password"
            placeholder="输入您的 Gemini API Key"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            className="w-full bg-black/30 border border-purple-500/30 text-white text-sm rounded-xl focus:ring-purple-500 focus:border-purple-500 block pl-9 p-2.5 outline-none placeholder-purple-300/40"
          />
        </div>
        <button
          onClick={fetchAIAnalysis}
          disabled={isAiLoading || !apiKey}
          className="w-full bg-purple-600 hover:bg-purple-500 disabled:bg-purple-900 disabled:text-purple-400 text-white font-bold py-2.5 rounded-xl transition-colors flex items-center justify-center"
        >
          {isAiLoading ? (
            <span className="animate-pulse">AI 正在分析您的学习流...</span>
          ) : (
            '生成深度学习报告'
          )}
        </button>
        {aiReport && (
          <div className="mt-4 bg-black/40 rounded-xl p-4 border border-purple-500/20">
            <p className="text-sm text-purple-100 leading-relaxed whitespace-pre-wrap">
              {aiReport}
            </p>
          </div>
        )}
      </div>
    </div>
  );

  const renderPractice = () => {
    const isTargetPlaying = playState === 'target' || playState === 'reference';
    const mainIconColor =
      practiceMode === 'chord'
        ? 'text-pink-400'
        : practiceMode === 'melody'
        ? 'text-blue-400'
        : practiceMode === 'rhythm'
        ? 'text-orange-400'
        : 'text-purple-400';
    const glowColor =
      practiceMode === 'chord'
        ? 'rgba(244,114,182,0.6)'
        : practiceMode === 'melody'
        ? 'rgba(96,165,250,0.6)'
        : practiceMode === 'rhythm'
        ? 'rgba(251,146,60,0.6)'
        : 'rgba(168,85,247,0.6)';
    const activeCompData = COMPANIONS.find((c) => c.id === activeCompanionId);
    const CompIcon = activeCompData ? activeCompData.icon : Heart;

    const getBackTarget = () => {
      if (practiceMode === 'chord') return 'level_chord';
      if (practiceMode === 'melody')
        return melodyCategory === 'pure'
          ? 'level_melody_pure'
          : 'level_melody_rhythm';
      if (practiceMode === 'single') return 'level_single';
      if (practiceMode === 'rhythm') return 'level_rhythm';
      return 'home';
    };

    return (
      <div className="flex flex-col h-full bg-gray-950 text-white p-6 relative">
        <div
          className={`absolute top-20 right-4 z-50 max-w-[220px] flex flex-col items-end transition-all duration-500 ${
            isMsgVisible
              ? 'opacity-100 translate-x-0'
              : 'opacity-0 translate-x-8 pointer-events-none'
          }`}
        >
          <div className="bg-gray-100 text-gray-900 text-sm font-bold p-3 rounded-2xl rounded-tr-none shadow-[0_10px_30px_rgba(0,0,0,0.5)] mb-2 relative border-b-4 border-gray-300">
            {companionMsg}
            <div className="absolute -right-2 top-0 w-4 h-4 bg-gray-100 transform rotate-45"></div>
          </div>
          <div
            className={`w-12 h-12 rounded-full flex items-center justify-center border-2 border-white shadow-lg ${activeCompData?.bgColor}`}
          >
            <CompIcon size={24} className="text-white" />
          </div>
        </div>

        <div className="flex justify-between items-center mb-6">
          <button
            onClick={() => setActiveTab(getBackTarget())}
            className="text-gray-400 hover:text-white flex items-center"
          >
            <ChevronLeft size={16} /> 退回
          </button>

          <div className="text-xs font-bold text-gray-400">
            {practiceMode === 'chord'
              ? `和弦听辨 Lv.${currentLevel}`
              : practiceMode === 'melody'
              ? `旋律 ${
                  melodyCategory === 'pure' ? '纯音' : '律动'
                } Lv.${currentLevel}`
              : practiceMode === 'single'
              ? `单音听辨 Lv.${currentLevel}`
              : `节奏感知 Lv.${currentLevel}`}
          </div>

          <div className="flex items-center space-x-3">
            {/* --- 体验升级：在练习房里加了【直通钢琴面板】的快捷按钮！ --- */}
            <button
              onClick={() => setActiveTab('piano')}
              className="text-gray-400 hover:text-white"
              title="遇到瓶颈？去按按钢琴！"
            >
              <Keyboard size={18} />
            </button>
            <div className="text-sm font-bold flex items-center text-yellow-400">
              <Zap size={14} className="mr-1" /> {streak}
            </div>
          </div>
        </div>

        <div className="flex-none flex flex-col items-center justify-center relative h-36 mb-4">
          {feedback === 'correct' && (
            <div className="absolute top-0 flex flex-col items-center text-green-400 animate-bounce">
              <CheckCircle2 size={40} />
            </div>
          )}
          {feedback === 'wrong' && (
            <div className="absolute top-0 flex flex-col items-center text-red-400">
              <XCircle size={40} />
            </div>
          )}

          <button
            onClick={() => {
              if (practiceMode === 'single') {
                playSequenceWithReference(() => {
                  playAudioFreq(FREQUENCIES[targetSingle]);
                  setTimeout(() => setPlayState('idle'), 1000);
                });
              }
              if (practiceMode === 'chord') playChord(targetChord);
              if (practiceMode === 'melody') playMelody(targetMelody);
              if (practiceMode === 'rhythm') playRhythm(targetRhythm.sequence);
            }}
            className={`w-32 h-32 rounded-full flex flex-col items-center justify-center transition-all duration-300 ${
              isTargetPlaying
                ? `bg-gray-800 scale-105 shadow-[0_0_60px_${glowColor}] border-2 border-gray-600`
                : 'bg-gray-900 shadow-xl border border-gray-800'
            }`}
          >
            {practiceMode === 'rhythm' ? (
              <Clock
                size={36}
                className={
                  isTargetPlaying
                    ? mainIconColor + ' animate-pulse'
                    : 'text-gray-400'
                }
              />
            ) : practiceMode === 'chord' ? (
              <Layers
                size={36}
                className={
                  isTargetPlaying
                    ? mainIconColor + ' animate-pulse'
                    : 'text-gray-400'
                }
              />
            ) : practiceMode === 'melody' ? (
              <Waves
                size={36}
                className={
                  isTargetPlaying
                    ? mainIconColor + ' animate-pulse'
                    : 'text-gray-400'
                }
              />
            ) : (
              <Music
                size={36}
                className={
                  isTargetPlaying
                    ? mainIconColor + ' animate-pulse'
                    : 'text-gray-400'
                }
              />
            )}
            <div className="mt-2 font-bold tracking-widest text-xs">
              {playState === 'reference' ? (
                <span className="text-blue-300">基准音 C4</span>
              ) : playState === 'target' ? (
                <span className={mainIconColor}>听目标音...</span>
              ) : (
                <span className="text-gray-500">点击重听</span>
              )}
            </div>
          </button>
        </div>

        <div className="flex-1 flex flex-col justify-end pb-4">
          {practiceMode === 'single' && (
            <div className="grid grid-cols-4 gap-2">
              {(currentLevel === 3
                ? PITCH_CLASSES
                : PITCH_CLASSES.filter((n) => !n.includes('#'))
              ).map((note) => (
                <button
                  key={note}
                  onClick={() => handleSingleGuess(note)}
                  disabled={feedback === 'correct' || playState !== 'idle'}
                  className={`h-14 sm:h-16 rounded-xl text-lg sm:text-xl font-bold transition-all active:scale-90 ${
                    feedback === 'correct' &&
                    note === targetSingle.replace(/[0-9]/g, '')
                      ? 'bg-green-500 text-white border-none'
                      : feedback === 'wrong' &&
                        note !== targetSingle.replace(/[0-9]/g, '')
                      ? 'bg-gray-900 text-gray-600'
                      : note.includes('#')
                      ? 'bg-gray-800 text-orange-300 border border-gray-700'
                      : 'bg-gray-700 text-white'
                  }`}
                >
                  {note}
                </button>
              ))}
            </div>
          )}

          {practiceMode === 'chord' && (
            <>
              <div className="text-center mb-4 text-gray-400 text-sm">
                选出{' '}
                <span className="text-pink-400 font-bold">
                  {targetChord.length}
                </span>{' '}
                个组成音
                <div className="mt-2 flex justify-center space-x-2 h-8">
                  {chordInput.map((note) => (
                    <span
                      key={note}
                      className="bg-pink-900/50 text-pink-300 px-3 py-1 rounded-lg font-bold border border-pink-700"
                    >
                      {note}
                    </span>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-4 gap-2 mb-4">
                {PITCH_CLASSES.map((pc) => {
                  const isSelected = chordInput.includes(pc);
                  return (
                    <button
                      key={pc}
                      onClick={() => toggleChordNote(pc)}
                      disabled={feedback === 'correct' || playState !== 'idle'}
                      className={`h-12 rounded-lg font-bold transition-all active:scale-95 ${
                        isSelected
                          ? 'bg-pink-600 text-white shadow-[0_0_15px_rgba(244,114,182,0.4)]'
                          : pc.includes('#')
                          ? 'bg-gray-800 text-orange-300 border border-gray-700'
                          : 'bg-gray-700 text-white border border-gray-600'
                      }`}
                    >
                      {pc}
                    </button>
                  );
                })}
              </div>
              <button
                onClick={submitChord}
                disabled={chordInput.length === 0 || playState !== 'idle'}
                className="w-full bg-green-600 disabled:bg-gray-800 disabled:text-gray-600 text-white font-bold py-4 rounded-xl active:scale-95 transition-all"
              >
                确认提交
              </button>
            </>
          )}

          {practiceMode === 'melody' && (
            <div className="flex-1 flex flex-col justify-end">
              <div className="flex flex-wrap justify-center gap-2 mb-4 bg-gray-900 p-4 rounded-xl border border-gray-800 min-h-[75px]">
                {Array.from({ length: targetMelody.length }).map((_, idx) => (
                  <div
                    key={idx}
                    className={`w-9 h-9 sm:w-11 sm:h-11 rounded-lg flex items-center justify-center text-xs font-bold border-2 ${
                      melodyInput[idx]
                        ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                        : 'bg-gray-950 border-gray-700 text-gray-600'
                    }`}
                  >
                    {melodyInput[idx]
                      ? melodyInput[idx].replace(/[0-9]/g, '')
                      : '?'}
                  </div>
                ))}
              </div>
              <div className="bg-gray-900/50 p-3 rounded-xl border border-gray-800">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs text-gray-400">
                    选择音高进行复刻：
                  </span>
                  <button
                    onClick={() => setMelodyInput((prev) => prev.slice(0, -1))}
                    disabled={melodyInput.length === 0}
                    className="text-red-400 flex items-center text-xs bg-red-900/30 px-2 py-1 rounded"
                  >
                    <Delete size={14} className="mr-1" /> 撤销
                  </button>
                </div>
                <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1 pb-1">
                  {[5, 4, 3].map((octave) => (
                    <div
                      key={octave}
                      className="flex bg-gray-950 p-1 rounded-lg"
                    >
                      <div className="w-8 flex items-center justify-center text-[10px] text-gray-500 font-bold bg-gray-900 rounded-l mr-1">
                        C{octave}
                      </div>
                      <div className="flex-1 flex space-x-1 overflow-x-auto pb-1">
                        {PITCH_CLASSES.map((pc) => {
                          const fullNote = `${pc}${octave}`;
                          const isAccidental = pc.includes('#');
                          if (currentLevel < 3 && isAccidental) return null;
                          return (
                            <button
                              key={fullNote}
                              onClick={() => handleMelodyClick(fullNote)}
                              disabled={
                                feedback === 'correct' || playState !== 'idle'
                              }
                              className={`flex-none w-10 h-10 rounded text-xs font-bold active:scale-90 transition-transform ${
                                isAccidental
                                  ? 'bg-gray-800 text-orange-300'
                                  : 'bg-gray-700 text-white'
                              }`}
                            >
                              {pc}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {practiceMode === 'rhythm' && (
            <div className="space-y-3">
              {rhythmOptions.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => handleRhythmGuess(opt.id)}
                  disabled={feedback === 'correct' || playState !== 'idle'}
                  className={`w-full h-16 rounded-xl text-2xl tracking-[0.3em] font-bold flex items-center justify-center transition-all active:scale-95 ${
                    feedback === 'correct' && opt.id === targetRhythm.id
                      ? 'bg-green-500 text-white'
                      : feedback === 'wrong' && opt.id !== targetRhythm.id
                      ? 'bg-gray-900 text-gray-700'
                      : 'bg-gray-800 hover:bg-gray-700 border border-gray-700'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full h-screen max-w-md mx-auto bg-gray-950 relative overflow-hidden shadow-2xl sm:rounded-3xl sm:h-[850px] sm:my-10 border-gray-800 sm:border-8">
      <div className="h-[calc(100%-4rem)]">
        {activeTab === 'home' && renderHome()}
        {activeTab === 'melody_category' && renderMelodyCategory()}
        {activeTab === 'level_single' && renderLevelSingle()}
        {activeTab === 'level_chord' && renderLevelChord()}
        {activeTab === 'level_melody_pure' && renderLevelMelodyPure()}
        {activeTab === 'level_melody_rhythm' && renderLevelMelodyRhythm()}
        {activeTab === 'level_rhythm' && renderLevelRhythm()}
        {activeTab === 'practice' && renderPractice()}
        {activeTab === 'piano' && renderPiano()}
        {activeTab === 'profile' && renderProfile()}
      </div>

      {(activeTab === 'home' || activeTab === 'profile') && (
        <div className="absolute bottom-0 w-full h-20 bg-gray-950/90 backdrop-blur-md border-t border-gray-900 flex justify-around items-center px-6 pb-4 z-50">
          <button
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center space-y-1 ${
              activeTab === 'home' ? 'text-purple-400' : 'text-gray-500'
            }`}
          >
            <Home size={24} />
            <span className="text-[10px] font-medium">首页</span>
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex flex-col items-center space-y-1 ${
              activeTab === 'profile' ? 'text-purple-400' : 'text-gray-500'
            }`}
          >
            <User size={24} />
            <span className="text-[10px] font-medium">我的</span>
          </button>
        </div>
      )}
    </div>
  );
}
