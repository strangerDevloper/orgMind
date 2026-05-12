import { useState, useCallback } from 'react'
import { useMutation } from '@tanstack/react-query'
import { chatApi } from './chatApi'

export function useChat(agentId, orgId) {
  const [messages, setMessages] = useState([])
  const [messageCount, setMessageCount] = useState(null)
  const [messageLimit, setMessageLimit] = useState(null)

  const sendMutation = useMutation({
    mutationFn: (content) =>
      chatApi.sendMessage({ orgId, agentId, content }),
    onSuccess: (data) => {
      // Add assistant message
      setMessages(prev => [...prev, {
        id: Date.now(),
        role: 'assistant',
        content: data.response,
        timestamp: new Date(),
      }])
      // Update message counts
      if (data.messageCount !== undefined) setMessageCount(data.messageCount)
      if (data.messageLimit !== undefined) setMessageLimit(data.messageLimit)
    },
  })

  const sendMessage = useCallback((content) => {
    // Add user message
    setMessages(prev => [...prev, {
      id: Date.now(),
      role: 'user',
      content,
      timestamp: new Date(),
    }])
    sendMutation.mutate(content)
  }, [sendMutation])

  return {
    messages,
    sendMessage,
    isLoading: sendMutation.isPending,
    error: sendMutation.error,
    messageCount,
    messageLimit,
  }
}
