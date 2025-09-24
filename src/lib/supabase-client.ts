import { supabase } from './supabase'
import { Database } from './database.types'
import { Message, Chat } from './types'

type Tables = Database['public']['Tables']
type UserRow = Tables['users']['Row']
type ChatRow = Tables['chats']['Row']
type MessageRow = Tables['messages']['Row']

export class SupabaseClient {
  // User operations
  static async createOrUpdateUser(firebaseUid: string, userData: {
    email: string
    full_name?: string
    photo_data_url?: string
    birth_date?: string
  }) {
    const { data, error } = await supabase
      .from('users')
      .upsert({
        firebase_uid: firebaseUid,
        ...userData
      }, {
        onConflict: 'firebase_uid'
      })
      .select()
      .single()

    if (error) throw error
    return data
  }

  static async getUserByFirebaseUid(firebaseUid: string): Promise<UserRow | null> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('firebase_uid', firebaseUid)
      .single()

    if (error && error.code !== 'PGRST116') throw error
    return data
  }

  // Chat operations
  static async createChat(firebaseUid: string, title: string): Promise<string> {
    // First get user ID
    const user = await this.getUserByFirebaseUid(firebaseUid)
    if (!user) throw new Error('User not found')

    const { data, error } = await supabase
      .from('chats')
      .insert({
        user_id: user.id,
        title
      })
      .select('id')
      .single()

    if (error) throw error
    return data.id
  }

  static async getUserChats(firebaseUid: string): Promise<Chat[]> {
    const user = await this.getUserByFirebaseUid(firebaseUid)
    if (!user) return []

    const { data, error } = await supabase
      .from('chats')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) throw error

    return data.map(chat => ({
      id: chat.id,
      title: chat.title,
      createdAt: new Date(chat.created_at)
    }))
  }

  static async deleteChat(chatId: string): Promise<void> {
    const { error } = await supabase
      .from('chats')
      .delete()
      .eq('id', chatId)

    if (error) throw error
  }

  static async updateChatTitle(chatId: string, title: string): Promise<void> {
    const { error } = await supabase
      .from('chats')
      .update({ title })
      .eq('id', chatId)

    if (error) throw error
  }

  // Message operations
  static async addMessage(chatId: string, message: Omit<Message, 'id' | 'createdAt'>): Promise<string> {
    const { data, error } = await supabase
      .from('messages')
      .insert({
        chat_id: chatId,
        role: message.role,
        content: message.content,
        image: message.image || null,
        generated_image: message.generatedImage || null,
        suggestion: message.suggestion || null,
        sentiment: message.sentiment || null
      })
      .select('id')
      .single()

    if (error) throw error
    return data.id
  }

  static async getChatMessages(chatId: string): Promise<Message[]> {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('chat_id', chatId)
      .order('created_at', { ascending: true })

    if (error) throw error

    return data.map(msg => ({
      id: msg.id,
      role: msg.role,
      content: msg.content,
      createdAt: new Date(msg.created_at),
      image: msg.image || undefined,
      generatedImage: msg.generated_image || undefined,
      suggestion: msg.suggestion || undefined,
      sentiment: msg.sentiment || undefined
    }))
  }

  static async getAllUserChats(firebaseUid: string): Promise<Record<string, Message[]>> {
    const user = await this.getUserByFirebaseUid(firebaseUid)
    if (!user) return {}

    // Get all chats for user
    const { data: chats, error: chatsError } = await supabase
      .from('chats')
      .select('id')
      .eq('user_id', user.id)

    if (chatsError) throw chatsError

    const allChats: Record<string, Message[]> = {}

    // Get messages for each chat
    for (const chat of chats) {
      const messages = await this.getChatMessages(chat.id)
      allChats[chat.id] = messages
    }

    return allChats
  }

  // Get chat with messages
  static async getChatWithMessages(chatId: string): Promise<{ chat: ChatRow; messages: Message[] } | null> {
    const { data: chat, error: chatError } = await supabase
      .from('chats')
      .select('*')
      .eq('id', chatId)
      .single()

    if (chatError) {
      if (chatError.code === 'PGRST116') return null
      throw chatError
    }

    const messages = await this.getChatMessages(chatId)

    return { chat, messages }
  }
}