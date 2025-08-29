import { useState, useEffect, useRef } from 'react';
import Fuse from 'fuse.js';
import Papa from 'papaparse';
import styles from './Chatbot.module.css';

const Chatbot = () => {
    const [messages, setMessages] = useState([]);
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [chatData, setChatData] = useState([]);
    const [fuse, setFuse] = useState(null);
    const chatBodyRef = useRef(null);

    useEffect(() => {
        // Load CSV data
        const loadChatData = async () => {
            try {
                const response = await fetch('/src/data/university_data.csv');
                const csvText = await response.text();
                
                Papa.parse(csvText, {
                    header: true,
                    complete: (result) => {
                        const data = result.data.filter(row => row.question && row.answer);
                        setChatData(data);
                        
                        // Initialize Fuse for fuzzy search
                        const fuseOptions = {
                            keys: ['question', 'keywords', 'answer'],
                            threshold: 0.4,
                            includeScore: true,
                        };
                        setFuse(new Fuse(data, fuseOptions));
                    }
                });
            } catch (error) {
                console.error('Error loading chat data:', error);
            }
        };

        loadChatData();
    }, []);

    useEffect(() => {
        // Scroll to bottom when new messages are added
        if (chatBodyRef.current) {
            chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
        }
    }, [messages]);

    const findBestAnswer = (userInput) => {
        if (!fuse || !userInput.trim()) {
            return "I'm sorry, I didn't understand your question. Can you please rephrase it?";
        }

        const results = fuse.search(userInput);
        
        if (results.length > 0 && results[0].score < 0.6) {
            return results[0].item.answer;
        }

        // Fallback responses for common greetings
        const lowerInput = userInput.toLowerCase();
        if (lowerInput.includes('hello') || lowerInput.includes('hi') || lowerInput.includes('hey')) {
            return "Hello! Welcome to MAJU University. How can I assist you today? You can ask me about our programs, admissions, campus life, or any other questions about the university.";
        }
        
        if (lowerInput.includes('thank') || lowerInput.includes('thanks')) {
            return "You're welcome! Is there anything else I can help you with regarding MAJU University?";
        }

        if (lowerInput.includes('bye') || lowerInput.includes('goodbye')) {
            return "Thank you for your interest in MAJU University! Feel free to ask if you have any other questions. Have a great day!";
        }

        return "I couldn't find specific information about that. However, you can ask me about our programs, admission requirements, tuition fees, scholarships, campus life, facilities, or contact information. What would you like to know?";
    };

    const handleSendMessage = () => {
        if (!inputValue.trim()) return;

        const userMessage = inputValue.trim();
        setMessages(prev => [...prev, { type: 'user', text: userMessage }]);
        setInputValue('');
        setIsLoading(true);

        // Simulate thinking time
        setTimeout(() => {
            const botResponse = findBestAnswer(userMessage);
            setMessages(prev => [...prev, { type: 'bot', text: botResponse }]);
            setIsLoading(false);
        }, 500);
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleSendMessage();
        }
    };

    const renderInitialMessage = () => (
        <div className={styles.initialMessage}>
            Hi! This is MAJU University's GPT AI and it's here to help you with anything you might need to know about MAJU University,{' '}
            <a href="#" onClick={(e) => e.preventDefault()}>its programs</a>, application process, student experience and more.{' '}
            <a href="#" onClick={(e) => e.preventDefault()}>This chatbot is highly intelligent</a>, so don't hesitate to ask questions in{' '}
            <a href="#" onClick={(e) => e.preventDefault()}>any language you like</a>.{' '}
            <a href="#" onClick={(e) => e.preventDefault()}>Here</a> are a few examples to get you started:
            <ul className={`${styles.messagesList} mt-2 mb-2`}>
                <li>What programs do you recommend if I'm interested in...</li>
                <li>What are the <a href="#" onClick={(e) => e.preventDefault()}>admissions</a> requirements to join MAJU University?</li>
                <li>Are there any <a href="#" onClick={(e) => e.preventDefault()}>financial aid</a> options at MAJU University?</li>
                <li>What is the campus experience like?</li>
            </ul>
            How can I assist you?
        </div>
    );

    return (
        <div className={`container-fluid ${styles.chatbot} py-4`}>
            <h1 className={`fw-bold ${styles.title} mb-4`}>MAJU UNIVERSITY - AI CHAT</h1>
            <div className={styles.chatContainer}>
                <div className={styles.chatHeader}>
                    MAJU UNIVERSITY CHAT
                </div>
                <div className={styles.chatBody} ref={chatBodyRef}>
                    {messages.length === 0 ? (
                        renderInitialMessage()
                    ) : (
                        <>
                            {messages.map((message, index) => (
                                <div key={index} className={`${styles.message} ${
                                    message.type === 'user' ? styles.userMessage : styles.botMessage
                                }`}>
                                    <strong>{message.type === 'user' ? 'You: ' : 'MAJU Bot: '}</strong>
                                    {message.text}
                                </div>
                            ))}
                            {isLoading && (
                                <div className={`${styles.message} ${styles.botMessage}`}>
                                    <strong>MAJU Bot: </strong>
                                    <em>Typing...</em>
                                </div>
                            )}
                        </>
                    )}
                </div>
                <div className={`${styles.chatFooter} d-flex align-items-center`}>
                    <input 
                        type="text" 
                        className={`form-control me-2 ${styles.messageInput}`}
                        placeholder="Write your question here..."
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyPress={handleKeyPress}
                        disabled={isLoading}
                    />
                    <button 
                        className={`btn fw-bold px-4 ${styles.sendButton}`}
                        type="button"
                        onClick={handleSendMessage}
                        disabled={isLoading || !inputValue.trim()}
                    >
                        Send
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Chatbot;