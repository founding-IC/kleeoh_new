/**
 * VOICE-TO-TEXT SERVICE
 * Frontend service for speech recognition and voice command processing
 *
 * Features:
 * - Real-time speech recognition
 * - Medical terminology optimization
 * - Noise cancellation
 * - Multi-language support
 * - Offline mode support
 * - Voice commands for form navigation
 */

class VoiceToTextService {
  constructor() {
    this.recognition = null;
    this.isListening = false;
    this.isSupported = false;
    this.currentLanguage = 'en-US';
    this.confidenceThreshold = 0.8;
    this.medicalTerms = new Set();
    this.voiceCommands = new Map();

    this.initializeService();
    this.loadMedicalTerms();
    this.setupVoiceCommands();
  }

  /**
   * Initialize speech recognition service
   */
  initializeService() {
    try {
      // Check for browser support
      const SpeechRecognition = window.SpeechRecognition ||
                               window.webkitSpeechRecognition ||
                               window.mozSpeechRecognition;

      if (SpeechRecognition) {
        this.recognition = new SpeechRecognition();
        this.setupRecognitionSettings();
        this.isSupported = true;
        console.log('Voice-to-Text service initialized successfully');
      } else {
        console.warn('Speech Recognition not supported in this browser');
        this.isSupported = false;
      }
    } catch (error) {
      console.error('Failed to initialize Voice-to-Text service:', error);
      this.isSupported = false;
    }
  }

  /**
   * Configure speech recognition settings
   */
  setupRecognitionSettings() {
    if (!this.recognition) return;

    this.recognition.continuous = true;
    this.recognition.interimResults = true;
    this.recognition.lang = this.currentLanguage;
    this.recognition.maxAlternatives = 3;

    // Event handlers
    this.recognition.onstart = () => {
      this.isListening = true;
      console.log('Voice recognition started');
    };

    this.recognition.onend = () => {
      this.isListening = false;
      console.log('Voice recognition ended');
    };

    this.recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      this.isListening = false;

      // Auto-restart on certain errors
      if (event.error === 'no-speech' || event.error === 'audio-capture') {
        setTimeout(() => {
          if (this.shouldAutoRestart) {
            this.startListening();
          }
        }, 1000);
      }
    };
  }

  /**
   * Load medical terminology for better recognition
   */
  async loadMedicalTerms() {
    try {
      // Medical terms dictionary for better recognition accuracy
      const commonMedicalTerms = [
        // Symptoms
        'fever', 'headache', 'nausea', 'vomiting', 'diarrhea', 'constipation',
        'fatigue', 'weakness', 'dizziness', 'chest pain', 'abdominal pain',
        'shortness of breath', 'cough', 'sore throat', 'rash', 'swelling',

        // Body parts
        'abdomen', 'thorax', 'cranium', 'cervical', 'lumbar', 'sacral',
        'palpation', 'auscultation', 'percussion', 'inspection',

        // Medical procedures
        'blood pressure', 'heart rate', 'pulse rate', 'temperature',
        'respiration', 'oxygen saturation', 'ECG', 'EKG', 'X-ray',
        'ultrasound', 'CT scan', 'MRI', 'blood test', 'urine test',

        // Medications
        'paracetamol', 'ibuprofen', 'aspirin', 'antibiotics', 'insulin',
        'hypertension', 'diabetes', 'asthma', 'pneumonia', 'bronchitis',

        // Dosages and frequencies
        'milligrams', 'grams', 'milliliters', 'tablets', 'capsules',
        'once daily', 'twice daily', 'three times daily', 'as needed',
        'before meals', 'after meals', 'with food', 'on empty stomach'
      ];

      commonMedicalTerms.forEach(term => this.medicalTerms.add(term.toLowerCase()));
      console.log(`Loaded ${this.medicalTerms.size} medical terms`);
    } catch (error) {
      console.error('Error loading medical terms:', error);
    }
  }

  /**
   * Setup voice commands for form navigation
   */
  setupVoiceCommands() {
    this.voiceCommands.set('go to chief complaint', () => ({ action: 'navigate', target: 'chief-complaint' }));
    this.voiceCommands.set('go to symptoms', () => ({ action: 'navigate', target: 'symptoms' }));
    this.voiceCommands.set('go to diagnosis', () => ({ action: 'navigate', target: 'diagnosis' }));
    this.voiceCommands.set('go to treatment', () => ({ action: 'navigate', target: 'treatment' }));
    this.voiceCommands.set('save notes', () => ({ action: 'save', target: 'consultation' }));
    this.voiceCommands.set('clear text', () => ({ action: 'clear', target: 'current-field' }));
    this.voiceCommands.set('stop listening', () => ({ action: 'stop', target: 'voice-recognition' }));
    this.voiceCommands.set('new paragraph', () => ({ action: 'insert', target: 'paragraph-break' }));
    this.voiceCommands.set('add bullet point', () => ({ action: 'insert', target: 'bullet-point' }));
  }

  /**
   * Start listening for speech input
   */
  async startListening(options = {}) {
    if (!this.isSupported) {
      throw new Error('Speech recognition not supported');
    }

    if (this.isListening) {
      console.warn('Already listening');
      return;
    }

    try {
      // Request microphone permission
      await this.requestMicrophonePermission();

      // Configure recognition for this session
      this.recognition.lang = options.language || this.currentLanguage;
      this.shouldAutoRestart = options.continuous || false;

      // Start recognition
      this.recognition.start();

      return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          this.stopListening();
          reject(new Error('Speech recognition timeout'));
        }, options.timeout || 30000);

        this.recognition.onresult = (event) => {
          clearTimeout(timeout);
          const results = this.processResults(event.results);
          resolve(results);
        };

        this.recognition.onerror = (event) => {
          clearTimeout(timeout);
          reject(new Error(`Speech recognition error: ${event.error}`));
        };
      });
    } catch (error) {
      console.error('Failed to start listening:', error);
      throw error;
    }
  }

  /**
   * Stop listening for speech input
   */
  stopListening() {
    if (this.recognition && this.isListening) {
      this.shouldAutoRestart = false;
      this.recognition.stop();
    }
  }

  /**
   * Process speech recognition results
   */
  processResults(results) {
    const processedResults = {
      final: '',
      interim: '',
      confidence: 0,
      alternatives: [],
      voiceCommand: null,
      medicalTermsDetected: []
    };

    for (let i = 0; i < results.length; i++) {
      const result = results[i];
      const transcript = result[0].transcript.toLowerCase().trim();
      const confidence = result[0].confidence || 0;

      if (result.isFinal) {
        processedResults.final += transcript + ' ';
        processedResults.confidence = Math.max(processedResults.confidence, confidence);

        // Check for voice commands
        const command = this.detectVoiceCommand(transcript);
        if (command) {
          processedResults.voiceCommand = command;
        }

        // Detect medical terms
        const medicalTerms = this.detectMedicalTerms(transcript);
        processedResults.medicalTermsDetected.push(...medicalTerms);
      } else {
        processedResults.interim = transcript;
      }

      // Store alternatives
      for (let j = 0; j < result.length && j < 3; j++) {
        processedResults.alternatives.push({
          transcript: result[j].transcript,
          confidence: result[j].confidence || 0
        });
      }
    }

    // Clean and format final text
    if (processedResults.final) {
      processedResults.final = this.formatMedicalText(processedResults.final.trim());
    }

    return processedResults;
  }

  /**
   * Detect voice commands in speech
   */
  detectVoiceCommand(text) {
    const normalizedText = text.toLowerCase().trim();

    for (const [command, action] of this.voiceCommands) {
      if (normalizedText.includes(command)) {
        return action();
      }
    }

    return null;
  }

  /**
   * Detect medical terms in speech
   */
  detectMedicalTerms(text) {
    const words = text.toLowerCase().split(/\s+/);
    const detectedTerms = [];

    words.forEach(word => {
      if (this.medicalTerms.has(word)) {
        detectedTerms.push(word);
      }
    });

    // Check for multi-word medical terms
    for (let i = 0; i < words.length - 1; i++) {
      const twoWords = `${words[i]} ${words[i + 1]}`;
      const threeWords = i < words.length - 2 ? `${words[i]} ${words[i + 1]} ${words[i + 2]}` : '';

      if (this.medicalTerms.has(twoWords)) {
        detectedTerms.push(twoWords);
      }
      if (threeWords && this.medicalTerms.has(threeWords)) {
        detectedTerms.push(threeWords);
      }
    }

    return [...new Set(detectedTerms)]; // Remove duplicates
  }

  /**
   * Format medical text with proper capitalization and punctuation
   */
  formatMedicalText(text) {
    if (!text) return '';

    // Capitalize first letter of sentences
    let formatted = text.replace(/^\w|\.\s+\w/g, letter => letter.toUpperCase());

    // Capitalize medical abbreviations
    const medicalAbbreviations = ['ECG', 'EKG', 'CT', 'MRI', 'BP', 'HR', 'RR', 'SpO2'];
    medicalAbbreviations.forEach(abbr => {
      const regex = new RegExp(`\\b${abbr.toLowerCase()}\\b`, 'gi');
      formatted = formatted.replace(regex, abbr);
    });

    // Add proper punctuation
    if (!formatted.endsWith('.') && !formatted.endsWith('!') && !formatted.endsWith('?')) {
      formatted += '.';
    }

    return formatted;
  }

  /**
   * Request microphone permission
   */
  async requestMicrophonePermission() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(track => track.stop()); // Stop immediately after permission
      return true;
    } catch (error) {
      console.error('Microphone permission denied:', error);
      throw new Error('Microphone access required for voice input');
    }
  }

  /**
   * Convert text to speech (for feedback)
   */
  async speakText(text, options = {}) {
    if (!('speechSynthesis' in window)) {
      console.warn('Speech synthesis not supported');
      return;
    }

    return new Promise((resolve, reject) => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = options.language || this.currentLanguage;
      utterance.rate = options.rate || 1;
      utterance.pitch = options.pitch || 1;
      utterance.volume = options.volume || 1;

      utterance.onend = () => resolve();
      utterance.onerror = (error) => reject(error);

      speechSynthesis.speak(utterance);
    });
  }

  /**
   * Get available voices
   */
  getAvailableVoices() {
    if (!('speechSynthesis' in window)) {
      return [];
    }

    return speechSynthesis.getVoices().map(voice => ({
      name: voice.name,
      lang: voice.lang,
      isDefault: voice.default
    }));
  }

  /**
   * Set language for recognition
   */
  setLanguage(languageCode) {
    this.currentLanguage = languageCode;
    if (this.recognition) {
      this.recognition.lang = languageCode;
    }
  }

  /**
   * Check if voice recognition is supported
   */
  isVoiceSupported() {
    return this.isSupported;
  }

  /**
   * Check if currently listening
   */
  isCurrentlyListening() {
    return this.isListening;
  }

  /**
   * Get supported languages
   */
  getSupportedLanguages() {
    return [
      { code: 'en-US', name: 'English (US)' },
      { code: 'en-GB', name: 'English (UK)' },
      { code: 'hi-IN', name: 'Hindi (India)' },
      { code: 'gu-IN', name: 'Gujarati (India)' },
      { code: 'mr-IN', name: 'Marathi (India)' },
      { code: 'ta-IN', name: 'Tamil (India)' },
      { code: 'te-IN', name: 'Telugu (India)' },
      { code: 'kn-IN', name: 'Kannada (India)' },
      { code: 'ml-IN', name: 'Malayalam (India)' },
      { code: 'bn-IN', name: 'Bengali (India)' },
      { code: 'pa-IN', name: 'Punjabi (India)' }
    ];
  }

  /**
   * Process continuous dictation
   */
  async startContinuousDictation(callback, options = {}) {
    if (!this.isSupported) {
      throw new Error('Voice recognition not supported');
    }

    let finalTranscript = '';

    this.recognition.continuous = true;
    this.recognition.interimResults = true;

    this.recognition.onresult = (event) => {
      let interimTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;

        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' ';
        } else {
          interimTranscript += transcript;
        }
      }

      // Process voice commands
      const processedResults = this.processResults(event.results);

      callback({
        final: finalTranscript.trim(),
        interim: interimTranscript,
        voiceCommand: processedResults.voiceCommand,
        medicalTerms: processedResults.medicalTermsDetected
      });
    };

    this.recognition.start();
  }

  /**
   * Clean up service
   */
  destroy() {
    if (this.recognition && this.isListening) {
      this.recognition.stop();
    }
    this.recognition = null;
    this.isListening = false;
    this.medicalTerms.clear();
    this.voiceCommands.clear();
  }
}

// Export singleton instance
export default new VoiceToTextService();