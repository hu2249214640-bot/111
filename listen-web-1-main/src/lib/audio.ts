export const playWord = (word: string, rate: number = 1.0) => {
  if (!('speechSynthesis' in window)) return;
  const utterance = new SpeechSynthesisUtterance(word);
  
  utterance.lang = 'en-GB';
  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    const ukVoice = voices.find(v => v.lang === 'en-GB' && v.name.includes('Google') && v.name.includes('Female'))
                 || voices.find(v => v.lang === 'en-GB' && v.name.includes('Female'))
                 || voices.find(v => v.lang === 'en-GB');
    if (ukVoice) {
      utterance.voice = ukVoice;
    }
  }

  utterance.rate = rate; // Keep adjustable speed
  window.speechSynthesis.cancel(); // Stop current
  window.speechSynthesis.speak(utterance);
};

// Start fetching voices early
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.getVoices();
}
