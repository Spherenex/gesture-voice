// import React, { useState, useEffect, useRef } from 'react';
// import { initializeApp } from 'firebase/app';
// import { getDatabase, ref, onValue, set } from 'firebase/database';

// const GestureDashboard = () => {
//   const [flexValue, setFlexValue] = useState(null);
//   const [gesture, setGesture] = useState('');
//   const [message, setMessage] = useState('');
//   const [reply, setReply] = useState('');
//   const [sensorData, setSensorData] = useState({
//     hr: null,
//     spo2: null,
//     bp: null,
//     temp: null,
//     humidity: null,
//     angle: null
//   });
//   const [isConnected, setIsConnected] = useState(false);
//   const [lastSpoken, setLastSpoken] = useState('');
//   const [lastGesture, setLastGesture] = useState('');
//   const [dataPath, setDataPath] = useState('Flex_History');
//   const databaseRef = useRef(null);

//   // Historical data tracking (last 5 values)
//   const [sensorHistory, setSensorHistory] = useState({
//     hr: [],
//     spo2: [],
//     bp: [],
//     temp: [],
//     humidity: [],
//     angle: []
//   });
//   const [gestureHistory, setGestureHistory] = useState([]);

//   // Emotion prediction state
//   const [emotionState, setEmotionState] = useState({
//     level: 'Normal',
//     score: 0,
//     suggestions: []
//   });

//   // Firebase configuration
//   const firebaseConfig = {
//     databaseURL: "https://self-balancing-7a9fe-default-rtdb.firebaseio.com/"
//   };

//   // Gesture mapping with improved error handling
//   const getGesture = (value) => {
//     if (value === null || value === undefined || isNaN(value)) {
//       console.warn('Invalid gesture value:', value);
//       return 'No Signal';
//     }

//     const gestureMap = {
//       0: 'Angry',
//       1: 'Stop',
//       2: 'Peace or Happy',
//       4: 'Good',
//       5: 'Hungry',
//       6: 'Okay or Fine'
//     };

//     const gesture = gestureMap[value];
//     if (!gesture) {
//       console.warn('Unknown gesture value:', value);
//       return 'Unknown';
//     }

//     return gesture;
//   };

//   // Get full sentence for gesture
//   const getSentenceForGesture = (gestureName) => {
//     const sentences = {
//       'Angry': 'I am feeling very angry right now!',
//       'Stop': 'Please stop! I need you to stop.',
//       'Peace or Happy': 'I am feeling peaceful and happy!',
//       'Good': 'Everything is good! That looks great!',
//       'Hungry': 'I am feeling hungry! Time to eat something.',
//       'Okay or Fine': 'Everything is okay! I am doing fine.',
//       'No Signal': 'No signal detected from the device.'
//     };
//     return sentences[gestureName] || gestureName;
//   };

//   // Text-to-speech function
//   const speakText = (text) => {
//     if ('speechSynthesis' in window) {
//       window.speechSynthesis.cancel();

//       console.log('=== SPEAKING ===:', text);

//       const utterance = new SpeechSynthesisUtterance(text);
//       utterance.rate = 1.0;
//       utterance.pitch = 1.0;
//       utterance.volume = 1.0;

//       utterance.onstart = () => {
//         console.log('Speech started:', text);
//       };

//       utterance.onend = () => {
//         console.log('Speech ended');
//       };

//       window.speechSynthesis.speak(utterance);
//       setLastSpoken(text);
//     } else {
//       console.log('Speech synthesis not supported');
//     }
//   };

//   // Update historical data (keep last 5 values)
//   const updateHistory = (newSensorData, newGesture) => {
//     setSensorHistory(prev => ({
//       hr: [...prev.hr.slice(-4), newSensorData.hr].filter(v => v !== null),
//       spo2: [...prev.spo2.slice(-4), newSensorData.spo2].filter(v => v !== null),
//       bp: [...prev.bp.slice(-4), newSensorData.bp].filter(v => v !== null && v !== ''),
//       temp: [...prev.temp.slice(-4), newSensorData.temp].filter(v => v !== null),
//       humidity: [...prev.humidity.slice(-4), newSensorData.humidity].filter(v => v !== null),
//       angle: [...prev.angle.slice(-4), newSensorData.angle].filter(v => v !== null)
//     }));

//     if (newGesture && newGesture !== 'Unknown' && newGesture !== 'No Signal') {
//       setGestureHistory(prev => [...prev.slice(-4), newGesture]);
//     }
//   };

//   // Analyze emotion state based on historical data
//   const analyzeEmotionState = (history, gestures) => {
//     console.log('=== EMOTION ANALYSIS ===');
//     console.log('Sensor History:', history);
//     console.log('Gesture History:', gestures);

//     let score = 0;
//     const suggestions = [];

//     // Analyze Heart Rate
//     if (history.hr.length > 0) {
//       const avgHR = history.hr.reduce((a, b) => a + b, 0) / history.hr.length;
//       const hrTrend = history.hr.length > 1 ? history.hr[history.hr.length - 1] - history.hr[0] : 0;

//       console.log('Average HR:', avgHR, 'Trend:', hrTrend);

//       if (avgHR > 100) {
//         score += 30;
//         suggestions.push('⚠️ Elevated heart rate detected. Practice deep breathing exercises.');
//       } else if (avgHR > 85) {
//         score += 15;
//         suggestions.push('💓 Heart rate slightly elevated. Consider relaxation techniques.');
//       }

//       if (hrTrend > 15) {
//         score += 10;
//         suggestions.push('📈 Heart rate increasing rapidly. Take a moment to calm down.');
//       }
//     }

//     // Analyze Blood Oxygen (SPO2)
//     if (history.spo2.length > 0) {
//       const avgSPO2 = history.spo2.reduce((a, b) => a + b, 0) / history.spo2.length;
//       console.log('Average SPO2:', avgSPO2);

//       if (avgSPO2 < 95) {
//         score += 20;
//         suggestions.push('🫁 Low blood oxygen. Ensure proper breathing and ventilation.');
//       }
//     }

//     // Analyze Temperature
//     if (history.temp.length > 0) {
//       const avgTemp = history.temp.reduce((a, b) => a + b, 0) / history.temp.length;
//       console.log('Average Temperature:', avgTemp);

//       if (avgTemp > 37.5) {
//         score += 15;
//         suggestions.push('🌡️ Elevated temperature. Stay hydrated and monitor closely.');
//       }
//     }

//     // Analyze Gesture Patterns
//     if (gestures.length > 0) {
//       const negativeGestures = gestures.filter(g => g === 'Angry' || g === 'Stop').length;
//       const positiveGestures = gestures.filter(g => g === 'Peace or Happy' || g === 'Good' || g === 'Okay or Fine').length;

//       console.log('Negative gestures:', negativeGestures, 'Positive gestures:', positiveGestures);

//       if (negativeGestures >= 3) {
//         score += 40;
//         suggestions.push('😠 Multiple distress signals detected. Consider speaking with the patient.');
//       } else if (negativeGestures >= 2) {
//         score += 25;
//         suggestions.push('⚠️ Patient showing signs of discomfort or frustration.');
//       }

//       const angerFrequency = gestures.filter(g => g === 'Angry').length;
//       if (angerFrequency >= 2) {
//         score += 20;
//         suggestions.push('🔥 Repeated anger signals. Patient may need immediate attention.');
//       }
//     }

//     // Determine emotion level
//     let level = 'Normal';
//     let color = '#22c55e';
//     let emoji = '😊';

//     if (score >= 60) {
//       level = 'Aggressive';
//       color = '#ef4444';
//       emoji = '😡';
//       suggestions.unshift('🚨 URGENT: Patient in aggressive state. Immediate intervention recommended.');
//     } else if (score >= 30) {
//       level = 'Moderate';
//       color = '#f59e0b';
//       emoji = '😐';
//       suggestions.unshift('⚠️ Patient showing moderate stress. Monitor closely and provide comfort.');
//     } else {
//       suggestions.unshift('✅ Patient vitals and behavior are within normal range.');
//     }

//     // Add general health suggestions
//     if (suggestions.length === 1) {
//       suggestions.push('💚 Continue monitoring vital signs regularly.');
//       suggestions.push('💧 Ensure patient stays hydrated.');
//       suggestions.push('🛌 Maintain comfortable environment and adequate rest.');
//     }

//     console.log('Emotion Score:', score, 'Level:', level);

//     return {
//       level,
//       score,
//       suggestions,
//       color,
//       emoji
//     };
//   };

//   useEffect(() => {
//     try {
//       const app = initializeApp(firebaseConfig);
//       const database = getDatabase(app);
//       databaseRef.current = database;
//       const dataRef = ref(database, '20_KS5265_Gesture');

//       const unsubscribe = onValue(dataRef, (snapshot) => {
//         if (snapshot.exists()) {
//           const data = snapshot.val();
//           setIsConnected(true);

//           console.log('=== FIREBASE DATA STRUCTURE ===');
//           console.log('Full data:', JSON.stringify(data, null, 2));

//           let currentFlexValue = null;
//           let currentMessage = '';
//           let currentReply = '';

//           if (data.Flex_History && data.Flex_History.Flex_Value !== undefined) {
//             currentFlexValue = data.Flex_History.Flex_Value;
//             currentMessage = data.Flex_History.Message || '';
//             currentReply = data.Flex_History.Reply || '';
//             setDataPath('Flex_History');
//             console.log('✓ Found data in Flex_History');
//           } else if (data.flex_history && data.flex_history.flex_value !== undefined) {
//             currentFlexValue = data.flex_history.flex_value;
//             currentMessage = data.flex_history.message || '';
//             currentReply = data.flex_history.reply || '';
//             setDataPath('flex_history');
//             console.log('✓ Found data in flex_history (lowercase)');
//           } else if (data.Flex_Value !== undefined) {
//             currentFlexValue = data.Flex_Value;
//             currentMessage = data.Message || '';
//             currentReply = data.Reply || '';
//             setDataPath('root');
//             console.log('✓ Found data at root level');
//           } else {
//             console.warn('⚠️ Could not find Flex_Value in any expected location');
//             console.log('Available keys:', Object.keys(data));
//           }

//           console.log('Flex_Value:', currentFlexValue);
//           console.log('Message:', currentMessage);
//           console.log('Reply:', currentReply);

//           setFlexValue(currentFlexValue);
//           setMessage(currentMessage);
//           setReply(currentReply);

//           // Read sensor data
//           let newSensorData = { ...sensorData };
//           if (data['1_Sensor_Data']) {
//             newSensorData = {
//               hr: data['1_Sensor_Data']['1_HR'],
//               spo2: data['1_Sensor_Data']['2_SPO2'],
//               bp: data['1_Sensor_Data']['3_BP'],
//               temp: data['1_Sensor_Data']['4_T'],
//               humidity: data['1_Sensor_Data']['5_H'],
//               angle: data['1_Sensor_Data']['6_Angle']
//             };
//             setSensorData(newSensorData);
//           }

//           const detectedGesture = getGesture(parseInt(currentFlexValue));
//           setGesture(detectedGesture);

//           // Update historical data
//           updateHistory(newSensorData, detectedGesture);

//           console.log('=== GESTURE DETECTION ===');
//           console.log('Raw Flex Value:', currentFlexValue);
//           console.log('Parsed Int:', parseInt(currentFlexValue));
//           console.log('Current gesture:', detectedGesture);
//           console.log('Last gesture was:', lastGesture);

//           if (detectedGesture !== 'Unknown' && detectedGesture !== 'No Signal' && detectedGesture !== lastGesture) {
//             const fullSentence = getSentenceForGesture(detectedGesture);
//             console.log('Generated sentence:', fullSentence);
//             speakText(fullSentence);
//             setLastGesture(detectedGesture);
//           }
//         } else {
//           setIsConnected(false);
//           console.warn('⚠️ No data exists at the specified path');
//         }
//       }, (error) => {
//         console.error('Firebase error:', error);
//         setIsConnected(false);
//       });

//       return () => unsubscribe();
//     } catch (error) {
//       console.error('Error initializing Firebase:', error);
//       setIsConnected(false);
//     }
//   }, [lastGesture]);

//   // Analyze emotion whenever history updates
//   useEffect(() => {
//     if (sensorHistory.hr.length > 0 || gestureHistory.length > 0) {
//       const analysis = analyzeEmotionState(sensorHistory, gestureHistory);
//       setEmotionState(analysis);
//     }
//   }, [sensorHistory, gestureHistory]);

//   // Update Message in Firebase
//   useEffect(() => {
//     const updateFirebaseMessage = async () => {
//       if (!databaseRef.current || !gesture || gesture === 'Unknown' || gesture === 'No Signal' || gesture === 'Waiting...') {
//         console.log('⏭️ Skipping Firebase update - invalid gesture:', gesture);
//         return;
//       }

//       try {
//         console.log('=== ATTEMPTING FIREBASE WRITE ===');
//         console.log('Gesture to write:', gesture);
//         console.log('Data path:', dataPath);

//         let messagePath;
//         if (dataPath === 'root') {
//           messagePath = '20_KS5265_Gesture/Message';
//         } else if (dataPath === 'flex_history') {
//           messagePath = '20_KS5265_Gesture/flex_history/message';
//         } else {
//           messagePath = '20_KS5265_Gesture/Flex_History/Message';
//         }

//         console.log('Writing to path:', messagePath);

//         await set(ref(databaseRef.current, messagePath), gesture);
//         console.log('✅ Message successfully updated in Firebase:', gesture);
//       } catch (error) {
//         console.error('❌ Error updating message in Firebase:', error);
//       }
//     };

//     updateFirebaseMessage();
//   }, [gesture, dataPath]);

//   const getEmoji = (gesture) => {
//     const emojiMap = {
//       'Angry': '😠',
//       'Stop': '✋',
//       'Peace or Happy': '✌️😊',
//       'Good': '👌',
//       'Hungry': '🍔',
//       'Okay or Fine': '👍',
//       'No Signal': '📡❌'
//     };
//     return emojiMap[gesture] || '❓';
//   };

//   const getColor = (gesture) => {
//     const colorMap = {
//       'Angry': 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)',
//       'Stop': 'linear-gradient(135deg, #ffd93d 0%, #ffba08 100%)',
//       'Peace or Happy': 'linear-gradient(135deg, #6bcf7f 0%, #4ade80 100%)',
//       'Good': 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
//       'Hungry': 'linear-gradient(135deg, #fa8c42 0%, #f97316 100%)',
//       'Okay or Fine': 'linear-gradient(135deg, #a78bfa 0%, #8b5cf6 100%)',
//       'No Signal': 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'
//     };
//     return colorMap[gesture] || 'linear-gradient(135deg, #94a3b8 0%, #64748b 100%)';
//   };

//   const styles = {
//     container: {
//       minHeight: '100vh',
//       background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
//       padding: '2rem',
//       fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
//       display: 'flex',
//       justifyContent: 'center',
//       alignItems: 'center',
//       position: 'relative',
//       overflow: 'auto'
//     },
//     backgroundPattern: {
//       position: 'absolute',
//       top: 0,
//       left: 0,
//       right: 0,
//       bottom: 0,
//       opacity: 0.1,
//       background: `
//         repeating-linear-gradient(45deg, transparent, transparent 35px, rgba(255,255,255,.1) 35px, rgba(255,255,255,.1) 70px),
//         repeating-linear-gradient(-45deg, transparent, transparent 35px, rgba(255,255,255,.05) 35px, rgba(255,255,255,.05) 70px)
//       `,
//       pointerEvents: 'none'
//     },
//     wrapper: {
//       width: '100%',
//       maxWidth: '1400px',
//       position: 'relative',
//       zIndex: 1
//     },
//     header: {
//       textAlign: 'center',
//       marginBottom: '2.5rem',
//       animation: 'fadeInDown 0.6s ease-out'
//     },
//     title: {
//       fontSize: '3rem',
//       fontWeight: '800',
//       color: 'white',
//       marginBottom: '0.75rem',
//       textShadow: '0 4px 6px rgba(0, 0, 0, 0.3)',
//       letterSpacing: '-0.5px'
//     },
//     statusContainer: {
//       display: 'inline-flex',
//       alignItems: 'center',
//       justifyContent: 'center',
//       gap: '0.5rem',
//       backgroundColor: 'rgba(255, 255, 255, 0.2)',
//       backdropFilter: 'blur(10px)',
//       padding: '0.5rem 1.25rem',
//       borderRadius: '50px',
//       border: '1px solid rgba(255, 255, 255, 0.3)',
//       boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)'
//     },
//     statusDot: {
//       width: '10px',
//       height: '10px',
//       borderRadius: '50%',
//       backgroundColor: isConnected ? '#22c55e' : '#ef4444',
//       animation: 'pulse 2s infinite',
//       boxShadow: `0 0 10px ${isConnected ? '#22c55e' : '#ef4444'}`
//     },
//     statusText: {
//       fontSize: '0.875rem',
//       color: 'white',
//       fontWeight: '600'
//     },
//     topSection: {
//       display: 'grid',
//       gridTemplateColumns: '2fr 1fr',
//       gap: '2rem',
//       marginBottom: '2rem'
//     },
//     mainCard: {
//       backgroundColor: 'rgba(255, 255, 255, 0.95)',
//       backdropFilter: 'blur(20px)',
//       borderRadius: '1.5rem',
//       boxShadow: '0 25px 50px rgba(0, 0, 0, 0.25)',
//       padding: '2.5rem',
//       border: '1px solid rgba(255, 255, 255, 0.5)',
//       animation: 'fadeInUp 0.6s ease-out',
//       transition: 'transform 0.3s ease, box-shadow 0.3s ease'
//     },
//     emotionCard: {
//       backgroundColor: 'rgba(255, 255, 255, 0.95)',
//       backdropFilter: 'blur(20px)',
//       borderRadius: '1.5rem',
//       boxShadow: '0 25px 50px rgba(0, 0, 0, 0.25)',
//       padding: '2rem',
//       border: '1px solid rgba(255, 255, 255, 0.5)',
//       animation: 'fadeInUp 0.7s ease-out'
//     },
//     emotionHeader: {
//       textAlign: 'center',
//       marginBottom: '1.5rem'
//     },
//     emotionTitle: {
//       fontSize: '1.5rem',
//       fontWeight: '700',
//       color: '#374151',
//       marginBottom: '1rem'
//     },
//     emotionLevel: {
//       fontSize: '3rem',
//       marginBottom: '0.5rem'
//     },
//     emotionLabel: {
//       fontSize: '2rem',
//       fontWeight: '800',
//       marginBottom: '0.5rem'
//     },
//     emotionScore: {
//       fontSize: '0.875rem',
//       color: '#6b7280',
//       fontWeight: '600'
//     },
//     suggestionsList: {
//       listStyle: 'none',
//       padding: 0,
//       margin: 0
//     },
//     suggestionItem: {
//       backgroundColor: '#f3f4f6',
//       padding: '1rem',
//       borderRadius: '0.75rem',
//       marginBottom: '0.75rem',
//       fontSize: '0.875rem',
//       lineHeight: '1.5',
//       color: '#374151',
//       border: '1px solid #e5e7eb',
//       transition: 'all 0.3s ease'
//     },
//     gestureDisplay: {
//       background: getColor(gesture),
//       borderRadius: '1.25rem',
//       padding: '2.5rem 2rem',
//       textAlign: 'center',
//       marginBottom: '2rem',
//       transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
//       boxShadow: '0 20px 40px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
//       position: 'relative',
//       overflow: 'hidden'
//     },
//     gestureShine: {
//       position: 'absolute',
//       top: 0,
//       left: '-100%',
//       width: '100%',
//       height: '100%',
//       background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent)',
//       animation: 'shine 3s infinite'
//     },
//     gestureEmoji: {
//       fontSize: '5rem',
//       marginBottom: '0.75rem',
//       animation: 'bounce 1s infinite',
//       textShadow: '0 5px 15px rgba(0, 0, 0, 0.3)',
//       position: 'relative',
//       zIndex: 1
//     },
//     gestureName: {
//       fontSize: '2.25rem',
//       fontWeight: '800',
//       color: 'white',
//       marginBottom: '0.5rem',
//       textShadow: '0 3px 10px rgba(0, 0, 0, 0.3)',
//       position: 'relative',
//       zIndex: 1
//     },
//     gestureLabel: {
//       color: 'rgba(255, 255, 255, 0.95)',
//       fontSize: '1rem',
//       fontWeight: '500',
//       textTransform: 'uppercase',
//       letterSpacing: '2px',
//       position: 'relative',
//       zIndex: 1
//     },
//     dataGrid: {
//       display: 'grid',
//       gridTemplateColumns: 'repeat(2, 1fr)',
//       gap: '1.5rem',
//       marginBottom: '2rem'
//     },
//     dataCard: {
//       borderRadius: '1rem',
//       padding: '1.5rem',
//       color: 'white',
//       position: 'relative',
//       overflow: 'hidden',
//       boxShadow: '0 10px 30px rgba(0, 0, 0, 0.15)',
//       transition: 'transform 0.3s ease',
//       cursor: 'pointer'
//     },
//     flexCard: {
//       background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
//       border: '1px solid rgba(255, 255, 255, 0.2)'
//     },
//     messageCard: {
//       background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
//       border: '1px solid rgba(255, 255, 255, 0.2)'
//     },
//     cardGlow: {
//       position: 'absolute',
//       top: '-50%',
//       right: '-50%',
//       width: '200%',
//       height: '200%',
//       background: 'radial-gradient(circle, rgba(255,255,255,0.2) 0%, transparent 70%)',
//       pointerEvents: 'none'
//     },
//     dataLabel: {
//       fontSize: '0.75rem',
//       fontWeight: '700',
//       marginBottom: '0.5rem',
//       opacity: 0.9,
//       textTransform: 'uppercase',
//       letterSpacing: '1px',
//       position: 'relative',
//       zIndex: 1
//     },
//     dataValue: {
//       fontSize: '2.5rem',
//       fontWeight: '800',
//       position: 'relative',
//       zIndex: 1,
//       textShadow: '0 2px 10px rgba(0, 0, 0, 0.2)'
//     },
//     messageValue: {
//       fontSize: '1.5rem',
//       fontWeight: '700',
//       overflow: 'hidden',
//       textOverflow: 'ellipsis',
//       whiteSpace: 'nowrap',
//       position: 'relative',
//       zIndex: 1,
//       textShadow: '0 2px 10px rgba(0, 0, 0, 0.2)'
//     },
//     sensorGrid: {
//       display: 'grid',
//       gridTemplateColumns: 'repeat(3, 1fr)',
//       gap: '1rem'
//     },
//     sensorCard: {
//       background: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
//       borderRadius: '1rem',
//       padding: '1.25rem',
//       textAlign: 'center',
//       transition: 'transform 0.3s ease',
//       cursor: 'pointer',
//       border: '1px solid rgba(255, 255, 255, 0.3)',
//       boxShadow: '0 8px 20px rgba(0, 0, 0, 0.1)'
//     },
//     sensorIcon: {
//       fontSize: '2rem',
//       marginBottom: '0.5rem'
//     },
//     sensorLabel: {
//       fontSize: '0.7rem',
//       fontWeight: '700',
//       color: '#374151',
//       marginBottom: '0.5rem',
//       textTransform: 'uppercase',
//       letterSpacing: '0.5px'
//     },
//     sensorValue: {
//       fontSize: '1.75rem',
//       fontWeight: '800',
//       color: '#1f2937',
//       textShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
//     },
//     sensorUnit: {
//       fontSize: '0.75rem',
//       color: '#6b7280',
//       fontWeight: '600'
//     },
//     legendCard: {
//       backgroundColor: 'rgba(255, 255, 255, 0.95)',
//       backdropFilter: 'blur(20px)',
//       borderRadius: '1.5rem',
//       boxShadow: '0 20px 40px rgba(0, 0, 0, 0.2)',
//       padding: '2rem',
//       border: '1px solid rgba(255, 255, 255, 0.5)',
//       animation: 'fadeInUp 0.8s ease-out'
//     },
//     legendTitle: {
//       fontSize: '1.5rem',
//       fontWeight: '700',
//       background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
//       WebkitBackgroundClip: 'text',
//       WebkitTextFillColor: 'transparent',
//       marginBottom: '1.5rem'
//     },
//     legendGrid: {
//       display: 'grid',
//       gridTemplateColumns: 'repeat(3, 1fr)',
//       gap: '1rem'
//     },
//     legendItem: {
//       padding: '1rem 0.75rem',
//       borderRadius: '1rem',
//       textAlign: 'center',
//       transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
//       cursor: 'pointer',
//       position: 'relative',
//       overflow: 'hidden'
//     },
//     legendItemInactive: {
//       backgroundColor: '#f8fafc',
//       border: '2px solid #e2e8f0',
//       transform: 'scale(1)'
//     },
//     legendItemActive: {
//       background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
//       border: '2px solid transparent',
//       transform: 'scale(1.05)',
//       boxShadow: '0 10px 25px rgba(102, 126, 234, 0.4)'
//     },
//     legendEmoji: {
//       fontSize: '2rem',
//       marginBottom: '0.5rem',
//       transition: 'transform 0.3s ease'
//     },
//     legendName: {
//       fontSize: '0.85rem',
//       fontWeight: '700',
//       marginBottom: '0.25rem',
//       transition: 'color 0.3s ease'
//     },
//     legendNameActive: {
//       color: 'white'
//     },
//     legendNameInactive: {
//       color: '#374151'
//     },
//     legendValue: {
//       fontSize: '0.7rem',
//       transition: 'color 0.3s ease'
//     },
//     legendValueActive: {
//       color: 'rgba(255, 255, 255, 0.9)'
//     },
//     legendValueInactive: {
//       color: '#6b7280'
//     },
//     lastSpoken: {
//       marginTop: '2rem',
//       background: 'linear-gradient(135deg, rgba(134, 239, 172, 0.3), rgba(74, 222, 128, 0.3))',
//       backdropFilter: 'blur(10px)',
//       border: '2px solid rgba(74, 222, 128, 0.5)',
//       borderRadius: '1rem',
//       padding: '1.25rem',
//       textAlign: 'center',
//       animation: 'slideInUp 0.5s ease-out',
//       boxShadow: '0 10px 25px rgba(74, 222, 128, 0.2)'
//     },
//     lastSpokenText: {
//       fontSize: '1rem',
//       color: 'white',
//       fontWeight: '600',
//       textShadow: '0 2px 4px rgba(0, 0, 0, 0.2)'
//     }
//   };

//   const legendItems = [
//     { value: 0, name: 'Angry', emoji: '😠' },
//     { value: 1, name: 'Stop', emoji: '✋' },
//     { value: 2, name: 'Peace/Happy', emoji: '✌️😊' },
//     { value: 4, name: 'Good', emoji: '👌' },
//     { value: 5, name: 'Hungry', emoji: '🍔' },
//     { value: 6, name: 'Okay/Fine', emoji: '👍' }
//   ];

//   return (
//     <div style={styles.container}>
//       <div style={styles.backgroundPattern}></div>
//       <style>
//         {`
//           @keyframes pulse {
//             0%, 100% { opacity: 1; }
//             50% { opacity: 0.5; }
//           }
//           @keyframes fadeInDown {
//             from { opacity: 0; transform: translateY(-30px); }
//             to { opacity: 1; transform: translateY(0); }
//           }
//           @keyframes fadeInUp {
//             from { opacity: 0; transform: translateY(30px); }
//             to { opacity: 1; transform: translateY(0); }
//           }
//           @keyframes slideInUp {
//             from { opacity: 0; transform: translateY(20px); }
//             to { opacity: 1; transform: translateY(0); }
//           }
//           @keyframes bounce {
//             0%, 100% { transform: translateY(0); }
//             50% { transform: translateY(-10px); }
//           }
//           @keyframes shine {
//             0% { left: -100%; }
//             50%, 100% { left: 100%; }
//           }
//           .data-card:hover, .sensor-card:hover {
//             transform: translateY(-3px) scale(1.02);
//           }
//           .legend-item:hover .legend-emoji {
//             transform: scale(1.2) rotate(10deg);
//           }
//           .suggestion-item:hover {
//             transform: translateX(5px);
//             box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
//           }
//           @media (max-width: 1200px) {
//             .top-section { grid-template-columns: 1fr !important; }
//           }
//           @media (max-width: 768px) {
//             .data-grid, .sensor-grid, .legend-grid { grid-template-columns: repeat(2, 1fr) !important; }
//           }
//           @media (max-width: 480px) {
//             .sensor-grid, .legend-grid { grid-template-columns: 1fr !important; }
//           }
//         `}
//       </style>
//       <div style={styles.wrapper}>
//         <div style={styles.header}>
//           <h1 style={styles.title}>🎯 AI-Powered Health Monitor</h1>
//           <div style={styles.statusContainer}>
//             <div style={styles.statusDot}></div>
//             <span style={styles.statusText}>
//               {isConnected ? '● Connected to Firebase' : '● Disconnected'}
//             </span>
//           </div>
//         </div>

//         <div style={styles.topSection} className="top-section">
//           <div style={styles.mainCard}>
//             <div style={styles.gestureDisplay}>
//               <div style={styles.gestureShine}></div>
//               <div style={styles.gestureEmoji}>{getEmoji(gesture)}</div>
//               <h2 style={styles.gestureName}>{gesture || 'Waiting...'}</h2>
//               <p style={styles.gestureLabel}>Current Gesture</p>
//             </div>

//             <div style={styles.dataGrid} className="data-grid">
//               <div style={{ ...styles.dataCard, ...styles.flexCard }} className="data-card">
//                 <div style={styles.cardGlow}></div>
//                 <div style={styles.dataLabel}>📊 Flex Value</div>
//                 <div style={styles.dataValue}>{flexValue !== null ? flexValue : '-'}</div>
//               </div>

//               <div style={{ ...styles.dataCard, ...styles.messageCard }} className="data-card">
//                 <div style={styles.cardGlow}></div>
//                 <div style={styles.dataLabel}>💬 Message</div>
//                 <div style={styles.messageValue}>{message || 'No message'}</div>
//               </div>
//             </div>

//             <div style={{ marginBottom: '0' }}>
//               <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#374151', marginBottom: '1rem' }}>
//                 🏥 Health Monitoring Sensors
//               </h3>
//               <div style={styles.sensorGrid} className="sensor-grid">
//                 <div style={styles.sensorCard} className="sensor-card">
//                   <div style={styles.sensorIcon}>❤️</div>
//                   <div style={styles.sensorLabel}>Heart Rate</div>
//                   <div style={styles.sensorValue}>
//                     {sensorData.hr !== null ? sensorData.hr : '-'}
//                     <span style={styles.sensorUnit}> bpm</span>
//                   </div>
//                 </div>

//                 <div style={styles.sensorCard} className="sensor-card">
//                   <div style={styles.sensorIcon}>🫁</div>
//                   <div style={styles.sensorLabel}>Blood Oxygen</div>
//                   <div style={styles.sensorValue}>
//                     {sensorData.spo2 !== null ? sensorData.spo2 : '-'}
//                     <span style={styles.sensorUnit}> %</span>
//                   </div>
//                 </div>

//                 <div style={styles.sensorCard} className="sensor-card">
//                   <div style={styles.sensorIcon}>🩺</div>
//                   <div style={styles.sensorLabel}>Blood Pressure</div>
//                   <div style={{ ...styles.sensorValue, fontSize: '1.25rem' }}>
//                     {sensorData.bp || '-'}
//                   </div>
//                 </div>

//                 <div style={styles.sensorCard} className="sensor-card">
//                   <div style={styles.sensorIcon}>🌡️</div>
//                   <div style={styles.sensorLabel}>Temperature</div>
//                   <div style={styles.sensorValue}>
//                     {sensorData.temp !== null ? sensorData.temp : '-'}
//                     <span style={styles.sensorUnit}> °C</span>
//                   </div>
//                 </div>

//                 <div style={styles.sensorCard} className="sensor-card">
//                   <div style={styles.sensorIcon}>💧</div>
//                   <div style={styles.sensorLabel}>Humidity</div>
//                   <div style={styles.sensorValue}>
//                     {sensorData.humidity !== null ? sensorData.humidity : '-'}
//                     <span style={styles.sensorUnit}> %</span>
//                   </div>
//                 </div>

//                 <div style={styles.sensorCard} className="sensor-card">
//                   <div style={styles.sensorIcon}>📐</div>
//                   <div style={styles.sensorLabel}>Angle</div>
//                   <div style={styles.sensorValue}>
//                     {sensorData.angle !== null ? sensorData.angle.toFixed(2) : '-'}
//                     <span style={styles.sensorUnit}> °</span>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>

//           <div style={styles.emotionCard}>
//             <div style={styles.emotionHeader}>
//               <h3 style={styles.emotionTitle}>🧠 AI Emotion Analysis</h3>
//               <div style={styles.emotionLevel}>{emotionState.emoji}</div>
//               <div style={{ ...styles.emotionLabel, color: emotionState.color }}>
//                 {emotionState.level}
//               </div>
//               <div style={styles.emotionScore}>
//                 Stress Score: {emotionState.score}/100
//               </div>
//             </div>
//             <div>
//               <h4 style={{ fontSize: '1rem', fontWeight: '700', color: '#374151', marginBottom: '1rem' }}>
//                 📋 Health Recommendations
//               </h4>
//               <ul style={styles.suggestionsList}>
//                 {emotionState.suggestions.map((suggestion, index) => (
//                   <li
//                     key={index}
//                     style={styles.suggestionItem}
//                     className="suggestion-item"
//                   >
//                     {suggestion}
//                   </li>
//                 ))}
//               </ul>
//             </div>
//           </div>
//         </div>

//         <div style={styles.legendCard}>
//           <h3 style={styles.legendTitle}>📋 Gesture Reference Guide</h3>
//           <div style={styles.legendGrid} className="legend-grid">
//             {legendItems.map((item) => {
//               const isActive = flexValue === item.value;
//               return (
//                 <div
//                   key={item.value}
//                   className="legend-item"
//                   style={{
//                     ...styles.legendItem,
//                     ...(isActive ? styles.legendItemActive : styles.legendItemInactive)
//                   }}
//                 >
//                   <div style={styles.legendEmoji} className="legend-emoji">{item.emoji}</div>
//                   <div style={{
//                     ...styles.legendName,
//                     ...(isActive ? styles.legendNameActive : styles.legendNameInactive)
//                   }}>{item.name}</div>
//                   <div style={{
//                     ...styles.legendValue,
//                     ...(isActive ? styles.legendValueActive : styles.legendValueInactive)
//                   }}>Value: {item.value}</div>
//                 </div>
//               );
//             })}
//           </div>
//         </div>

//         {lastSpoken && (
//           <div style={styles.lastSpoken}>
//             <p style={styles.lastSpokenText}>
//               🔊 Last spoken: <span style={{ fontWeight: '800' }}>"{lastSpoken}"</span>
//             </p>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default GestureDashboard;



import React, { useState, useEffect, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import { getDatabase, ref, onValue, set } from 'firebase/database';

const GestureDashboard = () => {
  // Existing state variables
  const [flexValue, setFlexValue] = useState(null);
  const [gesture, setGesture] = useState('');
  const [message, setMessage] = useState('');
  const [reply, setReply] = useState('');
  const [sensorData, setSensorData] = useState({
    hr: null,
    spo2: null,
    bp: null,
    temp: null,
    humidity: null,
    angle: null
  });
  const [isConnected, setIsConnected] = useState(false);
  const [lastSpoken, setLastSpoken] = useState('');
  const [lastGesture, setLastGesture] = useState('');
  const [dataPath, setDataPath] = useState('Flex_History');
  const databaseRef = useRef(null);

  // Voice recognition state
  const [isListening, setIsListening] = useState(false);
  const [voiceInput, setVoiceInput] = useState('');
  const [lastVoiceCommand, setLastVoiceCommand] = useState('');
  const recognitionRef = useRef(null);

  // Historical data tracking (last 5 values)
  const [sensorHistory, setSensorHistory] = useState({
    hr: [],
    spo2: [],
    bp: [],
    temp: [],
    humidity: [],
    angle: []
  });
  const [gestureHistory, setGestureHistory] = useState([]);

  // Emotion prediction state
  const [emotionState, setEmotionState] = useState({
    level: 'Normal',
    score: 0,
    suggestions: []
  });

  // Firebase configuration
  const firebaseConfig = {
    databaseURL: "https://self-balancing-7a9fe-default-rtdb.firebaseio.com/"
  };

  // Initialize Speech Recognition
  useEffect(() => {
    // Check if browser supports Speech Recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        console.log('🎤 Voice recognition started');
        setIsListening(true);
      };

      recognition.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript + ' ';
          } else {
            interimTranscript += transcript;
          }
        }

        // Update display with interim results
        setVoiceInput(finalTranscript + interimTranscript);

        // Send final transcript to Firebase
        if (finalTranscript) {
          console.log('📝 Final transcript:', finalTranscript.trim());
          sendVoiceToFirebase(finalTranscript.trim());
        }
      };

      recognition.onerror = (event) => {
        console.error('❌ Speech recognition error:', event.error);
        if (event.error === 'no-speech') {
          console.log('No speech detected, continuing...');
        }
      };

      recognition.onend = () => {
        console.log('🎤 Voice recognition ended');
        // Restart if still supposed to be listening
        if (isListening && recognitionRef.current) {
          try {
            recognition.start();
          } catch (error) {
            console.log('Recognition restart error:', error);
          }
        } else {
          setIsListening(false);
        }
      };

      recognitionRef.current = recognition;
    } else {
      console.warn('⚠️ Speech Recognition not supported in this browser');
      alert('Speech Recognition is not supported in your browser. Please use Chrome or Edge.');
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  // Toggle voice recognition
  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('Speech Recognition is not available in your browser');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
      console.log('🎤 Stopping voice recognition');
    } else {
      setVoiceInput('');
      try {
        recognitionRef.current.start();
        setIsListening(true);
        console.log('🎤 Starting voice recognition');
      } catch (error) {
        console.error('Error starting recognition:', error);
      }
    }
  };

  // Send voice to Firebase Reply field - CORRECTED VERSION
  const sendVoiceToFirebase = async (voiceText) => {
    if (!databaseRef.current || !voiceText) {
      console.log('⏭️ Skipping voice Firebase update - invalid data');
      return;
    }

    try {
      console.log('=== SENDING VOICE TO REPLY ===');
      console.log('Voice text:', voiceText);

      // SEND TO REPLY PATH ONLY (not Voice_Input)
      const replyPath = '20_KS5265_Gesture/Reply';

      console.log('Writing to path:', replyPath);

      // Send just the text string (not an object)
      await set(ref(databaseRef.current, replyPath), voiceText);

      console.log('✅ Voice successfully sent to Reply:', voiceText);
      setLastVoiceCommand(voiceText);
      setReply(voiceText);
    } catch (error) {
      console.error('❌ Error sending voice to Firebase Reply:', error);
    }
  };




  // Gesture mapping with improved error handling
  const getGesture = (value) => {
    if (value === null || value === undefined || isNaN(value)) {
      console.warn('Invalid gesture value:', value);
      return 'No Signal';
    }

    const gestureMap = {
      0: 'Angry',
      1: 'Stop',
      2: 'Peace or Happy',
      4: 'Good',
      5: 'Hungry',
      6: 'Okay or Fine'
    };

    const gesture = gestureMap[value];
    if (!gesture) {
      console.warn('Unknown gesture value:', value);
      return 'Unknown';
    }

    return gesture;
  };

  // Get full sentence for gesture
  const getSentenceForGesture = (gestureName) => {
    const sentences = {
      'Angry': 'I am feeling very angry right now!',
      'Stop': 'Please stop! I need you to stop.',
      'Peace or Happy': 'I am feeling peaceful and happy!',
      'Good': 'Everything is good! That looks great!',
      'Hungry': 'I am feeling hungry! Time to eat something.',
      'Okay or Fine': 'Everything is okay! I am doing fine.',
      'No Signal': 'No signal detected from the device.'
    };
    return sentences[gestureName] || gestureName;
  };

  // Text-to-speech function
  const speakText = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();

      console.log('=== SPEAKING ===:', text);

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      utterance.onstart = () => {
        console.log('Speech started:', text);
      };

      utterance.onend = () => {
        console.log('Speech ended');
      };

      window.speechSynthesis.speak(utterance);
      setLastSpoken(text);
    } else {
      console.log('Speech synthesis not supported');
    }
  };

  // Update historical data (keep last 5 values)
  const updateHistory = (newSensorData, newGesture) => {
    setSensorHistory(prev => ({
      hr: [...prev.hr.slice(-4), newSensorData.hr].filter(v => v !== null),
      spo2: [...prev.spo2.slice(-4), newSensorData.spo2].filter(v => v !== null),
      bp: [...prev.bp.slice(-4), newSensorData.bp].filter(v => v !== null && v !== ''),
      temp: [...prev.temp.slice(-4), newSensorData.temp].filter(v => v !== null),
      humidity: [...prev.humidity.slice(-4), newSensorData.humidity].filter(v => v !== null),
      angle: [...prev.angle.slice(-4), newSensorData.angle].filter(v => v !== null)
    }));

    if (newGesture && newGesture !== 'Unknown' && newGesture !== 'No Signal') {
      setGestureHistory(prev => [...prev.slice(-4), newGesture]);
    }
  };

  // Analyze emotion state based on historical data
  const analyzeEmotionState = (history, gestures) => {
    console.log('=== EMOTION ANALYSIS ===');
    console.log('Sensor History:', history);
    console.log('Gesture History:', gestures);

    let score = 0;
    const suggestions = [];

    // Analyze Heart Rate
    if (history.hr.length > 0) {
      const avgHR = history.hr.reduce((a, b) => a + b, 0) / history.hr.length;
      const hrTrend = history.hr.length > 1 ? history.hr[history.hr.length - 1] - history.hr[0] : 0;

      console.log('Average HR:', avgHR, 'Trend:', hrTrend);

      if (avgHR > 100) {
        score += 30;
        suggestions.push('⚠️ Elevated heart rate detected. Practice deep breathing exercises.');
      } else if (avgHR > 85) {
        score += 15;
        suggestions.push('💓 Heart rate slightly elevated. Consider relaxation techniques.');
      }

      if (hrTrend > 15) {
        score += 10;
        suggestions.push('📈 Heart rate increasing rapidly. Take a moment to calm down.');
      }
    }

    // Analyze Blood Oxygen (SPO2)
    if (history.spo2.length > 0) {
      const avgSPO2 = history.spo2.reduce((a, b) => a + b, 0) / history.spo2.length;
      console.log('Average SPO2:', avgSPO2);

      if (avgSPO2 < 95) {
        score += 20;
        suggestions.push('🫁 Low blood oxygen. Ensure proper breathing and ventilation.');
      }
    }

    // Analyze Temperature
    if (history.temp.length > 0) {
      const avgTemp = history.temp.reduce((a, b) => a + b, 0) / history.temp.length;
      console.log('Average Temperature:', avgTemp);

      if (avgTemp > 37.5) {
        score += 15;
        suggestions.push('🌡️ Elevated temperature. Stay hydrated and monitor closely.');
      }
    }

    // Analyze Gesture Patterns
    if (gestures.length > 0) {
      const negativeGestures = gestures.filter(g => g === 'Angry' || g === 'Stop').length;
      const positiveGestures = gestures.filter(g => g === 'Peace or Happy' || g === 'Good' || g === 'Okay or Fine').length;

      console.log('Negative gestures:', negativeGestures, 'Positive gestures:', positiveGestures);

      if (negativeGestures >= 3) {
        score += 40;
        suggestions.push('😠 Multiple distress signals detected. Consider speaking with the patient.');
      } else if (negativeGestures >= 2) {
        score += 25;
        suggestions.push('⚠️ Patient showing signs of discomfort or frustration.');
      }

      const angerFrequency = gestures.filter(g => g === 'Angry').length;
      if (angerFrequency >= 2) {
        score += 20;
        suggestions.push('🔥 Repeated anger signals. Patient may need immediate attention.');
      }
    }

    // Determine emotion level
    let level = 'Normal';
    let color = '#22c55e';
    let emoji = '😊';

    if (score >= 60) {
      level = 'Aggressive';
      color = '#ef4444';
      emoji = '😡';
      suggestions.unshift('🚨 URGENT: Patient in aggressive state. Immediate intervention recommended.');
    } else if (score >= 30) {
      level = 'Moderate';
      color = '#f59e0b';
      emoji = '😐';
      suggestions.unshift('⚠️ Patient showing moderate stress. Monitor closely and provide comfort.');
    } else {
      suggestions.unshift('✅ Patient vitals and behavior are within normal range.');
    }

    // Add general health suggestions
    if (suggestions.length === 1) {
      suggestions.push('💚 Continue monitoring vital signs regularly.');
      suggestions.push('💧 Ensure patient stays hydrated.');
      suggestions.push('🛌 Maintain comfortable environment and adequate rest.');
    }

    console.log('Emotion Score:', score, 'Level:', level);

    return {
      level,
      score,
      suggestions,
      color,
      emoji
    };
  };

  useEffect(() => {
    try {
      const app = initializeApp(firebaseConfig);
      const database = getDatabase(app);
      databaseRef.current = database;
      const dataRef = ref(database, '20_KS5265_Gesture');

      const unsubscribe = onValue(dataRef, (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.val();
          setIsConnected(true);

          console.log('=== FIREBASE DATA STRUCTURE ===');
          console.log('Full data:', JSON.stringify(data, null, 2));

          let currentFlexValue = null;
          let currentMessage = '';
          let currentReply = '';

          if (data.Flex_History && data.Flex_History.Flex_Value !== undefined) {
            currentFlexValue = data.Flex_History.Flex_Value;
            currentMessage = data.Flex_History.Message || '';
            currentReply = data.Flex_History.Reply || '';
            setDataPath('Flex_History');
            console.log('✓ Found data in Flex_History');
          } else if (data.flex_history && data.flex_history.flex_value !== undefined) {
            currentFlexValue = data.flex_history.flex_value;
            currentMessage = data.flex_history.message || '';
            currentReply = data.flex_history.reply || '';
            setDataPath('flex_history');
            console.log('✓ Found data in flex_history (lowercase)');
          } else if (data.Flex_Value !== undefined) {
            currentFlexValue = data.Flex_Value;
            currentMessage = data.Message || '';
            currentReply = data.Reply || '';
            setDataPath('root');
            console.log('✓ Found data at root level');
          } else {
            console.warn('⚠️ Could not find Flex_Value in any expected location');
            console.log('Available keys:', Object.keys(data));
          }

          console.log('Flex_Value:', currentFlexValue);
          console.log('Message:', currentMessage);
          console.log('Reply:', currentReply);

          setFlexValue(currentFlexValue);
          setMessage(currentMessage);
          setReply(currentReply);

          // Read sensor data
          let newSensorData = { ...sensorData };
          if (data['1_Sensor_Data']) {
            newSensorData = {
              hr: data['1_Sensor_Data']['1_HR'],
              spo2: data['1_Sensor_Data']['2_SPO2'],
              bp: data['1_Sensor_Data']['3_BP'],
              temp: data['1_Sensor_Data']['4_T'],
              humidity: data['1_Sensor_Data']['5_H'],
              angle: data['1_Sensor_Data']['6_Angle']
            };
            setSensorData(newSensorData);
          }

          const detectedGesture = getGesture(parseInt(currentFlexValue));
          setGesture(detectedGesture);

          // Update historical data
          updateHistory(newSensorData, detectedGesture);

          console.log('=== GESTURE DETECTION ===');
          console.log('Raw Flex Value:', currentFlexValue);
          console.log('Parsed Int:', parseInt(currentFlexValue));
          console.log('Current gesture:', detectedGesture);
          console.log('Last gesture was:', lastGesture);

          if (detectedGesture !== 'Unknown' && detectedGesture !== 'No Signal' && detectedGesture !== lastGesture) {
            const fullSentence = getSentenceForGesture(detectedGesture);
            console.log('Generated sentence:', fullSentence);
            speakText(fullSentence);
            setLastGesture(detectedGesture);
          }
        } else {
          setIsConnected(false);
          console.warn('⚠️ No data exists at the specified path');
        }
      }, (error) => {
        console.error('Firebase error:', error);
        setIsConnected(false);
      });

      return () => unsubscribe();
    } catch (error) {
      console.error('Error initializing Firebase:', error);
      setIsConnected(false);
    }
  }, [lastGesture]);

  // Analyze emotion whenever history updates
  useEffect(() => {
    if (sensorHistory.hr.length > 0 || gestureHistory.length > 0) {
      const analysis = analyzeEmotionState(sensorHistory, gestureHistory);
      setEmotionState(analysis);
    }
  }, [sensorHistory, gestureHistory]);

  // Update Message in Firebase
  useEffect(() => {
    const updateFirebaseMessage = async () => {
      if (!databaseRef.current || !gesture || gesture === 'Unknown' || gesture === 'No Signal' || gesture === 'Waiting...') {
        console.log('⏭️ Skipping Firebase update - invalid gesture:', gesture);
        return;
      }

      try {
        console.log('=== ATTEMPTING FIREBASE WRITE ===');
        console.log('Gesture to write:', gesture);
        console.log('Data path:', dataPath);

        let messagePath;
        if (dataPath === 'root') {
          messagePath = '20_KS5265_Gesture/Message';
        } else if (dataPath === 'flex_history') {
          messagePath = '20_KS5265_Gesture/flex_history/message';
        } else {
          messagePath = '20_KS5265_Gesture/Flex_History/Message';
        }

        console.log('Writing to path:', messagePath);

        await set(ref(databaseRef.current, messagePath), gesture);
        console.log('✅ Message successfully updated in Firebase:', gesture);
      } catch (error) {
        console.error('❌ Error updating message in Firebase:', error);
      }
    };

    updateFirebaseMessage();
  }, [gesture, dataPath]);

  const getEmoji = (gesture) => {
    const emojiMap = {
      'Angry': '😠',
      'Stop': '✋',
      'Peace or Happy': '✌️😊',
      'Good': '👌',
      'Hungry': '🍔',
      'Okay or Fine': '👍',
      'No Signal': '📡❌'
    };
    return emojiMap[gesture] || '❓';
  };

  const getColor = (gesture) => {
    const colorMap = {
      'Angry': 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)',
      'Stop': 'linear-gradient(135deg, #ffd93d 0%, #ffba08 100%)',
      'Peace or Happy': 'linear-gradient(135deg, #6bcf7f 0%, #4ade80 100%)',
      'Good': 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      'Hungry': 'linear-gradient(135deg, #fa8c42 0%, #f97316 100%)',
      'Okay or Fine': 'linear-gradient(135deg, #a78bfa 0%, #8b5cf6 100%)',
      'No Signal': 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'
    };
    return colorMap[gesture] || 'linear-gradient(135deg, #94a3b8 0%, #64748b 100%)';
  };

  const styles = {
    container: {
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '2rem',
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      position: 'relative',
      overflow: 'auto'
    },
    backgroundPattern: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      opacity: 0.1,
      background: `
        repeating-linear-gradient(45deg, transparent, transparent 35px, rgba(255,255,255,.1) 35px, rgba(255,255,255,.1) 70px),
        repeating-linear-gradient(-45deg, transparent, transparent 35px, rgba(255,255,255,.05) 35px, rgba(255,255,255,.05) 70px)
      `,
      pointerEvents: 'none'
    },
    wrapper: {
      width: '100%',
      maxWidth: '1400px',
      position: 'relative',
      zIndex: 1
    },
    header: {
      textAlign: 'center',
      marginBottom: '2.5rem',
      animation: 'fadeInDown 0.6s ease-out'
    },
    title: {
      fontSize: '3rem',
      fontWeight: '800',
      color: 'white',
      marginBottom: '0.75rem',
      textShadow: '0 4px 6px rgba(0, 0, 0, 0.3)',
      letterSpacing: '-0.5px'
    },
    statusContainer: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '0.5rem',
      backgroundColor: 'rgba(255, 255, 255, 0.2)',
      backdropFilter: 'blur(10px)',
      padding: '0.5rem 1.25rem',
      borderRadius: '50px',
      border: '1px solid rgba(255, 255, 255, 0.3)',
      boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)'
    },
    statusDot: {
      width: '10px',
      height: '10px',
      borderRadius: '50%',
      backgroundColor: isConnected ? '#22c55e' : '#ef4444',
      animation: 'pulse 2s infinite',
      boxShadow: `0 0 10px ${isConnected ? '#22c55e' : '#ef4444'}`
    },
    statusText: {
      fontSize: '0.875rem',
      color: 'white',
      fontWeight: '600'
    },
    topSection: {
      display: 'grid',
      gridTemplateColumns: '2fr 1fr',
      gap: '2rem',
      marginBottom: '2rem'
    },
    mainCard: {
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      backdropFilter: 'blur(20px)',
      borderRadius: '1.5rem',
      boxShadow: '0 25px 50px rgba(0, 0, 0, 0.25)',
      padding: '2.5rem',
      border: '1px solid rgba(255, 255, 255, 0.5)',
      animation: 'fadeInUp 0.6s ease-out',
      transition: 'transform 0.3s ease, box-shadow 0.3s ease'
    },
    emotionCard: {
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      backdropFilter: 'blur(20px)',
      borderRadius: '1.5rem',
      boxShadow: '0 25px 50px rgba(0, 0, 0, 0.25)',
      padding: '2rem',
      border: '1px solid rgba(255, 255, 255, 0.5)',
      animation: 'fadeInUp 0.7s ease-out'
    },
    emotionHeader: {
      textAlign: 'center',
      marginBottom: '1.5rem'
    },
    emotionTitle: {
      fontSize: '1.5rem',
      fontWeight: '700',
      color: '#374151',
      marginBottom: '1rem'
    },
    emotionLevel: {
      fontSize: '3rem',
      marginBottom: '0.5rem'
    },
    emotionLabel: {
      fontSize: '2rem',
      fontWeight: '800',
      marginBottom: '0.5rem'
    },
    emotionScore: {
      fontSize: '0.875rem',
      color: '#6b7280',
      fontWeight: '600'
    },
    suggestionsList: {
      listStyle: 'none',
      padding: 0,
      margin: 0
    },
    suggestionItem: {
      backgroundColor: '#f3f4f6',
      padding: '1rem',
      borderRadius: '0.75rem',
      marginBottom: '0.75rem',
      fontSize: '0.875rem',
      lineHeight: '1.5',
      color: '#374151',
      border: '1px solid #e5e7eb',
      transition: 'all 0.3s ease'
    },
    gestureDisplay: {
      background: getColor(gesture),
      borderRadius: '1.25rem',
      padding: '2.5rem 2rem',
      textAlign: 'center',
      marginBottom: '2rem',
      transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
      boxShadow: '0 20px 40px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
      position: 'relative',
      overflow: 'hidden'
    },
    gestureShine: {
      position: 'absolute',
      top: 0,
      left: '-100%',
      width: '100%',
      height: '100%',
      background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent)',
      animation: 'shine 3s infinite'
    },
    gestureEmoji: {
      fontSize: '5rem',
      marginBottom: '0.75rem',
      animation: 'bounce 1s infinite',
      textShadow: '0 5px 15px rgba(0, 0, 0, 0.3)',
      position: 'relative',
      zIndex: 1
    },
    gestureName: {
      fontSize: '2.25rem',
      fontWeight: '800',
      color: 'white',
      marginBottom: '0.5rem',
      textShadow: '0 3px 10px rgba(0, 0, 0, 0.3)',
      position: 'relative',
      zIndex: 1
    },
    gestureLabel: {
      color: 'rgba(255, 255, 255, 0.95)',
      fontSize: '1rem',
      fontWeight: '500',
      textTransform: 'uppercase',
      letterSpacing: '2px',
      position: 'relative',
      zIndex: 1
    },
    dataGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '1.5rem',
      marginBottom: '2rem'
    },
    dataCard: {
      borderRadius: '1rem',
      padding: '1.5rem',
      color: 'white',
      position: 'relative',
      overflow: 'hidden',
      boxShadow: '0 10px 30px rgba(0, 0, 0, 0.15)',
      transition: 'transform 0.3s ease',
      cursor: 'pointer'
    },
    flexCard: {
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      border: '1px solid rgba(255, 255, 255, 0.2)'
    },
    messageCard: {
      background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      border: '1px solid rgba(255, 255, 255, 0.2)'
    },
    cardGlow: {
      position: 'absolute',
      top: '-50%',
      right: '-50%',
      width: '200%',
      height: '200%',
      background: 'radial-gradient(circle, rgba(255,255,255,0.2) 0%, transparent 70%)',
      pointerEvents: 'none'
    },
    dataLabel: {
      fontSize: '0.75rem',
      fontWeight: '700',
      marginBottom: '0.5rem',
      opacity: 0.9,
      textTransform: 'uppercase',
      letterSpacing: '1px',
      position: 'relative',
      zIndex: 1
    },
    dataValue: {
      fontSize: '2.5rem',
      fontWeight: '800',
      position: 'relative',
      zIndex: 1,
      textShadow: '0 2px 10px rgba(0, 0, 0, 0.2)'
    },
    messageValue: {
      fontSize: '1.5rem',
      fontWeight: '700',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      position: 'relative',
      zIndex: 1,
      textShadow: '0 2px 10px rgba(0, 0, 0, 0.2)'
    },
    sensorGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gap: '1rem'
    },
    sensorCard: {
      background: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
      borderRadius: '1rem',
      padding: '1.25rem',
      textAlign: 'center',
      transition: 'transform 0.3s ease',
      cursor: 'pointer',
      border: '1px solid rgba(255, 255, 255, 0.3)',
      boxShadow: '0 8px 20px rgba(0, 0, 0, 0.1)'
    },
    sensorIcon: {
      fontSize: '2rem',
      marginBottom: '0.5rem'
    },
    sensorLabel: {
      fontSize: '0.7rem',
      fontWeight: '700',
      color: '#374151',
      marginBottom: '0.5rem',
      textTransform: 'uppercase',
      letterSpacing: '0.5px'
    },
    sensorValue: {
      fontSize: '1.75rem',
      fontWeight: '800',
      color: '#1f2937',
      textShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
    },
    sensorUnit: {
      fontSize: '0.75rem',
      color: '#6b7280',
      fontWeight: '600'
    },
    legendCard: {
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      backdropFilter: 'blur(20px)',
      borderRadius: '1.5rem',
      boxShadow: '0 20px 40px rgba(0, 0, 0, 0.2)',
      padding: '2rem',
      border: '1px solid rgba(255, 255, 255, 0.5)',
      animation: 'fadeInUp 0.8s ease-out',
      marginBottom: '2rem'
    },
    legendTitle: {
      fontSize: '1.5rem',
      fontWeight: '700',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      marginBottom: '1.5rem'
    },
    legendGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gap: '1rem'
    },
    legendItem: {
      padding: '1rem 0.75rem',
      borderRadius: '1rem',
      textAlign: 'center',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      cursor: 'pointer',
      position: 'relative',
      overflow: 'hidden'
    },
    legendItemInactive: {
      backgroundColor: '#f8fafc',
      border: '2px solid #e2e8f0',
      transform: 'scale(1)'
    },
    legendItemActive: {
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      border: '2px solid transparent',
      transform: 'scale(1.05)',
      boxShadow: '0 10px 25px rgba(102, 126, 234, 0.4)'
    },
    legendEmoji: {
      fontSize: '2rem',
      marginBottom: '0.5rem',
      transition: 'transform 0.3s ease'
    },
    legendName: {
      fontSize: '0.85rem',
      fontWeight: '700',
      marginBottom: '0.25rem',
      transition: 'color 0.3s ease'
    },
    legendNameActive: {
      color: 'white'
    },
    legendNameInactive: {
      color: '#374151'
    },
    legendValue: {
      fontSize: '0.7rem',
      transition: 'color 0.3s ease'
    },
    legendValueActive: {
      color: 'rgba(255, 255, 255, 0.9)'
    },
    legendValueInactive: {
      color: '#6b7280'
    },
    lastSpoken: {
      marginTop: '2rem',
      background: 'linear-gradient(135deg, rgba(134, 239, 172, 0.3), rgba(74, 222, 128, 0.3))',
      backdropFilter: 'blur(10px)',
      border: '2px solid rgba(74, 222, 128, 0.5)',
      borderRadius: '1rem',
      padding: '1.25rem',
      textAlign: 'center',
      animation: 'slideInUp 0.5s ease-out',
      boxShadow: '0 10px 25px rgba(74, 222, 128, 0.2)'
    },
    lastSpokenText: {
      fontSize: '1rem',
      color: 'white',
      fontWeight: '600',
      textShadow: '0 2px 4px rgba(0, 0, 0, 0.2)'
    },
    // Voice recognition styles
    voiceContainer: {
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      backdropFilter: 'blur(20px)',
      borderRadius: '1.5rem',
      boxShadow: '0 25px 50px rgba(0, 0, 0, 0.25)',
      padding: '2rem',
      border: '1px solid rgba(255, 255, 255, 0.5)',
      animation: 'fadeInUp 0.9s ease-out'
    },
    voiceHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '1.5rem',
      flexWrap: 'wrap',
      gap: '1rem'
    },
    voiceTitle: {
      fontSize: '1.5rem',
      fontWeight: '700',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent'
    },
    voiceButton: {
      background: isListening
        ? 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'
        : 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
      color: 'white',
      border: 'none',
      borderRadius: '50px',
      padding: '0.75rem 1.5rem',
      fontSize: '1rem',
      fontWeight: '700',
      cursor: 'pointer',
      boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)',
      transition: 'all 0.3s ease',
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem'
    },
    voiceDisplay: {
      background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.1), rgba(118, 75, 162, 0.1))',
      border: isListening ? '2px solid rgba(239, 68, 68, 0.5)' : '2px solid rgba(102, 126, 234, 0.3)',
      borderRadius: '1rem',
      padding: '1.5rem',
      minHeight: '100px',
      marginBottom: '1rem',
      transition: 'all 0.3s ease'
    },
    voiceText: {
      fontSize: '1.25rem',
      color: '#374151',
      fontWeight: '600',
      lineHeight: '1.6',
      minHeight: '50px'
    },
    voiceStatus: {
      fontSize: '0.875rem',
      color: isListening ? '#ef4444' : '#6b7280',
      fontStyle: 'italic',
      marginTop: '0.5rem',
      fontWeight: '600'
    },
    lastCommand: {
      background: 'linear-gradient(135deg, rgba(74, 222, 128, 0.2), rgba(34, 197, 94, 0.2))',
      border: '2px solid rgba(34, 197, 94, 0.4)',
      borderRadius: '1rem',
      padding: '1rem',
      textAlign: 'center'
    },
    lastCommandText: {
      fontSize: '0.875rem',
      color: '#374151',
      fontWeight: '600'
    }
  };

  const legendItems = [
    { value: 0, name: 'Angry', emoji: '😠' },
    { value: 1, name: 'Stop', emoji: '✋' },
    { value: 2, name: 'Peace/Happy', emoji: '✌️😊' },
    { value: 4, name: 'Good', emoji: '👌' },
    { value: 5, name: 'Hungry', emoji: '🍔' },
    { value: 6, name: 'Okay/Fine', emoji: '👍' }
  ];

  return (
    <div style={styles.container}>
      <div style={styles.backgroundPattern}></div>
      <style>
        {`
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
          }
          @keyframes fadeInDown {
            from { opacity: 0; transform: translateY(-30px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes fadeInUp {
            from { opacity: 0; transform: translateY(30px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes slideInUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes bounce {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-10px); }
          }
          @keyframes shine {
            0% { left: -100%; }
            50%, 100% { left: 100%; }
          }
          .data-card:hover, .sensor-card:hover {
            transform: translateY(-3px) scale(1.02);
          }
          .legend-item:hover .legend-emoji {
            transform: scale(1.2) rotate(10deg);
          }
          .suggestion-item:hover {
            transform: translateX(5px);
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          }
          @media (max-width: 1200px) {
            .top-section { grid-template-columns: 1fr !important; }
          }
          @media (max-width: 768px) {
            .data-grid, .sensor-grid, .legend-grid { grid-template-columns: repeat(2, 1fr) !important; }
          }
          @media (max-width: 480px) {
            .sensor-grid, .legend-grid { grid-template-columns: 1fr !important; }
          }
        `}
      </style>
      <div style={styles.wrapper}>
        <div style={styles.header}>
          <h1 style={styles.title}>🎯 AI-Powered Health Monitor</h1>
          <div style={styles.statusContainer}>
            <div style={styles.statusDot}></div>
            <span style={styles.statusText}>
              {isConnected ? '● Connected to Firebase' : '● Disconnected'}
            </span>
          </div>
        </div>

        <div style={styles.topSection} className="top-section">
          <div style={styles.mainCard}>
            <div style={styles.gestureDisplay}>
              <div style={styles.gestureShine}></div>
              <div style={styles.gestureEmoji}>{getEmoji(gesture)}</div>
              <h2 style={styles.gestureName}>{gesture || 'Waiting...'}</h2>
              <p style={styles.gestureLabel}>Current Gesture</p>
            </div>

            <div style={styles.dataGrid} className="data-grid">
              <div style={{ ...styles.dataCard, ...styles.flexCard }} className="data-card">
                <div style={styles.cardGlow}></div>
                <div style={styles.dataLabel}>📊 Flex Value</div>
                <div style={styles.dataValue}>{flexValue !== null ? flexValue : '-'}</div>
              </div>

              <div style={{ ...styles.dataCard, ...styles.messageCard }} className="data-card">
                <div style={styles.cardGlow}></div>
                <div style={styles.dataLabel}>💬 Message</div>
                <div style={styles.messageValue}>{message || 'No message'}</div>
              </div>
            </div>

            <div style={{ marginBottom: '0' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#374151', marginBottom: '1rem' }}>
                🏥 Health Monitoring Sensors
              </h3>
              <div style={styles.sensorGrid} className="sensor-grid">
                <div style={styles.sensorCard} className="sensor-card">
                  <div style={styles.sensorIcon}>❤️</div>
                  <div style={styles.sensorLabel}>Heart Rate</div>
                  <div style={styles.sensorValue}>
                    {sensorData.hr !== null ? sensorData.hr : '-'}
                    <span style={styles.sensorUnit}> bpm</span>
                  </div>
                </div>

                <div style={styles.sensorCard} className="sensor-card">
                  <div style={styles.sensorIcon}>🫁</div>
                  <div style={styles.sensorLabel}>Blood Oxygen</div>
                  <div style={styles.sensorValue}>
                    {sensorData.spo2 !== null ? sensorData.spo2 : '-'}
                    <span style={styles.sensorUnit}> %</span>
                  </div>
                </div>

                <div style={styles.sensorCard} className="sensor-card">
                  <div style={styles.sensorIcon}>🩺</div>
                  <div style={styles.sensorLabel}>Blood Pressure</div>
                  <div style={{ ...styles.sensorValue, fontSize: '1.25rem' }}>
                    {sensorData.bp || '-'}
                  </div>
                </div>

                <div style={styles.sensorCard} className="sensor-card">
                  <div style={styles.sensorIcon}>🌡️</div>
                  <div style={styles.sensorLabel}>Temperature</div>
                  <div style={styles.sensorValue}>
                    {sensorData.temp !== null ? sensorData.temp : '-'}
                    <span style={styles.sensorUnit}> °C</span>
                  </div>
                </div>

                <div style={styles.sensorCard} className="sensor-card">
                  <div style={styles.sensorIcon}>💧</div>
                  <div style={styles.sensorLabel}>Humidity</div>
                  <div style={styles.sensorValue}>
                    {sensorData.humidity !== null ? sensorData.humidity : '-'}
                    <span style={styles.sensorUnit}> %</span>
                  </div>
                </div>

                <div style={styles.sensorCard} className="sensor-card">
                  <div style={styles.sensorIcon}>📐</div>
                  <div style={styles.sensorLabel}>Angle</div>
                  <div style={styles.sensorValue}>
                    {sensorData.angle !== null ? sensorData.angle.toFixed(2) : '-'}
                    <span style={styles.sensorUnit}> °</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div style={styles.emotionCard}>
            <div style={styles.emotionHeader}>
              <h3 style={styles.emotionTitle}>🧠 AI Emotion Analysis</h3>
              <div style={styles.emotionLevel}>{emotionState.emoji}</div>
              <div style={{ ...styles.emotionLabel, color: emotionState.color }}>
                {emotionState.level}
              </div>
              <div style={styles.emotionScore}>
                Stress Score: {emotionState.score}/100
              </div>
            </div>
            <div>
              <h4 style={{ fontSize: '1rem', fontWeight: '700', color: '#374151', marginBottom: '1rem' }}>
                📋 Health Recommendations
              </h4>
              <ul style={styles.suggestionsList}>
                {emotionState.suggestions.map((suggestion, index) => (
                  <li
                    key={index}
                    style={styles.suggestionItem}
                    className="suggestion-item"
                  >
                    {suggestion}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div style={styles.legendCard}>
          <h3 style={styles.legendTitle}>📋 Gesture Reference Guide</h3>
          <div style={styles.legendGrid} className="legend-grid">
            {legendItems.map((item) => {
              const isActive = flexValue === item.value;
              return (
                <div
                  key={item.value}
                  className="legend-item"
                  style={{
                    ...styles.legendItem,
                    ...(isActive ? styles.legendItemActive : styles.legendItemInactive)
                  }}
                >
                  <div style={styles.legendEmoji} className="legend-emoji">{item.emoji}</div>
                  <div style={{
                    ...styles.legendName,
                    ...(isActive ? styles.legendNameActive : styles.legendNameInactive)
                  }}>{item.name}</div>
                  <div style={{
                    ...styles.legendValue,
                    ...(isActive ? styles.legendValueActive : styles.legendValueInactive)
                  }}>Value: {item.value}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Voice Recognition Section */}
        <div style={styles.voiceContainer}>
          <div style={styles.voiceHeader}>
            <h3 style={styles.voiceTitle}>🎤 Voice Recognition System</h3>
            <button
              style={styles.voiceButton}
              onClick={toggleListening}
              onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
              onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              {isListening ? '⏸️ Stop Listening' : '🎤 Start Listening'}
            </button>
          </div>

          <div style={styles.voiceDisplay}>
            <div style={styles.voiceText}>
              {voiceInput || 'Click "Start Listening" and say something... (e.g., "Hello", "How are you")'}
            </div>
            <div style={styles.voiceStatus}>
              {isListening ? '🔴 Listening... Speak now!' : '⚪ Not listening - Click button to start'}
            </div>
          </div>

          {lastVoiceCommand && (
            <div style={styles.lastCommand}>
              <div style={styles.lastCommandText}>
                ✅ Last command sent to Firebase: "{lastVoiceCommand}"
              </div>
            </div>
          )}
        </div>

        {lastSpoken && (
          <div style={styles.lastSpoken}>
            <p style={styles.lastSpokenText}>
              🔊 Last spoken: <span style={{ fontWeight: '800' }}>"{lastSpoken}"</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default GestureDashboard;
