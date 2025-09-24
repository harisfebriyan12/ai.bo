export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          firebase_uid: string
          email: string
          full_name: string | null
          photo_data_url: string | null
          birth_date: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          firebase_uid: string
          email: string
          full_name?: string | null
          photo_data_url?: string | null
          birth_date?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          firebase_uid?: string
          email?: string
          full_name?: string | null
          photo_data_url?: string | null
          birth_date?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      chats: {
        Row: {
          id: string
          user_id: string
          title: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          created_at?: string
          updated_at?: string
        }
      }
      messages: {
        Row: {
          id: string
          chat_id: string
          role: 'user' | 'bot' | 'system'
          content: string
          image: string | null
          generated_image: string | null
          suggestion: string | null
          sentiment: 'positive' | 'negative' | 'neutral' | null
          created_at: string
        }
        Insert: {
          id?: string
          chat_id: string
          role: 'user' | 'bot' | 'system'
          content: string
          image?: string | null
          generated_image?: string | null
          suggestion?: string | null
          sentiment?: 'positive' | 'negative' | 'neutral' | null
          created_at?: string
        }
        Update: {
          id?: string
          chat_id?: string
          role?: 'user' | 'bot' | 'system'
          content?: string
          image?: string | null
          generated_image?: string | null
          suggestion?: string | null
          sentiment?: 'positive' | 'negative' | 'neutral' | null
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}