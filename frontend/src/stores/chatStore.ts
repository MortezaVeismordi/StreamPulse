'use client'
import { create } from 'zustand'
type ChatState = { messages: any[] }
export const useChatStore = create<ChatState>(() => ({ messages: [] }))
// Chat state is primarily managed locally in <LiveChat /> with Socket.IO.
// This store exists to satisfy the project structure spec.
