import { useState, useEffect, useRef } from 'react'
import './MedicineChat.css'
import doctorNutella from '../public/images/doctor_nutella.png'

const MedicineChat = () => {
  const [messages, setMessages] = useState([
    { id: 1, type: 'bot', text: 'สวัสดีฉัน Dr.nutella ฉันสามารถช่วยบอกคุณ เกี่ยวกับอาการป่วยของคุณได้ พร้อมบอกวิธีในการรักษา คุณสามารถบอกได้เลย!!!' }
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef(null)

  // Handle HTTP chat request
  const handleHttpChat = async (userMessage) => {
    try {
      const response = await fetch('https://interpretation-integral-homes-eternal.trycloudflare.com/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessage,
          temperature: 0.7
        })
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      return data.response
    } catch (error) {
      console.error('Error:', error)
      throw error
    }
  }

  // Handle sending message
  const handleSendMessage = (e) => {
    e.preventDefault()

    if (input.trim() === '') return

    const userMessage = input

    // Add user message
    setMessages(prev => [...prev, { id: Date.now(), type: 'user', text: userMessage }])
    setInput('')
    setIsLoading(true)

    // Use HTTP for chat request
    handleHttpChat(userMessage)
      .then((botResponse) => {
        // Add bot response to messages
        setMessages(prev => [...prev, { id: Date.now() + 1, type: 'bot', text: botResponse }])
        setIsLoading(false)
      })
      .catch(error => {
        console.error('Error:', error)
        const botMessage = {
          id: Date.now() + 1,
          type: 'bot',
          text: 'ขออภัย เกิดข้อผิดพลาดในการเชื่อมต่อ โปรดลองใหม่อีกครั้ง'
        }
        setMessages(prev => [...prev, botMessage])
        setIsLoading(false)
      })
  }

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  return (
    <div className="medicine-chat-container">
      <div className="chat-header">
        <div className="header-content">
          <h1>nutella Ai Medicine Chatbot</h1>
          <p>สอบถามเกี่ยวกับปัญหาสุขภาพของคุณกันเลย!!!</p>
        </div>
      </div>

      <div className="chat-messages">
        {messages.map((message) => (
          <div key={message.id} className={`message ${message.type}`}>
            <div className="message-content">
              {message.type === 'bot' && <img src={doctorNutella} alt="Doctor" className="bot-icon" />}
              {message.type === 'user' && <span className="user-icon">👤</span>}
              <span className="message-text">{message.text}</span>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="message bot">
            <div className="message-content">
              <img src={doctorNutella} alt="Doctor" className="bot-icon" />
              <span className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form className="chat-input-form" onSubmit={handleSendMessage}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="สอบถามเกี่ยวอาการของคุณ..."
          className="chat-input"
          disabled={isLoading}
        />
        <button type="submit" className="send-button" disabled={isLoading}>
          {isLoading ? '...' : '→'}
        </button>
      </form>

      <div className="chat-suggestions">
        <p>Try asking about:</p>
        <div className="suggestion-tags">
          <button onClick={() => setInput('วิธีรักษาอาการไอ')}>ไอ</button>
          <button onClick={() => setInput('วิธีรักษาไข้หวัดใหญ่')}>ไข้</button>
          <button onClick={() => setInput('ควรทำอย่างไรเมื่อเป็นไข้หวัดใหญ่')}>ไข้หวัดใหญ่</button>
        </div>
      </div>
    </div>
  )
}

export default MedicineChat
