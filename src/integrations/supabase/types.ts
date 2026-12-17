export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      ab_tests: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          ended_at: string | null
          id: string
          name: string
          results_a: Json | null
          results_b: Json | null
          started_at: string | null
          status: string
          target_metric: string
          test_type: string
          traffic_split: number
          updated_at: string
          variant_a: NonNullable<Json>
          variant_b: NonNullable<Json>
          winner: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          ended_at?: string | null
          id?: string
          name: string
          results_a?: Json | null
          results_b?: Json | null
          started_at?: string | null
          status?: string
          target_metric?: string
          test_type?: string
          traffic_split?: number
          updated_at?: string
          variant_a?: NonNullable<Json>
          variant_b?: NonNullable<Json>
          winner?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          ended_at?: string | null
          id?: string
          name?: string
          results_a?: Json | null
          results_b?: Json | null
          started_at?: string | null
          status?: string
          target_metric?: string
          test_type?: string
          traffic_split?: number
          updated_at?: string
          variant_a?: NonNullable<Json>
          variant_b?: NonNullable<Json>
          winner?: string | null
        }
        Relationships: []
      }
      abuse_reports: {
        Row: {
          created_at: string
          description: string | null
          evidence_urls: string[] | null
          id: string
          report_type: string
          reported_user_id: string
          reporter_id: string
          resolution: string | null
          reviewed_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          evidence_urls?: string[] | null
          id?: string
          report_type?: string
          reported_user_id: string
          reporter_id: string
          resolution?: string | null
          reviewed_at?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          evidence_urls?: string[] | null
          id?: string
          report_type?: string
          reported_user_id?: string
          reporter_id?: string
          resolution?: string | null
          reviewed_at?: string | null
          status?: string
        }
        Relationships: []
      }
      account_deletion_requests: {
        Row: {
          completed_at: string | null
          confirmation_token: string | null
          confirmed_at: string | null
          created_at: string
          id: string
          reason: string | null
          scheduled_deletion_at: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          confirmation_token?: string | null
          confirmed_at?: string | null
          created_at?: string
          id?: string
          reason?: string | null
          scheduled_deletion_at?: string | null
          status?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          confirmation_token?: string | null
          confirmed_at?: string | null
          created_at?: string
          id?: string
          reason?: string | null
          scheduled_deletion_at?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      active_calls: {
        Row: {
          accepted_by: string[] | null
          answered_at: string | null
          call_type: string
          callee_id: string
          caller_device_id: string | null
          caller_id: string
          caller_ids: string[] | null
          conversation_id: string
          created_at: string
          declined_by: string[] | null
          ended_at: string | null
          id: string
          is_group: boolean
          protocol_version: number
          room_id: string | null
          room_name: string
          status: string
        }
        ComputedFields: never
        Insert: {
          accepted_by?: string[] | null
          answered_at?: string | null
          call_type?: string
          callee_id: string
          caller_device_id?: string | null
          caller_id: string
          caller_ids?: string[] | null
          conversation_id: string
          created_at?: string
          declined_by?: string[] | null
          ended_at?: string | null
          id?: string
          is_group?: boolean
          protocol_version?: number
          room_id?: string | null
          room_name: string
          status?: string
        }
        Update: {
          accepted_by?: string[] | null
          answered_at?: string | null
          call_type?: string
          callee_id?: string
          caller_device_id?: string | null
          caller_id?: string
          caller_ids?: string[] | null
          conversation_id?: string
          created_at?: string
          declined_by?: string[] | null
          ended_at?: string | null
          id?: string
          is_group?: boolean
          protocol_version?: number
          room_id?: string | null
          room_name?: string
          status?: string
        }
        Relationships: []
      }
      ad_audience_cache: {
        Row: {
          topics: string[]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          topics?: string[]
          updated_at?: string
          user_id: string
        }
        Update: {
          topics?: string[]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ad_audience_sources: {
        Row: {
          author_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          user_id: string
        }
        Update: {
          author_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ad_audience_sources_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "ad_audience_cache"
            referencedColumns: ["user_id"]
          },
        ]
      }
      ad_campaigns: {
        Row: {
          advertiser_id: string
          body: string
          budget: number
          clicks: number
          created_at: string
          cta_text: string | null
          cta_url: string | null
          daily_budget: number | null
          duration_type: string
          ends_at: string
          id: string
          image_url: string | null
          impressions: number
          moderation_reason: string | null
          moderation_status: string | null
          objective: string
          paid_at: string | null
          reach: number
          spent: number
          starts_at: string
          status: string
          target_age_max: number | null
          target_age_min: number | null
          target_audience: Json | null
          target_gender: string | null
          target_interests: string[] | null
          target_location: Json | null
          title: string
          updated_at: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          advertiser_id: string
          body: string
          budget?: number
          clicks?: number
          created_at?: string
          cta_text?: string | null
          cta_url?: string | null
          daily_budget?: number | null
          duration_type?: string
          ends_at: string
          id?: string
          image_url?: string | null
          impressions?: number
          moderation_reason?: string | null
          moderation_status?: string | null
          objective?: string
          paid_at?: string | null
          reach?: number
          spent?: number
          starts_at?: string
          status?: string
          target_age_max?: number | null
          target_age_min?: number | null
          target_audience?: Json | null
          target_gender?: string | null
          target_interests?: string[] | null
          target_location?: Json | null
          title: string
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          advertiser_id?: string
          body?: string
          budget?: number
          clicks?: number
          created_at?: string
          cta_text?: string | null
          cta_url?: string | null
          daily_budget?: number | null
          duration_type?: string
          ends_at?: string
          id?: string
          image_url?: string | null
          impressions?: number
          moderation_reason?: string | null
          moderation_status?: string | null
          objective?: string
          paid_at?: string | null
          reach?: number
          spent?: number
          starts_at?: string
          status?: string
          target_age_max?: number | null
          target_age_min?: number | null
          target_audience?: Json | null
          target_gender?: string | null
          target_interests?: string[] | null
          target_location?: Json | null
          title?: string
          updated_at?: string
          video_url?: string | null
        }
        Relationships: []
      }
      ad_daily_stats: {
        Row: {
          campaign_id: string
          clicks: number
          created_at: string
          id: string
          impressions: number
          reach: number
          spent: number
          stat_date: string
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          clicks?: number
          created_at?: string
          id?: string
          impressions?: number
          reach?: number
          spent?: number
          stat_date?: string
        }
        Update: {
          campaign_id?: string
          clicks?: number
          created_at?: string
          id?: string
          impressions?: number
          reach?: number
          spent?: number
          stat_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "ad_daily_stats_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      ad_interactions: {
        Row: {
          ad_id: string | null
          campaign_id: string
          created_at: string
          id: string
          interaction_day: string
          interaction_type: string
          placement: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ad_id?: string | null
          campaign_id: string
          created_at?: string
          id?: string
          interaction_day?: string
          interaction_type?: string
          placement?: string | null
          user_id: string
        }
        Update: {
          ad_id?: string | null
          campaign_id?: string
          created_at?: string
          id?: string
          interaction_day?: string
          interaction_type?: string
          placement?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ad_interactions_ad_id_fkey"
            columns: ["ad_id"]
            isOneToOne: false
            referencedRelation: "ads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_interactions_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      ad_location_contexts: {
        Row: {
          city: string | null
          country: string | null
          expires_at: string
          preference_revision: string
          region: string | null
          session_id: string
          source: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          country?: string | null
          expires_at?: string
          preference_revision: string
          region?: string | null
          session_id: string
          source: string
          user_id: string
        }
        Update: {
          city?: string | null
          country?: string | null
          expires_at?: string
          preference_revision?: string
          region?: string | null
          session_id?: string
          source?: string
          user_id?: string
        }
        Relationships: []
      }
      ad_sets: {
        Row: {
          advertiser_id: string
          campaign_id: string
          created_at: string
          daily_budget: number | null
          ends_at: string
          id: string
          lifetime_budget: number | null
          name: string
          optimization_goal: string
          placements: string[]
          starts_at: string
          status: string
          target_age_max: number | null
          target_age_min: number | null
          target_gender: string | null
          target_interests: string[] | null
          target_location: Json | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          advertiser_id: string
          campaign_id: string
          created_at?: string
          daily_budget?: number | null
          ends_at?: string
          id?: string
          lifetime_budget?: number | null
          name?: string
          optimization_goal?: string
          placements?: string[]
          starts_at?: string
          status?: string
          target_age_max?: number | null
          target_age_min?: number | null
          target_gender?: string | null
          target_interests?: string[] | null
          target_location?: Json | null
          updated_at?: string
        }
        Update: {
          advertiser_id?: string
          campaign_id?: string
          created_at?: string
          daily_budget?: number | null
          ends_at?: string
          id?: string
          lifetime_budget?: number | null
          name?: string
          optimization_goal?: string
          placements?: string[]
          starts_at?: string
          status?: string
          target_age_max?: number | null
          target_age_min?: number | null
          target_gender?: string | null
          target_interests?: string[] | null
          target_location?: Json | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ad_sets_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      ads: {
        Row: {
          ad_set_id: string
          advertiser_id: string
          clicks: number
          created_at: string
          cta_text: string | null
          cta_url: string | null
          description: string | null
          headline: string
          id: string
          image_url: string | null
          impressions: number
          moderation_reason: string | null
          moderation_status: string
          name: string
          primary_text: string
          reach: number
          spent: number
          status: string
          updated_at: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          ad_set_id: string
          advertiser_id: string
          clicks?: number
          created_at?: string
          cta_text?: string | null
          cta_url?: string | null
          description?: string | null
          headline: string
          id?: string
          image_url?: string | null
          impressions?: number
          moderation_reason?: string | null
          moderation_status?: string
          name?: string
          primary_text: string
          reach?: number
          spent?: number
          status?: string
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          ad_set_id?: string
          advertiser_id?: string
          clicks?: number
          created_at?: string
          cta_text?: string | null
          cta_url?: string | null
          description?: string | null
          headline?: string
          id?: string
          image_url?: string | null
          impressions?: number
          moderation_reason?: string | null
          moderation_status?: string
          name?: string
          primary_text?: string
          reach?: number
          spent?: number
          status?: string
          updated_at?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ads_ad_set_id_fkey"
            columns: ["ad_set_id"]
            isOneToOne: false
            referencedRelation: "ad_sets"
            referencedColumns: ["id"]
          },
        ]
      }
      aegis_call_invitations: {
        Row: {
          call_id: string
          created_at: string
          encrypted_call_key: string
          recipient_device_id: string
          recipient_user_id: string
          responded_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          call_id: string
          created_at?: string
          encrypted_call_key: string
          recipient_device_id: string
          recipient_user_id: string
          responded_at?: string | null
          status?: string
        }
        Update: {
          call_id?: string
          created_at?: string
          encrypted_call_key?: string
          recipient_device_id?: string
          recipient_user_id?: string
          responded_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "aegis_call_invitations_call_id_fkey"
            columns: ["call_id"]
            isOneToOne: false
            referencedRelation: "active_calls"
            referencedColumns: ["id"]
          },
        ]
      }
      aegis_chat_pin_reset_challenges: {
        Row: {
          authorization_expires_at: string | null
          authorization_hash: string | null
          authorized_at: string | null
          authorized_device_id: string | null
          burst_request_count: number
          burst_window_started_at: string
          challenge_id: string
          code_expires_at: string | null
          code_hash: string | null
          code_salt: string | null
          consumed_at: string | null
          daily_request_count: number
          daily_window_started_at: string
          failed_attempts: number
          last_sent_at: string | null
          locked_until: string | null
          requested_at: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          authorization_expires_at?: string | null
          authorization_hash?: string | null
          authorized_at?: string | null
          authorized_device_id?: string | null
          burst_request_count?: number
          burst_window_started_at?: string
          challenge_id?: string
          code_expires_at?: string | null
          code_hash?: string | null
          code_salt?: string | null
          consumed_at?: string | null
          daily_request_count?: number
          daily_window_started_at?: string
          failed_attempts?: number
          last_sent_at?: string | null
          locked_until?: string | null
          requested_at?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          authorization_expires_at?: string | null
          authorization_hash?: string | null
          authorized_at?: string | null
          authorized_device_id?: string | null
          burst_request_count?: number
          burst_window_started_at?: string
          challenge_id?: string
          code_expires_at?: string | null
          code_hash?: string | null
          code_salt?: string | null
          consumed_at?: string | null
          daily_request_count?: number
          daily_window_started_at?: string
          failed_attempts?: number
          last_sent_at?: string | null
          locked_until?: string | null
          requested_at?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      aegis_device_inbox: {
        Row: {
          acked_at: string | null
          available_at: string
          copy_id: string
          created_at: string
          expires_at: string
          last_synced_at: string | null
          message_id: string
          read_at: string | null
          recipient_device_id: string
          recipient_user_id: string
          state: string
          sync_attempt_count: number
        }
        ComputedFields: never
        Insert: {
          acked_at?: string | null
          available_at?: string
          copy_id: string
          created_at?: string
          expires_at?: string
          last_synced_at?: string | null
          message_id: string
          read_at?: string | null
          recipient_device_id: string
          recipient_user_id: string
          state?: string
          sync_attempt_count?: number
        }
        Update: {
          acked_at?: string | null
          available_at?: string
          copy_id?: string
          created_at?: string
          expires_at?: string
          last_synced_at?: string | null
          message_id?: string
          read_at?: string | null
          recipient_device_id?: string
          recipient_user_id?: string
          state?: string
          sync_attempt_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "aegis_device_inbox_copy_id_fkey"
            columns: ["copy_id"]
            isOneToOne: true
            referencedRelation: "message_device_copies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "aegis_device_inbox_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      aegis_pin_continuity_vault: {
        Row: {
          ciphertext: string
          created_at: string
          generation: number
          iv: string
          updated_at: string
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          ciphertext: string
          created_at?: string
          generation?: number
          iv: string
          updated_at?: string
          user_id: string
          version: number
        }
        Update: {
          ciphertext?: string
          created_at?: string
          generation?: number
          iv?: string
          updated_at?: string
          user_id?: string
          version?: number
        }
        Relationships: []
      }
      aegis_recovery_vaults: {
        Row: {
          ciphertext: string
          created_at: string
          generation: number
          identity_fingerprint: string
          kdf_salt: string
          nonce: string
          protocol_version: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ciphertext: string
          created_at?: string
          generation: number
          identity_fingerprint: string
          kdf_salt: string
          nonce: string
          protocol_version: number
          updated_at?: string
          user_id: string
        }
        Update: {
          ciphertext?: string
          created_at?: string
          generation?: number
          identity_fingerprint?: string
          kdf_salt?: string
          nonce?: string
          protocol_version?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      aegis_user_route_versions: {
        Row: {
          route_version: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          route_version?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          route_version?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      aegis_view_once_consumptions: {
        Row: {
          claim_token: string
          consumed_at: string
          device_id: string
          message_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          claim_token: string
          consumed_at?: string
          device_id: string
          message_id: string
          user_id: string
        }
        Update: {
          claim_token?: string
          consumed_at?: string
          device_id?: string
          message_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "aegis_view_once_consumptions_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      aegis_view_once_payloads: {
        Row: {
          claim_expires_at: string | null
          claim_token: string | null
          claimed_device_id: string | null
          conversation_id: string
          created_at: string
          device_copies: NonNullable<Json>
          image_url: string
          message_id: string
          parent_body: string
          recipient_user_id: string
          sender_user_id: string
        }
        ComputedFields: never
        Insert: {
          claim_expires_at?: string | null
          claim_token?: string | null
          claimed_device_id?: string | null
          conversation_id: string
          created_at?: string
          device_copies: NonNullable<Json>
          image_url: string
          message_id: string
          parent_body: string
          recipient_user_id: string
          sender_user_id: string
        }
        Update: {
          claim_expires_at?: string | null
          claim_token?: string | null
          claimed_device_id?: string | null
          conversation_id?: string
          created_at?: string
          device_copies?: NonNullable<Json>
          image_url?: string
          message_id?: string
          parent_body?: string
          recipient_user_id?: string
          sender_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "aegis_view_once_payloads_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_agent_conversations: {
        Row: {
          agent_id: string
          created_at: string
          id: string
          title: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          created_at?: string
          id?: string
          title?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          agent_id?: string
          created_at?: string
          id?: string
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_agent_conversations_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "ai_agents"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_agent_messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          role: string
        }
        ComputedFields: never
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          role?: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_agent_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "ai_agent_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_agent_usage: {
        Row: {
          agent_id: string
          created_at: string
          id: string
          message_count: number
          usage_date: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          created_at?: string
          id?: string
          message_count?: number
          usage_date?: string
          user_id: string
        }
        Update: {
          agent_id?: string
          created_at?: string
          id?: string
          message_count?: number
          usage_date?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_agent_usage_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "ai_agents"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_agents: {
        Row: {
          category: string
          created_at: string
          description: string | null
          free_messages_per_day: number
          icon: string
          id: string
          is_active: boolean
          is_premium: boolean
          name: string
          slug: string
          sort_order: number
          system_prompt: string
          updated_at: string
          welcome_message: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          description?: string | null
          free_messages_per_day?: number
          icon?: string
          id?: string
          is_active?: boolean
          is_premium?: boolean
          name: string
          slug: string
          sort_order?: number
          system_prompt: string
          updated_at?: string
          welcome_message?: string | null
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          free_messages_per_day?: number
          icon?: string
          id?: string
          is_active?: boolean
          is_premium?: boolean
          name?: string
          slug?: string
          sort_order?: number
          system_prompt?: string
          updated_at?: string
          welcome_message?: string | null
        }
        Relationships: []
      }
      ai_engine_events: {
        Row: {
          action: string | null
          created_at: string
          id: string
          latency_ms: number
          module_id: string
          source: string
          success: boolean
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action?: string | null
          created_at?: string
          id?: string
          latency_ms?: number
          module_id: string
          source: string
          success?: boolean
          user_id?: string | null
        }
        Update: {
          action?: string | null
          created_at?: string
          id?: string
          latency_ms?: number
          module_id?: string
          source?: string
          success?: boolean
          user_id?: string | null
        }
        Relationships: []
      }
      ai_feedback: {
        Row: {
          ai_decision: string
          created_at: string
          human_decision: string
          id: string
          original_text: string
          reason: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_decision: string
          created_at?: string
          human_decision: string
          id?: string
          original_text: string
          reason?: string | null
          user_id: string
        }
        Update: {
          ai_decision?: string
          created_at?: string
          human_decision?: string
          id?: string
          original_text?: string
          reason?: string | null
          user_id?: string
        }
        Relationships: []
      }
      ai_learned_rules: {
        Row: {
          created_at: string
          id: string
          pattern: string | null
          rule: string
          source_feedback_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          pattern?: string | null
          rule: string
          source_feedback_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          pattern?: string | null
          rule?: string
          source_feedback_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_learned_rules_source_feedback_id_fkey"
            columns: ["source_feedback_id"]
            isOneToOne: false
            referencedRelation: "ai_feedback"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_metrics_log: {
        Row: {
          created_at: string
          id: string
          metadata: Json | null
          metric_type: string
          module_id: string
          value: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          metadata?: Json | null
          metric_type?: string
          module_id: string
          value?: number
        }
        Update: {
          created_at?: string
          id?: string
          metadata?: Json | null
          metric_type?: string
          module_id?: string
          value?: number
        }
        Relationships: []
      }
      ai_moderation_cache: {
        Row: {
          content_hash: string
          created_at: string
          expires_at: string
          id: string
          result: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          content_hash: string
          created_at?: string
          expires_at?: string
          id?: string
          result: NonNullable<Json>
        }
        Update: {
          content_hash?: string
          created_at?: string
          expires_at?: string
          id?: string
          result?: NonNullable<Json>
        }
        Relationships: []
      }
      ai_usage_reservations: {
        Row: {
          agent_id: string
          created_at: string
          request_id: string
          state: string
          usage_date: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          created_at?: string
          request_id: string
          state?: string
          usage_date: string
          user_id: string
        }
        Update: {
          agent_id?: string
          created_at?: string
          request_id?: string
          state?: string
          usage_date?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_usage_reservations_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "ai_agents"
            referencedColumns: ["id"]
          },
        ]
      }
      album_media: {
        Row: {
          album_id: string
          caption: string | null
          created_at: string
          id: string
          media_type: string
          media_url: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          album_id: string
          caption?: string | null
          created_at?: string
          id?: string
          media_type?: string
          media_url: string
          user_id: string
        }
        Update: {
          album_id?: string
          caption?: string | null
          created_at?: string
          id?: string
          media_type?: string
          media_url?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "album_media_album_id_fkey"
            columns: ["album_id"]
            isOneToOne: false
            referencedRelation: "albums"
            referencedColumns: ["id"]
          },
        ]
      }
      albums: {
        Row: {
          cover_url: string | null
          created_at: string
          description: string | null
          id: string
          name: string
          privacy: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cover_url?: string | null
          created_at?: string
          description?: string | null
          id?: string
          name: string
          privacy?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          cover_url?: string | null
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          privacy?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      anonymous_wall_messages: {
        Row: {
          author_id: string
          created_at: string
          id: string
          is_approved: boolean
          message: string
          target_user_id: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          created_at?: string
          id?: string
          is_approved?: boolean
          message: string
          target_user_id: string
        }
        Update: {
          author_id?: string
          created_at?: string
          id?: string
          is_approved?: boolean
          message?: string
          target_user_id?: string
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          conversation_id: string | null
          created_at: string
          device_fingerprint: string | null
          event_type: string
          id: string
          live_id: string | null
          media_id: string | null
          metadata: Json | null
          post_id: string | null
          reason_code: string | null
          status: string | null
          target_user_id: string | null
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          conversation_id?: string | null
          created_at?: string
          device_fingerprint?: string | null
          event_type: string
          id?: string
          live_id?: string | null
          media_id?: string | null
          metadata?: Json | null
          post_id?: string | null
          reason_code?: string | null
          status?: string | null
          target_user_id?: string | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          conversation_id?: string | null
          created_at?: string
          device_fingerprint?: string | null
          event_type?: string
          id?: string
          live_id?: string | null
          media_id?: string | null
          metadata?: Json | null
          post_id?: string | null
          reason_code?: string | null
          status?: string | null
          target_user_id?: string | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      backup_pin_state: {
        Row: {
          attempts_count: number
          attempts_window_start: string
          created_at: string
          kdf_version: number
          locked_until: string | null
          pin_wrap_master: string
          salt: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempts_count?: number
          attempts_window_start?: string
          created_at?: string
          kdf_version?: number
          locked_until?: string | null
          pin_wrap_master: string
          salt: string
          updated_at?: string
          user_id: string
        }
        Update: {
          attempts_count?: number
          attempts_window_start?: string
          created_at?: string
          kdf_version?: number
          locked_until?: string | null
          pin_wrap_master?: string
          salt?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      banned_emails: {
        Row: {
          associated_user_id: string | null
          banned_at: string
          banned_by: string
          email: string
          id: string
          is_active: boolean
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          associated_user_id?: string | null
          banned_at?: string
          banned_by: string
          email: string
          id?: string
          is_active?: boolean
          reason?: string | null
        }
        Update: {
          associated_user_id?: string | null
          banned_at?: string
          banned_by?: string
          email?: string
          id?: string
          is_active?: boolean
          reason?: string | null
        }
        Relationships: []
      }
      banned_ips: {
        Row: {
          banned_at: string
          banned_by: string
          expires_at: string | null
          id: string
          ip_address: string
          is_active: boolean
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          banned_at?: string
          banned_by: string
          expires_at?: string | null
          id?: string
          ip_address: string
          is_active?: boolean
          reason?: string | null
        }
        Update: {
          banned_at?: string
          banned_by?: string
          expires_at?: string | null
          id?: string
          ip_address?: string
          is_active?: boolean
          reason?: string | null
        }
        Relationships: []
      }
      banned_users: {
        Row: {
          banned_at: string
          banned_by: string
          expires_at: string | null
          id: string
          is_active: boolean
          reason: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          banned_at?: string
          banned_by: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          reason?: string | null
          user_id: string
        }
        Update: {
          banned_at?: string
          banned_by?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          reason?: string | null
          user_id?: string
        }
        Relationships: []
      }
      call_history: {
        Row: {
          call_id: string | null
          call_type: string
          callee_id: string
          caller_id: string
          conversation_id: string
          duration_seconds: number
          ended_at: string
          final_status: string
          id: string
          is_group: boolean
          participants: string[] | null
          started_at: string
        }
        ComputedFields: never
        Insert: {
          call_id?: string | null
          call_type?: string
          callee_id: string
          caller_id: string
          conversation_id: string
          duration_seconds?: number
          ended_at?: string
          final_status: string
          id?: string
          is_group?: boolean
          participants?: string[] | null
          started_at?: string
        }
        Update: {
          call_id?: string | null
          call_type?: string
          callee_id?: string
          caller_id?: string
          conversation_id?: string
          duration_seconds?: number
          ended_at?: string
          final_status?: string
          id?: string
          is_group?: boolean
          participants?: string[] | null
          started_at?: string
        }
        Relationships: []
      }
      cart_items: {
        Row: {
          created_at: string
          id: string
          product_id: string
          quantity: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          product_id: string
          quantity?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          product_id?: string
          quantity?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cart_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      challenge_participants: {
        Row: {
          challenge_id: string
          id: string
          joined_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          challenge_id: string
          id?: string
          joined_at?: string
          user_id: string
        }
        Update: {
          challenge_id?: string
          id?: string
          joined_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "challenge_participants_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
        ]
      }
      challenge_submissions: {
        Row: {
          challenge_id: string
          content: string | null
          created_at: string
          id: string
          image_url: string | null
          user_id: string
          votes: number
        }
        ComputedFields: never
        Insert: {
          challenge_id: string
          content?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          user_id: string
          votes?: number
        }
        Update: {
          challenge_id?: string
          content?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          user_id?: string
          votes?: number
        }
        Relationships: [
          {
            foreignKeyName: "challenge_submissions_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
        ]
      }
      challenges: {
        Row: {
          challenge_type: string
          created_at: string
          creator_id: string
          description: string | null
          ends_at: string
          id: string
          image_url: string | null
          starts_at: string
          title: string
        }
        ComputedFields: never
        Insert: {
          challenge_type?: string
          created_at?: string
          creator_id: string
          description?: string | null
          ends_at: string
          id?: string
          image_url?: string | null
          starts_at?: string
          title: string
        }
        Update: {
          challenge_type?: string
          created_at?: string
          creator_id?: string
          description?: string | null
          ends_at?: string
          id?: string
          image_url?: string | null
          starts_at?: string
          title?: string
        }
        Relationships: []
      }
      comment_likes: {
        Row: {
          comment_id: string
          created_at: string
          id: string
          reaction_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          comment_id: string
          created_at?: string
          id?: string
          reaction_type?: string
          user_id: string
        }
        Update: {
          comment_id?: string
          created_at?: string
          id?: string
          reaction_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "comment_likes_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: false
            referencedRelation: "comments"
            referencedColumns: ["id"]
          },
        ]
      }
      comment_moderation_alerts: {
        Row: {
          ai_reasoning: string | null
          category: string
          comment_id: string | null
          created_at: string
          evidence_text: string
          id: string
          post_id: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          severity: string
          status: string
          strike_count: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_reasoning?: string | null
          category: string
          comment_id?: string | null
          created_at?: string
          evidence_text: string
          id?: string
          post_id?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          severity?: string
          status?: string
          strike_count?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          ai_reasoning?: string | null
          category?: string
          comment_id?: string | null
          created_at?: string
          evidence_text?: string
          id?: string
          post_id?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          severity?: string
          status?: string
          strike_count?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "comment_moderation_alerts_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: false
            referencedRelation: "comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comment_moderation_alerts_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "feed_posts_enriched"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comment_moderation_alerts_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      comments: {
        Row: {
          body: string
          created_at: string
          id: string
          is_zeus_reply: boolean
          parent_id: string | null
          post_id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          is_zeus_reply?: boolean
          parent_id?: string | null
          post_id: string
          user_id?: string | null
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          is_zeus_reply?: boolean
          parent_id?: string | null
          post_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "feed_posts_enriched"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      content_strikes: {
        Row: {
          acknowledged: boolean | null
          acknowledged_at: string | null
          created_at: string | null
          id: string
          post_id: string | null
          reason: string
          severity: string | null
          user_id: string
          zeus_message: string | null
        }
        ComputedFields: never
        Insert: {
          acknowledged?: boolean | null
          acknowledged_at?: string | null
          created_at?: string | null
          id?: string
          post_id?: string | null
          reason: string
          severity?: string | null
          user_id: string
          zeus_message?: string | null
        }
        Update: {
          acknowledged?: boolean | null
          acknowledged_at?: string | null
          created_at?: string | null
          id?: string
          post_id?: string | null
          reason?: string
          severity?: string | null
          user_id?: string
          zeus_message?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "content_strikes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "feed_posts_enriched"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_strikes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_archive_keys: {
        Row: {
          conversation_id: string
          created_at: string
          id: string
          kdf_version: number
          rotated_at: string | null
          user_id: string
          wrapped_key: string
        }
        ComputedFields: never
        Insert: {
          conversation_id: string
          created_at?: string
          id?: string
          kdf_version?: number
          rotated_at?: string | null
          user_id: string
          wrapped_key: string
        }
        Update: {
          conversation_id?: string
          created_at?: string
          id?: string
          kdf_version?: number
          rotated_at?: string | null
          user_id?: string
          wrapped_key?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_archive_keys_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_participants: {
        Row: {
          conversation_id: string
          id: string
          joined_at: string
          last_read_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          conversation_id: string
          id?: string
          joined_at?: string
          last_read_at?: string | null
          user_id: string
        }
        Update: {
          conversation_id?: string
          id?: string
          joined_at?: string
          last_read_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_participants_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          created_at: string
          created_by: string | null
          disappearing_after_read: boolean
          disappearing_seconds: number | null
          enable_sender_keys: boolean
          id: string
          is_group: boolean
          name: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          disappearing_after_read?: boolean
          disappearing_seconds?: number | null
          enable_sender_keys?: boolean
          id?: string
          is_group?: boolean
          name?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          disappearing_after_read?: boolean
          disappearing_seconds?: number | null
          enable_sender_keys?: boolean
          id?: string
          is_group?: boolean
          name?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      creator_subscriptions: {
        Row: {
          cancelled_at: string | null
          created_at: string
          currency: string
          current_period_end: string | null
          current_period_start: string | null
          id: string
          plan: string
          price_cents: number
          status: string
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cancelled_at?: string | null
          created_at?: string
          currency?: string
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          plan?: string
          price_cents?: number
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          cancelled_at?: string | null
          created_at?: string
          currency?: string
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          plan?: string
          price_cents?: number
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      crypto_error_logs: {
        Row: {
          context: string
          conversation_id: string | null
          created_at: string
          error_code: string
          error_message: string
          id: string
          metadata: Json | null
          my_device_id: string | null
          peer_device_id: string | null
          peer_user_id: string | null
          severity: string
          stack: string | null
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          context: string
          conversation_id?: string | null
          created_at?: string
          error_code: string
          error_message: string
          id?: string
          metadata?: Json | null
          my_device_id?: string | null
          peer_device_id?: string | null
          peer_user_id?: string | null
          severity?: string
          stack?: string | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          context?: string
          conversation_id?: string | null
          created_at?: string
          error_code?: string
          error_message?: string
          id?: string
          metadata?: Json | null
          my_device_id?: string | null
          peer_device_id?: string | null
          peer_user_id?: string | null
          severity?: string
          stack?: string | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      data_export_requests: {
        Row: {
          completed_at: string | null
          created_at: string
          download_url: string | null
          expires_at: string | null
          id: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          download_url?: string | null
          expires_at?: string | null
          id?: string
          status?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          download_url?: string | null
          expires_at?: string | null
          id?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      ddos_ip_tracker: {
        Row: {
          blocked_until: string | null
          created_at: string
          endpoint: string
          id: string
          ip_address: string
          penalty_level: number
          request_count: number
          updated_at: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          blocked_until?: string | null
          created_at?: string
          endpoint?: string
          id?: string
          ip_address: string
          penalty_level?: number
          request_count?: number
          updated_at?: string
          window_start?: string
        }
        Update: {
          blocked_until?: string | null
          created_at?: string
          endpoint?: string
          id?: string
          ip_address?: string
          penalty_level?: number
          request_count?: number
          updated_at?: string
          window_start?: string
        }
        Relationships: []
      }
      device_copy_retry_requests: {
        Row: {
          attempts: number
          created_at: string
          id: string
          last_error: string | null
          message_id: string
          requester_device_id: string
          requester_user_id: string
          sender_user_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string
          id?: string
          last_error?: string | null
          message_id: string
          requester_device_id: string
          requester_user_id: string
          sender_user_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          created_at?: string
          id?: string
          last_error?: string | null
          message_id?: string
          requester_device_id?: string
          requester_user_id?: string
          sender_user_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      device_encrypted_vaults: {
        Row: {
          created_at: string
          device_id: string
          id: string
          platform: string
          updated_at: string
          user_id: string
          vault: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_id: string
          id?: string
          platform?: string
          updated_at?: string
          user_id: string
          vault: NonNullable<Json>
        }
        Update: {
          created_at?: string
          device_id?: string
          id?: string
          platform?: string
          updated_at?: string
          user_id?: string
          vault?: NonNullable<Json>
        }
        Relationships: []
      }
      device_enrollment_challenges: {
        Row: {
          cancel_reason: string | null
          cancelled_at: string | null
          consumed_at: string | null
          created_at: string
          device_id: string
          device_name: string | null
          device_possession_signature: string | null
          expires_at: string
          id: string
          nonce_hash: string
          platform: string
          possession_payload_version: number | null
          possession_verified_at: string | null
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cancel_reason?: string | null
          cancelled_at?: string | null
          consumed_at?: string | null
          created_at?: string
          device_id: string
          device_name?: string | null
          device_possession_signature?: string | null
          expires_at: string
          id?: string
          nonce_hash: string
          platform: string
          possession_payload_version?: number | null
          possession_verified_at?: string | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          cancel_reason?: string | null
          cancelled_at?: string | null
          consumed_at?: string | null
          created_at?: string
          device_id?: string
          device_name?: string | null
          device_possession_signature?: string | null
          expires_at?: string
          id?: string
          nonce_hash?: string
          platform?: string
          possession_payload_version?: number | null
          possession_verified_at?: string | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      device_fingerprints: {
        Row: {
          created_at: string
          fingerprint_hash: string
          id: string
          ip_address: string | null
          language: string | null
          last_seen_at: string
          screen_resolution: string | null
          timezone: string | null
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fingerprint_hash: string
          id?: string
          ip_address?: string | null
          language?: string | null
          last_seen_at?: string
          screen_resolution?: string | null
          timezone?: string | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          fingerprint_hash?: string
          id?: string
          ip_address?: string | null
          language?: string | null
          last_seen_at?: string
          screen_resolution?: string | null
          timezone?: string | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      device_keys: {
        Row: {
          city: string | null
          country: string | null
          created_at: string
          device_hash: string
          device_label: string | null
          id: string
          ip_address: string | null
          last_seen_at: string
          region: string | null
          revoked_at: string | null
          status: string
          trusted_at: string | null
          user_agent: string | null
          user_id: string
          verification_sent_at: string | null
          verification_token: string | null
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          country?: string | null
          created_at?: string
          device_hash: string
          device_label?: string | null
          id?: string
          ip_address?: string | null
          last_seen_at?: string
          region?: string | null
          revoked_at?: string | null
          status?: string
          trusted_at?: string | null
          user_agent?: string | null
          user_id: string
          verification_sent_at?: string | null
          verification_token?: string | null
        }
        Update: {
          city?: string | null
          country?: string | null
          created_at?: string
          device_hash?: string
          device_label?: string | null
          id?: string
          ip_address?: string | null
          last_seen_at?: string
          region?: string | null
          revoked_at?: string | null
          status?: string
          trusted_at?: string | null
          user_agent?: string | null
          user_id?: string
          verification_sent_at?: string | null
          verification_token?: string | null
        }
        Relationships: []
      }
      device_libsignal_prekey_bundles: {
        Row: {
          bundle_signature: string | null
          bundle_signing_key: string | null
          created_at: string
          device_id: string
          device_number: number
          id: string
          kyber_prekey_id: number
          prekey_id: number
          public_bundle: string
          registration_id: number
          signed_prekey_id: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bundle_signature?: string | null
          bundle_signing_key?: string | null
          created_at?: string
          device_id: string
          device_number: number
          id?: string
          kyber_prekey_id: number
          prekey_id: number
          public_bundle: string
          registration_id: number
          signed_prekey_id: number
          user_id: string
        }
        Update: {
          bundle_signature?: string | null
          bundle_signing_key?: string | null
          created_at?: string
          device_id?: string
          device_number?: number
          id?: string
          kyber_prekey_id?: number
          prekey_id?: number
          public_bundle?: string
          registration_id?: number
          signed_prekey_id?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "device_libsignal_prekey_bundles_user_id_device_id_fkey"
            columns: ["user_id", "device_id"]
            isOneToOne: false
            referencedRelation: "user_devices"
            referencedColumns: ["user_id", "device_id"]
          },
        ]
      }
      device_platform_metadata: {
        Row: {
          app_version: string | null
          created_at: string
          device_id: string
          device_model: string | null
          id: string
          last_error: string | null
          platform: string
          runtime: string | null
          secure_enclave_available: boolean
          secure_storage_tier: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          app_version?: string | null
          created_at?: string
          device_id: string
          device_model?: string | null
          id?: string
          last_error?: string | null
          platform: string
          runtime?: string | null
          secure_enclave_available?: boolean
          secure_storage_tier?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          app_version?: string | null
          created_at?: string
          device_id?: string
          device_model?: string | null
          id?: string
          last_error?: string | null
          platform?: string
          runtime?: string | null
          secure_enclave_available?: boolean
          secure_storage_tier?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "device_platform_metadata_device_fkey"
            columns: ["user_id", "device_id"]
            isOneToOne: true
            referencedRelation: "user_devices"
            referencedColumns: ["user_id", "device_id"]
          },
        ]
      }
      discovery_preferences: {
        Row: {
          activity_since: string | null
          ads_activity: boolean
          ads_location: boolean
          ads_location_auto: boolean
          ads_profile: boolean
          city: string | null
          consent_revision: string
          country: string | null
          local_media: boolean
          region: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activity_since?: string | null
          ads_activity?: boolean
          ads_location?: boolean
          ads_location_auto?: boolean
          ads_profile?: boolean
          city?: string | null
          consent_revision?: string
          country?: string | null
          local_media?: boolean
          region?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          activity_since?: string | null
          ads_activity?: boolean
          ads_location?: boolean
          ads_location_auto?: boolean
          ads_profile?: boolean
          city?: string | null
          consent_revision?: string
          country?: string | null
          local_media?: boolean
          region?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      e2ee_kt_leaves: {
        Row: {
          epoch: number
          leaf_hash: string
          leaf_index: number
          log_id: number
        }
        ComputedFields: never
        Insert: {
          epoch: number
          leaf_hash: string
          leaf_index: number
          log_id: number
        }
        Update: {
          epoch?: number
          leaf_hash?: string
          leaf_index?: number
          log_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "e2ee_kt_leaves_epoch_fkey"
            columns: ["epoch"]
            isOneToOne: false
            referencedRelation: "e2ee_kt_tree_heads"
            referencedColumns: ["epoch"]
          },
          {
            foreignKeyName: "e2ee_kt_leaves_log_id_fkey"
            columns: ["log_id"]
            isOneToOne: false
            referencedRelation: "e2ee_transparency_log"
            referencedColumns: ["id"]
          },
        ]
      }
      e2ee_kt_signing_keys: {
        Row: {
          active: boolean
          algorithm: string
          created_at: string
          id: string
          public_key_jwk: NonNullable<Json>
          retired_at: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          algorithm?: string
          created_at?: string
          id?: string
          public_key_jwk: NonNullable<Json>
          retired_at?: string | null
        }
        Update: {
          active?: boolean
          algorithm?: string
          created_at?: string
          id?: string
          public_key_jwk?: NonNullable<Json>
          retired_at?: string | null
        }
        Relationships: []
      }
      e2ee_kt_tree_heads: {
        Row: {
          created_at: string
          epoch: number
          leaf_count: number
          prev_epoch: number | null
          root_hash: string
          signature: string
          signing_key_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          epoch: number
          leaf_count: number
          prev_epoch?: number | null
          root_hash: string
          signature: string
          signing_key_id: string
        }
        Update: {
          created_at?: string
          epoch?: number
          leaf_count?: number
          prev_epoch?: number | null
          root_hash?: string
          signature?: string
          signing_key_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "e2ee_kt_tree_heads_prev_epoch_fkey"
            columns: ["prev_epoch"]
            isOneToOne: false
            referencedRelation: "e2ee_kt_tree_heads"
            referencedColumns: ["epoch"]
          },
        ]
      }
      e2ee_session_sync: {
        Row: {
          conversation_id: string
          created_at: string
          device_id: string
          encrypted_blob: string
          id: string
          iv: string
          kind: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          conversation_id: string
          created_at?: string
          device_id: string
          encrypted_blob: string
          id?: string
          iv: string
          kind?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          conversation_id?: string
          created_at?: string
          device_id?: string
          encrypted_blob?: string
          id?: string
          iv?: string
          kind?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      e2ee_transparency_log: {
        Row: {
          created_at: string
          device_id: string | null
          event_type: string
          fingerprint: string | null
          id: number
          identity_epoch: number | null
          included_in_epoch: number | null
          leaf_hash: string | null
          payload: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_id?: string | null
          event_type: string
          fingerprint?: string | null
          id?: number
          identity_epoch?: number | null
          included_in_epoch?: number | null
          leaf_hash?: string | null
          payload?: NonNullable<Json>
          user_id: string
        }
        Update: {
          created_at?: string
          device_id?: string | null
          event_type?: string
          fingerprint?: string | null
          id?: number
          identity_epoch?: number | null
          included_in_epoch?: number | null
          leaf_hash?: string | null
          payload?: NonNullable<Json>
          user_id?: string
        }
        Relationships: []
      }
      edge_rate_limits: {
        Row: {
          count: number
          key: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          count?: number
          key: string
          window_start?: string
        }
        Update: {
          count?: number
          key?: string
          window_start?: string
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      fan_clubs: {
        Row: {
          created_at: string
          creator_id: string
          description: string | null
          id: string
          is_enabled: boolean
          monthly_price_cents: number
          stripe_price_id: string | null
          stripe_product_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          creator_id: string
          description?: string | null
          id?: string
          is_enabled?: boolean
          monthly_price_cents?: number
          stripe_price_id?: string | null
          stripe_product_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          creator_id?: string
          description?: string | null
          id?: string
          is_enabled?: boolean
          monthly_price_cents?: number
          stripe_price_id?: string | null
          stripe_product_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fan_clubs_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "fan_clubs_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: true
            referencedRelation: "profiles_public"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "fan_clubs_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: true
            referencedRelation: "profiles_safe"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "fan_clubs_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: true
            referencedRelation: "public_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      fan_subscriptions: {
        Row: {
          amount_cents: number
          cancelled_at: string | null
          commission_cents: number
          commission_rate: number
          created_at: string
          creator_id: string
          creator_payout_cents: number
          current_period_end: string | null
          current_period_start: string | null
          fan_id: string
          id: string
          status: string
          stripe_customer_id: string | null
          stripe_price_id: string | null
          stripe_subscription_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          cancelled_at?: string | null
          commission_cents: number
          commission_rate?: number
          created_at?: string
          creator_id: string
          creator_payout_cents: number
          current_period_end?: string | null
          current_period_start?: string | null
          fan_id: string
          id?: string
          status?: string
          stripe_customer_id?: string | null
          stripe_price_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
        }
        Update: {
          amount_cents?: number
          cancelled_at?: string | null
          commission_cents?: number
          commission_rate?: number
          created_at?: string
          creator_id?: string
          creator_payout_cents?: number
          current_period_end?: string | null
          current_period_start?: string | null
          fan_id?: string
          id?: string
          status?: string
          stripe_customer_id?: string | null
          stripe_price_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      feed_ai_recommendations: {
        Row: {
          applied_at: string | null
          auto_applicable: boolean
          created_at: string
          description: string
          dismissed_at: string | null
          id: string
          recommendation_type: string
          safe_bounds: Json | null
          severity: string
          status: string
          suggested_action: Json | null
          title: string
        }
        ComputedFields: never
        Insert: {
          applied_at?: string | null
          auto_applicable?: boolean
          created_at?: string
          description: string
          dismissed_at?: string | null
          id?: string
          recommendation_type: string
          safe_bounds?: Json | null
          severity?: string
          status?: string
          suggested_action?: Json | null
          title: string
        }
        Update: {
          applied_at?: string | null
          auto_applicable?: boolean
          created_at?: string
          description?: string
          dismissed_at?: string | null
          id?: string
          recommendation_type?: string
          safe_bounds?: Json | null
          severity?: string
          status?: string
          suggested_action?: Json | null
          title?: string
        }
        Relationships: []
      }
      feed_algorithm_config: {
        Row: {
          description: string | null
          id: string
          key: string
          updated_at: string
          updated_by: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          id?: string
          key: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Update: {
          description?: string | null
          id?: string
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      feed_config_change_log: {
        Row: {
          ai_level: string | null
          applied_by: string | null
          change_source: string
          config_key: string
          created_at: string
          id: string
          new_value: NonNullable<Json>
          old_value: Json | null
          reason: string | null
          rolled_back: boolean
          rolled_back_at: string | null
        }
        ComputedFields: never
        Insert: {
          ai_level?: string | null
          applied_by?: string | null
          change_source?: string
          config_key: string
          created_at?: string
          id?: string
          new_value: NonNullable<Json>
          old_value?: Json | null
          reason?: string | null
          rolled_back?: boolean
          rolled_back_at?: string | null
        }
        Update: {
          ai_level?: string | null
          applied_by?: string | null
          change_source?: string
          config_key?: string
          created_at?: string
          id?: string
          new_value?: NonNullable<Json>
          old_value?: Json | null
          reason?: string | null
          rolled_back?: boolean
          rolled_back_at?: string | null
        }
        Relationships: []
      }
      feed_feature_jobs: {
        Row: {
          attempts: number
          available_at: string
          lease_until: string | null
          post_id: string
          revision: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          available_at?: string
          lease_until?: string | null
          post_id: string
          revision?: string
          status?: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          available_at?: string
          lease_until?: string | null
          post_id?: string
          revision?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "feed_feature_jobs_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: true
            referencedRelation: "feed_posts_enriched"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feed_feature_jobs_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: true
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      feed_learning_insights: {
        Row: {
          applied_at: string | null
          category: string
          confidence: number | null
          created_at: string
          data: Json | null
          description: string | null
          expires_at: string | null
          id: string
          insight_type: string
          is_applied: boolean | null
          title: string
        }
        ComputedFields: never
        Insert: {
          applied_at?: string | null
          category?: string
          confidence?: number | null
          created_at?: string
          data?: Json | null
          description?: string | null
          expires_at?: string | null
          id?: string
          insight_type?: string
          is_applied?: boolean | null
          title: string
        }
        Update: {
          applied_at?: string | null
          category?: string
          confidence?: number | null
          created_at?: string
          data?: Json | null
          description?: string | null
          expires_at?: string | null
          id?: string
          insight_type?: string
          is_applied?: boolean | null
          title?: string
        }
        Relationships: []
      }
      feed_learning_runs: {
        Row: {
          completed_at: string | null
          created_at: string
          duration_ms: number | null
          error_message: string | null
          id: string
          moderation_rules_created: number | null
          posts_analyzed: number | null
          run_type: string
          status: string
          summary: Json | null
          trends_detected: number | null
          users_profiled: number | null
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          duration_ms?: number | null
          error_message?: string | null
          id?: string
          moderation_rules_created?: number | null
          posts_analyzed?: number | null
          run_type?: string
          status?: string
          summary?: Json | null
          trends_detected?: number | null
          users_profiled?: number | null
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          duration_ms?: number | null
          error_message?: string | null
          id?: string
          moderation_rules_created?: number | null
          posts_analyzed?: number | null
          run_type?: string
          status?: string
          summary?: Json | null
          trends_detected?: number | null
          users_profiled?: number | null
        }
        Relationships: []
      }
      feed_model_candidates: {
        Row: {
          artifacts: NonNullable<Json>
          created_at: string
          id: string
          kind: string
          metrics: NonNullable<Json>
          status: string
        }
        ComputedFields: never
        Insert: {
          artifacts: NonNullable<Json>
          created_at?: string
          id?: string
          kind: string
          metrics: NonNullable<Json>
          status: string
        }
        Update: {
          artifacts?: NonNullable<Json>
          created_at?: string
          id?: string
          kind?: string
          metrics?: NonNullable<Json>
          status?: string
        }
        Relationships: []
      }
      feed_performance_metrics: {
        Row: {
          created_at: string
          id: string
          metadata: Json | null
          metric_type: string
          session_id: string
          user_id: string
          value: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          metadata?: Json | null
          metric_type: string
          session_id: string
          user_id: string
          value: number
        }
        Update: {
          created_at?: string
          id?: string
          metadata?: Json | null
          metric_type?: string
          session_id?: string
          user_id?: string
          value?: number
        }
        Relationships: []
      }
      feed_preference_change_history: {
        Row: {
          after_state: NonNullable<Json>
          before_state: NonNullable<Json>
          command: NonNullable<Json>
          created_at: string
          id: string
          source: string
          summary: string
          undone_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          after_state: NonNullable<Json>
          before_state: NonNullable<Json>
          command: NonNullable<Json>
          created_at?: string
          id?: string
          source?: string
          summary: string
          undone_at?: string | null
          user_id: string
        }
        Update: {
          after_state?: NonNullable<Json>
          before_state?: NonNullable<Json>
          command?: NonNullable<Json>
          created_at?: string
          id?: string
          source?: string
          summary?: string
          undone_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "feed_preference_change_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "feed_preference_change_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "feed_preference_change_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_safe"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "feed_preference_change_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      feed_rank_cursors: {
        Row: {
          created_at: string
          expires_at: string
          next_position: number
          snapshot_id: string
          token: string
          viewer_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          next_position?: number
          snapshot_id: string
          token?: string
          viewer_id?: string | null
        }
        Update: {
          created_at?: string
          expires_at?: string
          next_position?: number
          snapshot_id?: string
          token?: string
          viewer_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "feed_rank_cursors_snapshot_id_fkey"
            columns: ["snapshot_id"]
            isOneToOne: false
            referencedRelation: "feed_rank_snapshots"
            referencedColumns: ["id"]
          },
        ]
      }
      feed_rank_snapshots: {
        Row: {
          created_at: string
          evaluation_context: Json | null
          experiment_revision: string | null
          expires_at: string
          id: string
          items: NonNullable<Json>
          viewer_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          evaluation_context?: Json | null
          experiment_revision?: string | null
          expires_at?: string
          id?: string
          items?: NonNullable<Json>
          viewer_id?: string | null
        }
        Update: {
          created_at?: string
          evaluation_context?: Json | null
          experiment_revision?: string | null
          expires_at?: string
          id?: string
          items?: NonNullable<Json>
          viewer_id?: string | null
        }
        Relationships: []
      }
      feed_score_cache: {
        Row: {
          computed_at: string
          id: string
          post_id: string
          score: number
          scoring_factors: Json | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          computed_at?: string
          id?: string
          post_id: string
          score?: number
          scoring_factors?: Json | null
          user_id: string
        }
        Update: {
          computed_at?: string
          id?: string
          post_id?: string
          score?: number
          scoring_factors?: Json | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "feed_score_cache_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "feed_posts_enriched"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feed_score_cache_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      feed_score_tamper_events: {
        Row: {
          applied_algo: string | null
          created_at: string
          id: number
          post_count: number | null
          requested_algo: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          applied_algo?: string | null
          created_at?: string
          id?: number
          post_count?: number | null
          requested_algo?: string | null
          user_id?: string | null
        }
        Update: {
          applied_algo?: string | null
          created_at?: string
          id?: number
          post_count?: number | null
          requested_algo?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      feed_served_items: {
        Row: {
          experiment_revision: string | null
          id: string
          post_id: string
          served_at: string
          snapshot_id: string
          variant: string
          viewer_id: string
        }
        ComputedFields: never
        Insert: {
          experiment_revision?: string | null
          id?: string
          post_id: string
          served_at?: string
          snapshot_id: string
          variant: string
          viewer_id: string
        }
        Update: {
          experiment_revision?: string | null
          id?: string
          post_id?: string
          served_at?: string
          snapshot_id?: string
          variant?: string
          viewer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "feed_served_items_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "feed_posts_enriched"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feed_served_items_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feed_served_items_snapshot_id_fkey"
            columns: ["snapshot_id"]
            isOneToOne: false
            referencedRelation: "feed_rank_snapshots"
            referencedColumns: ["id"]
          },
        ]
      }
      feed_training_leases: {
        Row: {
          expires_at: string
          name: string
          owner: string
        }
        ComputedFields: never
        Insert: {
          expires_at: string
          name: string
          owner: string
        }
        Update: {
          expires_at?: string
          name?: string
          owner?: string
        }
        Relationships: []
      }
      friend_group_members: {
        Row: {
          added_at: string
          friend_user_id: string
          group_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          added_at?: string
          friend_user_id: string
          group_id: string
          id?: string
        }
        Update: {
          added_at?: string
          friend_user_id?: string
          group_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "friend_group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "friend_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      friend_groups: {
        Row: {
          color: string | null
          created_at: string
          icon: string | null
          id: string
          name: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string
          icon?: string | null
          id?: string
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          color?: string | null
          created_at?: string
          icon?: string | null
          id?: string
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      friendships: {
        Row: {
          addressee_id: string
          created_at: string
          id: string
          requester_id: string
          status: Database["public"]["Enums"]["friendship_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          addressee_id: string
          created_at?: string
          id?: string
          requester_id: string
          status?: Database["public"]["Enums"]["friendship_status"]
          updated_at?: string
        }
        Update: {
          addressee_id?: string
          created_at?: string
          id?: string
          requester_id?: string
          status?: Database["public"]["Enums"]["friendship_status"]
          updated_at?: string
        }
        Relationships: []
      }
      group_members: {
        Row: {
          group_id: string
          id: string
          joined_at: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          group_id: string
          id?: string
          joined_at?: string
          role?: string
          user_id: string
        }
        Update: {
          group_id?: string
          id?: string
          joined_at?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      group_posts: {
        Row: {
          body: string
          created_at: string
          group_id: string
          id: string
          image_url: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          group_id: string
          id?: string
          image_url?: string | null
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          group_id?: string
          id?: string
          image_url?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_posts_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      groups: {
        Row: {
          cover_image_url: string | null
          created_at: string
          created_by: string
          description: string | null
          id: string
          name: string
          privacy: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cover_image_url?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          name: string
          privacy?: string
          updated_at?: string
        }
        Update: {
          cover_image_url?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          name?: string
          privacy?: string
          updated_at?: string
        }
        Relationships: []
      }
      identity_theft_archives: {
        Row: {
          admin_notes: string | null
          archived_at: string
          archived_by: string
          case_number: string
          connection_logs: NonNullable<Json>
          created_at: string
          device_fingerprints: NonNullable<Json>
          id: string
          ip_addresses: string[]
          legal_complaint_date: string | null
          legal_complaint_filed: boolean
          legal_reference: string | null
          profile_snapshot: Json | null
          screenshots_urls: string[]
          status: string
          usurper_avatar_url: string | null
          usurper_bio: string | null
          usurper_email: string | null
          usurper_name: string | null
          usurper_user_id: string
          victim_name: string | null
          victim_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          archived_at?: string
          archived_by: string
          case_number: string
          connection_logs?: NonNullable<Json>
          created_at?: string
          device_fingerprints?: NonNullable<Json>
          id?: string
          ip_addresses?: string[]
          legal_complaint_date?: string | null
          legal_complaint_filed?: boolean
          legal_reference?: string | null
          profile_snapshot?: Json | null
          screenshots_urls?: string[]
          status?: string
          usurper_avatar_url?: string | null
          usurper_bio?: string | null
          usurper_email?: string | null
          usurper_name?: string | null
          usurper_user_id: string
          victim_name?: string | null
          victim_user_id?: string | null
        }
        Update: {
          admin_notes?: string | null
          archived_at?: string
          archived_by?: string
          case_number?: string
          connection_logs?: NonNullable<Json>
          created_at?: string
          device_fingerprints?: NonNullable<Json>
          id?: string
          ip_addresses?: string[]
          legal_complaint_date?: string | null
          legal_complaint_filed?: boolean
          legal_reference?: string | null
          profile_snapshot?: Json | null
          screenshots_urls?: string[]
          status?: string
          usurper_avatar_url?: string | null
          usurper_bio?: string | null
          usurper_email?: string | null
          usurper_name?: string | null
          usurper_user_id?: string
          victim_name?: string | null
          victim_user_id?: string | null
        }
        Relationships: []
      }
      identity_verifications: {
        Row: {
          admin_note: string | null
          auto_ban_email: boolean
          auto_ban_ip: boolean
          auto_deleted: boolean
          created_at: string
          deadline_at: string
          id: string
          id_document_url: string | null
          reason: string | null
          reported_email: string | null
          reported_ip: string | null
          reported_user_id: string
          reporter_id: string
          status: string
          updated_at: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          auto_ban_email?: boolean
          auto_ban_ip?: boolean
          auto_deleted?: boolean
          created_at?: string
          deadline_at?: string
          id?: string
          id_document_url?: string | null
          reason?: string | null
          reported_email?: string | null
          reported_ip?: string | null
          reported_user_id: string
          reporter_id: string
          status?: string
          updated_at?: string
          verified_at?: string | null
        }
        Update: {
          admin_note?: string | null
          auto_ban_email?: boolean
          auto_ban_ip?: boolean
          auto_deleted?: boolean
          created_at?: string
          deadline_at?: string
          id?: string
          id_document_url?: string | null
          reason?: string | null
          reported_email?: string | null
          reported_ip?: string | null
          reported_user_id?: string
          reporter_id?: string
          status?: string
          updated_at?: string
          verified_at?: string | null
        }
        Relationships: []
      }
      invalid_e2ee_devices: {
        Row: {
          created_at: string
          device_id: string
          reason: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_id: string
          reason?: string
          user_id: string
        }
        Update: {
          created_at?: string
          device_id?: string
          reason?: string
          user_id?: string
        }
        Relationships: []
      }
      journal_entries: {
        Row: {
          body: string
          created_at: string
          id: string
          mood: string | null
          title: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          mood?: string | null
          title?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          mood?: string | null
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      libsignal_prekey_claim_limits: {
        Row: {
          claimer_user_id: string
          claims: number
          recipient_device_id: string
          recipient_user_id: string
          window_started_at: string
        }
        ComputedFields: never
        Insert: {
          claimer_user_id: string
          claims?: number
          recipient_device_id: string
          recipient_user_id: string
          window_started_at?: string
        }
        Update: {
          claimer_user_id?: string
          claims?: number
          recipient_device_id?: string
          recipient_user_id?: string
          window_started_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "libsignal_prekey_claim_limits_recipient_user_id_recipient__fkey"
            columns: ["recipient_user_id", "recipient_device_id"]
            isOneToOne: false
            referencedRelation: "user_devices"
            referencedColumns: ["user_id", "device_id"]
          },
        ]
      }
      libsignal_receive_attestations: {
        Row: {
          created_at: string
          device_id: string
          device_number: number
          identity_key: string
          proof: NonNullable<Json>
          registration_id: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_id: string
          device_number: number
          identity_key: string
          proof: NonNullable<Json>
          registration_id: number
          user_id: string
        }
        Update: {
          created_at?: string
          device_id?: string
          device_number?: number
          identity_key?: string
          proof?: NonNullable<Json>
          registration_id?: number
          user_id?: string
        }
        Relationships: []
      }
      likes: {
        Row: {
          created_at: string
          id: string
          post_id: string
          reaction_type: Database["public"]["Enums"]["reaction_type"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          post_id: string
          reaction_type?: Database["public"]["Enums"]["reaction_type"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          post_id?: string
          reaction_type?: Database["public"]["Enums"]["reaction_type"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "feed_posts_enriched"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      live_chat: {
        Row: {
          created_at: string
          gift_type: string | null
          id: string
          is_gift: boolean
          live_id: string
          message: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          gift_type?: string | null
          id?: string
          is_gift?: boolean
          live_id: string
          message: string
          user_id: string
        }
        Update: {
          created_at?: string
          gift_type?: string | null
          id?: string
          is_gift?: boolean
          live_id?: string
          message?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "live_chat_live_id_fkey"
            columns: ["live_id"]
            isOneToOne: false
            referencedRelation: "live_streams"
            referencedColumns: ["id"]
          },
        ]
      }
      live_streams: {
        Row: {
          archive_expires_at: string | null
          category: string | null
          created_at: string
          description: string | null
          ended_at: string | null
          hashtags: string[] | null
          id: string
          is_active: boolean
          peak_viewer_count: number
          recording_url: string | null
          started_at: string | null
          stream_key: string | null
          thumbnail_url: string | null
          title: string
          total_views: number
          user_id: string
          viewer_count: number
        }
        ComputedFields: never
        Insert: {
          archive_expires_at?: string | null
          category?: string | null
          created_at?: string
          description?: string | null
          ended_at?: string | null
          hashtags?: string[] | null
          id?: string
          is_active?: boolean
          peak_viewer_count?: number
          recording_url?: string | null
          started_at?: string | null
          stream_key?: string | null
          thumbnail_url?: string | null
          title: string
          total_views?: number
          user_id: string
          viewer_count?: number
        }
        Update: {
          archive_expires_at?: string | null
          category?: string | null
          created_at?: string
          description?: string | null
          ended_at?: string | null
          hashtags?: string[] | null
          id?: string
          is_active?: boolean
          peak_viewer_count?: number
          recording_url?: string | null
          started_at?: string | null
          stream_key?: string | null
          thumbnail_url?: string | null
          title?: string
          total_views?: number
          user_id?: string
          viewer_count?: number
        }
        Relationships: []
      }
      live_views: {
        Row: {
          id: string
          joined_at: string
          left_at: string | null
          live_id: string
          user_id: string
          watch_time_seconds: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          joined_at?: string
          left_at?: string | null
          live_id: string
          user_id: string
          watch_time_seconds?: number
        }
        Update: {
          id?: string
          joined_at?: string
          left_at?: string | null
          live_id?: string
          user_id?: string
          watch_time_seconds?: number
        }
        Relationships: [
          {
            foreignKeyName: "live_views_live_id_fkey"
            columns: ["live_id"]
            isOneToOne: false
            referencedRelation: "live_streams"
            referencedColumns: ["id"]
          },
        ]
      }
      login_alerts: {
        Row: {
          city: string | null
          country: string | null
          created_at: string
          device_hash: string
          email_sent: boolean
          id: string
          ip_address: string | null
          region: string | null
          resolved: string | null
          resolved_at: string | null
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          country?: string | null
          created_at?: string
          device_hash: string
          email_sent?: boolean
          id?: string
          ip_address?: string | null
          region?: string | null
          resolved?: string | null
          resolved_at?: string | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          city?: string | null
          country?: string | null
          created_at?: string
          device_hash?: string
          email_sent?: boolean
          id?: string
          ip_address?: string | null
          region?: string | null
          resolved?: string | null
          resolved_at?: string | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      login_attempts: {
        Row: {
          authority: string
          created_at: string
          email_hash: string | null
          id: string
          ip_address: string | null
          success: boolean
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          authority?: string
          created_at?: string
          email_hash?: string | null
          id?: string
          ip_address?: string | null
          success: boolean
          user_agent?: string | null
        }
        Update: {
          authority?: string
          created_at?: string
          email_hash?: string | null
          id?: string
          ip_address?: string | null
          success?: boolean
          user_agent?: string | null
        }
        Relationships: []
      }
      login_security_challenges: {
        Row: {
          consumed_at: string | null
          created_at: string
          device_id: string | null
          expires_at: string
          id: string
          intent: string
          payload: string
          session_id: string
          target_session_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          consumed_at?: string | null
          created_at?: string
          device_id?: string | null
          expires_at?: string
          id?: string
          intent: string
          payload: string
          session_id: string
          target_session_id?: string | null
          user_id: string
        }
        Update: {
          consumed_at?: string | null
          created_at?: string
          device_id?: string | null
          expires_at?: string
          id?: string
          intent?: string
          payload?: string
          session_id?: string
          target_session_id?: string | null
          user_id?: string
        }
        Relationships: []
      }
      login_security_config: {
        Row: {
          approval_ttl: string
          challenge_ttl: string
          email_token_ttl: string
          enforcement_enabled: boolean
          enforcement_started_at: string | null
          id: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approval_ttl?: string
          challenge_ttl?: string
          email_token_ttl?: string
          enforcement_enabled?: boolean
          enforcement_started_at?: string | null
          id?: number
          updated_at?: string
        }
        Update: {
          approval_ttl?: string
          challenge_ttl?: string
          email_token_ttl?: string
          enforcement_enabled?: boolean
          enforcement_started_at?: string | null
          id?: number
          updated_at?: string
        }
        Relationships: []
      }
      login_security_email_tokens: {
        Row: {
          consumed_at: string | null
          consumed_decision: string | null
          created_at: string
          expires_at: string
          id: string
          target_session_id: string
          token_hash: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          consumed_at?: string | null
          consumed_decision?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          target_session_id: string
          token_hash: string
          user_id: string
        }
        Update: {
          consumed_at?: string | null
          consumed_decision?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          target_session_id?: string
          token_hash?: string
          user_id?: string
        }
        Relationships: []
      }
      login_security_events: {
        Row: {
          created_at: string
          detail: NonNullable<Json>
          event_type: string
          id: number
          outcome: string
          session_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          detail?: NonNullable<Json>
          event_type: string
          id?: never
          outcome: string
          session_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          detail?: NonNullable<Json>
          event_type?: string
          id?: never
          outcome?: string
          session_id?: string | null
          user_id?: string
        }
        Relationships: []
      }
      login_security_sessions: {
        Row: {
          approved_at: string | null
          approved_via: string | null
          city: string | null
          country_code: string | null
          created_at: string
          denied_at: string | null
          device_id: string | null
          device_proof_verified_at: string | null
          email_sent_at: string | null
          expires_at: string
          id: string
          ip_hash: string | null
          known_device: boolean
          language: string | null
          last_seen_at: string
          region: string | null
          risk_level: string
          risk_reasons: NonNullable<Json>
          session_id: string
          status: string
          timezone: string | null
          updated_at: string
          user_agent_hash: string | null
          user_agent_summary: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_via?: string | null
          city?: string | null
          country_code?: string | null
          created_at?: string
          denied_at?: string | null
          device_id?: string | null
          device_proof_verified_at?: string | null
          email_sent_at?: string | null
          expires_at?: string
          id?: string
          ip_hash?: string | null
          known_device?: boolean
          language?: string | null
          last_seen_at?: string
          region?: string | null
          risk_level?: string
          risk_reasons?: NonNullable<Json>
          session_id: string
          status?: string
          timezone?: string | null
          updated_at?: string
          user_agent_hash?: string | null
          user_agent_summary?: string | null
          user_id: string
        }
        Update: {
          approved_at?: string | null
          approved_via?: string | null
          city?: string | null
          country_code?: string | null
          created_at?: string
          denied_at?: string | null
          device_id?: string | null
          device_proof_verified_at?: string | null
          email_sent_at?: string | null
          expires_at?: string
          id?: string
          ip_hash?: string | null
          known_device?: boolean
          language?: string | null
          last_seen_at?: string
          region?: string | null
          risk_level?: string
          risk_reasons?: NonNullable<Json>
          session_id?: string
          status?: string
          timezone?: string | null
          updated_at?: string
          user_agent_hash?: string | null
          user_agent_summary?: string | null
          user_id?: string
        }
        Relationships: []
      }
      marketplace_payment_receipts: {
        Row: {
          amount_cents: number
          currency: string
          order_id: string
          payment_intent_id: string
          session_id: string
          verified_at: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          currency: string
          order_id: string
          payment_intent_id: string
          session_id: string
          verified_at?: string
        }
        Update: {
          amount_cents?: number
          currency?: string
          order_id?: string
          payment_intent_id?: string
          session_id?: string
          verified_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_payment_receipts_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_shipment_claims: {
        Row: {
          claim_id: string
          completed_at: string | null
          created_at: string
          order_id: string
          requested_by: string
          state: string
        }
        ComputedFields: never
        Insert: {
          claim_id: string
          completed_at?: string | null
          created_at?: string
          order_id: string
          requested_by: string
          state?: string
        }
        Update: {
          claim_id?: string
          completed_at?: string | null
          created_at?: string
          order_id?: string
          requested_by?: string
          state?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_shipment_claims_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      media_partners: {
        Row: {
          active: boolean
          agreement_reference: string
          allow_excerpt: boolean
          allow_youtube_embed: boolean
          city: string | null
          country: string
          editorial_category: string
          id: string
          name: string
          region: string | null
          rights_until: string
          website_host: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          agreement_reference: string
          allow_excerpt?: boolean
          allow_youtube_embed?: boolean
          city?: string | null
          country?: string
          editorial_category?: string
          id?: string
          name: string
          region?: string | null
          rights_until: string
          website_host: string
        }
        Update: {
          active?: boolean
          agreement_reference?: string
          allow_excerpt?: boolean
          allow_youtube_embed?: boolean
          city?: string | null
          country?: string
          editorial_category?: string
          id?: string
          name?: string
          region?: string | null
          rights_until?: string
          website_host?: string
        }
        Relationships: []
      }
      message_archives: {
        Row: {
          archive_body: string
          created_at: string
          message_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          archive_body: string
          created_at?: string
          message_id: string
          user_id: string
        }
        Update: {
          archive_body?: string
          created_at?: string
          message_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_archives_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      message_deletions: {
        Row: {
          created_at: string
          id: string
          message_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_deletions_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      message_device_copies: {
        Row: {
          created_at: string
          delivered_at: string | null
          encrypted_body: string
          id: string
          message_id: string
          read_at: string | null
          recipient_device_id: string
          recipient_user_id: string
          sender_device_id: string
          sender_user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          delivered_at?: string | null
          encrypted_body: string
          id?: string
          message_id: string
          read_at?: string | null
          recipient_device_id: string
          recipient_user_id: string
          sender_device_id: string
          sender_user_id: string
        }
        Update: {
          created_at?: string
          delivered_at?: string | null
          encrypted_body?: string
          id?: string
          message_id?: string
          read_at?: string | null
          recipient_device_id?: string
          recipient_user_id?: string
          sender_device_id?: string
          sender_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_device_copies_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      message_device_retry_requests: {
        Row: {
          attempt_count: number
          created_at: string
          id: string
          last_error: string | null
          message_id: string
          requester_device_id: string
          requester_user_id: string
          sender_user_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempt_count?: number
          created_at?: string
          id?: string
          last_error?: string | null
          message_id: string
          requester_device_id: string
          requester_user_id: string
          sender_user_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          attempt_count?: number
          created_at?: string
          id?: string
          last_error?: string | null
          message_id?: string
          requester_device_id?: string
          requester_user_id?: string
          sender_user_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_device_retry_requests_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      message_edit_archives: {
        Row: {
          archive_body: string
          created_at: string
          edit_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          archive_body: string
          created_at?: string
          edit_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          archive_body?: string
          created_at?: string
          edit_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      message_expiration_tombstones: {
        Row: {
          conversation_id: string
          expired_at: string
          message_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          conversation_id: string
          expired_at: string
          message_id: string
          user_id: string
        }
        Update: {
          conversation_id?: string
          expired_at?: string
          message_id?: string
          user_id?: string
        }
        Relationships: []
      }
      message_reactions: {
        Row: {
          created_at: string
          emoji: string
          id: string
          message_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          emoji: string
          id?: string
          message_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          emoji?: string
          id?: string
          message_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_reactions_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      message_read_receipts: {
        Row: {
          conversation_id: string
          device_id: string
          message_id: string
          read_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          conversation_id: string
          device_id: string
          message_id: string
          read_at?: string
          user_id: string
        }
        Update: {
          conversation_id?: string
          device_id?: string
          message_id?: string
          read_at?: string
          user_id?: string
        }
        Relationships: []
      }
      message_recipient_states: {
        Row: {
          blocked_at: string | null
          blocked_reason: string | null
          conversation_id: string
          delivered_at: string | null
          message_id: string
          read_at: string | null
          recipient_user_id: string
          sender_user_id: string
          sent_at: string | null
          state: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          blocked_at?: string | null
          blocked_reason?: string | null
          conversation_id: string
          delivered_at?: string | null
          message_id: string
          read_at?: string | null
          recipient_user_id: string
          sender_user_id: string
          sent_at?: string | null
          state?: string
          updated_at?: string
        }
        Update: {
          blocked_at?: string | null
          blocked_reason?: string | null
          conversation_id?: string
          delivered_at?: string | null
          message_id?: string
          read_at?: string | null
          recipient_user_id?: string
          sender_user_id?: string
          sent_at?: string | null
          state?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_recipient_states_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "message_recipient_states_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          aegis_request_digest: string | null
          aegis_route_version: string | null
          aegis_sender_device_id: string | null
          archive_body: string | null
          body: string
          body_kind: string
          conversation_id: string
          created_at: string
          document_mime: string | null
          document_name: string | null
          document_size_bytes: number | null
          document_url: string | null
          expires_at: string | null
          id: string
          image_url: string | null
          retention_after_read_seconds: number | null
          retention_started_at: string | null
          sender_id: string
          status: string
          view_once: boolean
          viewed_at: string | null
        }
        ComputedFields: never
        Insert: {
          aegis_request_digest?: string | null
          aegis_route_version?: string | null
          aegis_sender_device_id?: string | null
          archive_body?: string | null
          body: string
          body_kind?: string
          conversation_id: string
          created_at?: string
          document_mime?: string | null
          document_name?: string | null
          document_size_bytes?: number | null
          document_url?: string | null
          expires_at?: string | null
          id?: string
          image_url?: string | null
          retention_after_read_seconds?: number | null
          retention_started_at?: string | null
          sender_id: string
          status?: string
          view_once?: boolean
          viewed_at?: string | null
        }
        Update: {
          aegis_request_digest?: string | null
          aegis_route_version?: string | null
          aegis_sender_device_id?: string | null
          archive_body?: string | null
          body?: string
          body_kind?: string
          conversation_id?: string
          created_at?: string
          document_mime?: string | null
          document_name?: string | null
          document_size_bytes?: number | null
          document_url?: string | null
          expires_at?: string | null
          id?: string
          image_url?: string | null
          retention_after_read_seconds?: number | null
          retention_started_at?: string | null
          sender_id?: string
          status?: string
          view_once?: boolean
          viewed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      minor_contact_logs: {
        Row: {
          adult_user_id: string
          contact_type: string
          created_at: string
          id: string
          minor_user_id: string
        }
        ComputedFields: never
        Insert: {
          adult_user_id: string
          contact_type?: string
          created_at?: string
          id?: string
          minor_user_id: string
        }
        Update: {
          adult_user_id?: string
          contact_type?: string
          created_at?: string
          id?: string
          minor_user_id?: string
        }
        Relationships: []
      }
      ml_creator_features: {
        Row: {
          avg_watch_time_ms: number
          creator_id: string
          embedding: string | null
          embedding_post_count: number
          embedding_updated_at: string | null
          fatigue_score: number
          negative_feedback_rate: number
          novelty_score: number
          quality_score: number
          total_posts: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avg_watch_time_ms?: number
          creator_id: string
          embedding?: string | null
          embedding_post_count?: number
          embedding_updated_at?: string | null
          fatigue_score?: number
          negative_feedback_rate?: number
          novelty_score?: number
          quality_score?: number
          total_posts?: number
          updated_at?: string
        }
        Update: {
          avg_watch_time_ms?: number
          creator_id?: string
          embedding?: string | null
          embedding_post_count?: number
          embedding_updated_at?: string | null
          fatigue_score?: number
          negative_feedback_rate?: number
          novelty_score?: number
          quality_score?: number
          total_posts?: number
          updated_at?: string
        }
        Relationships: []
      }
      ml_embedding_jobs: {
        Row: {
          attempts: number
          created_at: string
          id: string
          last_error: string | null
          priority: number
          requested_by: string | null
          source_text: string | null
          status: string
          target_id: string
          target_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string
          id?: string
          last_error?: string | null
          priority?: number
          requested_by?: string | null
          source_text?: string | null
          status?: string
          target_id: string
          target_type: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          created_at?: string
          id?: string
          last_error?: string | null
          priority?: number
          requested_by?: string | null
          source_text?: string | null
          status?: string
          target_id?: string
          target_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      ml_feed_coverage_snapshots: {
        Row: {
          ab_events_24h: number
          ab_events_7d: number
          captured_at: string
          creator_embedding_coverage_pct: number
          creator_embeddings: number
          creator_feature_coverage_pct: number
          creator_feature_rows: number
          id: number
          multi_objective_ready: boolean
          post_feature_coverage_pct: number
          post_feature_rows: number
          readiness_requirements: NonNullable<Json>
          semantic_embedding_coverage_pct: number
          semantic_post_embeddings: number
          total_active_creators: number
          total_active_posts: number
          tower_embedding_coverage_pct: number
          tower_post_embeddings: number
          variant_a_events_7d: number
          variant_b_events_7d: number
        }
        ComputedFields: never
        Insert: {
          ab_events_24h: number
          ab_events_7d: number
          captured_at?: string
          creator_embedding_coverage_pct: number
          creator_embeddings: number
          creator_feature_coverage_pct: number
          creator_feature_rows: number
          id?: number
          multi_objective_ready?: boolean
          post_feature_coverage_pct: number
          post_feature_rows: number
          readiness_requirements?: NonNullable<Json>
          semantic_embedding_coverage_pct: number
          semantic_post_embeddings: number
          total_active_creators: number
          total_active_posts: number
          tower_embedding_coverage_pct: number
          tower_post_embeddings: number
          variant_a_events_7d: number
          variant_b_events_7d: number
        }
        Update: {
          ab_events_24h?: number
          ab_events_7d?: number
          captured_at?: string
          creator_embedding_coverage_pct?: number
          creator_embeddings?: number
          creator_feature_coverage_pct?: number
          creator_feature_rows?: number
          id?: number
          multi_objective_ready?: boolean
          post_feature_coverage_pct?: number
          post_feature_rows?: number
          readiness_requirements?: NonNullable<Json>
          semantic_embedding_coverage_pct?: number
          semantic_post_embeddings?: number
          total_active_creators?: number
          total_active_posts?: number
          tower_embedding_coverage_pct?: number
          tower_post_embeddings?: number
          variant_a_events_7d?: number
          variant_b_events_7d?: number
        }
        Relationships: []
      }
      ml_feed_experiment_events: {
        Row: {
          created_at: string
          dwell_ms: number | null
          event_type: string
          experiment_key: string
          id: string
          metadata: NonNullable<Json>
          post_id: string | null
          surface: string
          user_id: string
          variant: string
          weight: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dwell_ms?: number | null
          event_type: string
          experiment_key?: string
          id?: string
          metadata?: NonNullable<Json>
          post_id?: string | null
          surface?: string
          user_id: string
          variant: string
          weight?: number
        }
        Update: {
          created_at?: string
          dwell_ms?: number | null
          event_type?: string
          experiment_key?: string
          id?: string
          metadata?: NonNullable<Json>
          post_id?: string | null
          surface?: string
          user_id?: string
          variant?: string
          weight?: number
        }
        Relationships: [
          {
            foreignKeyName: "ml_feed_experiment_events_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "feed_posts_enriched"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ml_feed_experiment_events_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      ml_feed_experiments: {
        Row: {
          created_at: string
          key: string
          status: string
          target_metric: string
          traffic_split: number
          updated_at: string
          variant_a: NonNullable<Json>
          variant_b: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          key: string
          status?: string
          target_metric?: string
          traffic_split?: number
          updated_at?: string
          variant_a?: NonNullable<Json>
          variant_b?: NonNullable<Json>
        }
        Update: {
          created_at?: string
          key?: string
          status?: string
          target_metric?: string
          traffic_split?: number
          updated_at?: string
          variant_a?: NonNullable<Json>
          variant_b?: NonNullable<Json>
        }
        Relationships: []
      }
      ml_feed_mmr_shadow_runs: {
        Row: {
          baseline_distinct_author_ratio: number | null
          baseline_pairwise_similarity: number | null
          candidates_evaluated: number
          completed_at: string | null
          id: number
          lambda: number
          mean_relevance_delta: number | null
          metadata: NonNullable<Json>
          mmr_distinct_author_ratio: number | null
          mmr_pairwise_similarity: number | null
          model_run_id: string | null
          sampled_users: number
          semantic_coverage_pct: number
          started_at: string
          status: string
          top_k: number
          top_k_overlap_pct: number | null
        }
        ComputedFields: never
        Insert: {
          baseline_distinct_author_ratio?: number | null
          baseline_pairwise_similarity?: number | null
          candidates_evaluated?: number
          completed_at?: string | null
          id?: number
          lambda?: number
          mean_relevance_delta?: number | null
          metadata?: NonNullable<Json>
          mmr_distinct_author_ratio?: number | null
          mmr_pairwise_similarity?: number | null
          model_run_id?: string | null
          sampled_users?: number
          semantic_coverage_pct?: number
          started_at?: string
          status?: string
          top_k?: number
          top_k_overlap_pct?: number | null
        }
        Update: {
          baseline_distinct_author_ratio?: number | null
          baseline_pairwise_similarity?: number | null
          candidates_evaluated?: number
          completed_at?: string | null
          id?: number
          lambda?: number
          mean_relevance_delta?: number | null
          metadata?: NonNullable<Json>
          mmr_distinct_author_ratio?: number | null
          mmr_pairwise_similarity?: number | null
          model_run_id?: string | null
          sampled_users?: number
          semantic_coverage_pct?: number
          started_at?: string
          status?: string
          top_k?: number
          top_k_overlap_pct?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "ml_feed_mmr_shadow_runs_model_run_id_fkey"
            columns: ["model_run_id"]
            isOneToOne: false
            referencedRelation: "ml_model_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      ml_fraud_signals: {
        Row: {
          created_at: string
          details: Json | null
          id: string
          resolved: boolean | null
          resolved_at: string | null
          resolved_by: string | null
          risk_score: number
          signal_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details?: Json | null
          id?: string
          resolved?: boolean | null
          resolved_at?: string | null
          resolved_by?: string | null
          risk_score?: number
          signal_type: string
          user_id: string
        }
        Update: {
          created_at?: string
          details?: Json | null
          id?: string
          resolved?: boolean | null
          resolved_at?: string | null
          resolved_by?: string | null
          risk_score?: number
          signal_type?: string
          user_id?: string
        }
        Relationships: []
      }
      ml_interactions: {
        Row: {
          created_at: string
          day_of_week: number
          dwell_ms: number | null
          exposure_id: string | null
          hour_of_day: number
          id: string
          is_weekend: boolean
          post_id: string
          scroll_depth: number | null
          signal_type: string
          surface: string
          user_id: string
          weight: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          day_of_week?: number
          dwell_ms?: number | null
          exposure_id?: string | null
          hour_of_day?: number
          id?: string
          is_weekend?: boolean
          post_id: string
          scroll_depth?: number | null
          signal_type: string
          surface?: string
          user_id: string
          weight?: number
        }
        Update: {
          created_at?: string
          day_of_week?: number
          dwell_ms?: number | null
          exposure_id?: string | null
          hour_of_day?: number
          id?: string
          is_weekend?: boolean
          post_id?: string
          scroll_depth?: number | null
          signal_type?: string
          surface?: string
          user_id?: string
          weight?: number
        }
        Relationships: [
          {
            foreignKeyName: "ml_interactions_exposure_id_fkey"
            columns: ["exposure_id"]
            isOneToOne: false
            referencedRelation: "feed_served_items"
            referencedColumns: ["id"]
          },
        ]
      }
      ml_model_config: {
        Row: {
          description: string | null
          key: string
          updated_at: string
          updated_by: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          key: string
          updated_at?: string
          updated_by?: string | null
          value: NonNullable<Json>
        }
        Update: {
          description?: string | null
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      ml_model_runs: {
        Row: {
          completed_at: string | null
          created_at: string
          duration_ms: number | null
          error_message: string | null
          id: string
          interactions_analyzed: number | null
          metrics: Json | null
          posts_processed: number | null
          run_type: string
          started_at: string
          status: string
          users_processed: number | null
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          duration_ms?: number | null
          error_message?: string | null
          id?: string
          interactions_analyzed?: number | null
          metrics?: Json | null
          posts_processed?: number | null
          run_type?: string
          started_at?: string
          status?: string
          users_processed?: number | null
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          duration_ms?: number | null
          error_message?: string | null
          id?: string
          interactions_analyzed?: number | null
          metrics?: Json | null
          posts_processed?: number | null
          run_type?: string
          started_at?: string
          status?: string
          users_processed?: number | null
        }
        Relationships: []
      }
      ml_models: {
        Row: {
          accuracy: number | null
          config: Json | null
          created_at: string
          description: string | null
          domain: string
          f1_score: number | null
          id: string
          is_active: boolean | null
          name: string
          precision_score: number | null
          recall_score: number | null
          total_correct: number | null
          total_predictions: number | null
          updated_at: string
          version: string
        }
        ComputedFields: never
        Insert: {
          accuracy?: number | null
          config?: Json | null
          created_at?: string
          description?: string | null
          domain: string
          f1_score?: number | null
          id?: string
          is_active?: boolean | null
          name: string
          precision_score?: number | null
          recall_score?: number | null
          total_correct?: number | null
          total_predictions?: number | null
          updated_at?: string
          version?: string
        }
        Update: {
          accuracy?: number | null
          config?: Json | null
          created_at?: string
          description?: string | null
          domain?: string
          f1_score?: number | null
          id?: string
          is_active?: boolean | null
          name?: string
          precision_score?: number | null
          recall_score?: number | null
          total_correct?: number | null
          total_predictions?: number | null
          updated_at?: string
          version?: string
        }
        Relationships: []
      }
      ml_post_embeddings: {
        Row: {
          created_at: string
          embedding: string | null
          embedding_source: string
          last_trained_at: string
          post_id: string
          semantic_seeded_at: string | null
          training_samples: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          embedding?: string | null
          embedding_source?: string
          last_trained_at?: string
          post_id: string
          semantic_seeded_at?: string | null
          training_samples?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          embedding?: string | null
          embedding_source?: string
          last_trained_at?: string
          post_id?: string
          semantic_seeded_at?: string | null
          training_samples?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ml_post_embeddings_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: true
            referencedRelation: "feed_posts_enriched"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ml_post_embeddings_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: true
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      ml_post_features: {
        Row: {
          avg_watch_time_ms: number | null
          content_sensitivity_score: number
          creator_id: string | null
          ctr: number
          embedding: string | null
          embedding_source: string | null
          embedding_text: string | null
          embedding_updated_at: string | null
          engagement_score: number
          engagement_velocity: number
          extracted_at: string
          has_media: boolean
          hashtags: string[]
          language: string | null
          last_embedding_requested_at: string | null
          negative_count: number
          novelty_score: number
          positive_count: number
          post_id: string
          quality_score: number
          repetitive_score: number
          revenue_score: number
          sentiment: number
          topics: string[]
          updated_at: string
          view_count: number
          watch_sample_count: number | null
          wellbeing_score: number
        }
        ComputedFields: never
        Insert: {
          avg_watch_time_ms?: number | null
          content_sensitivity_score?: number
          creator_id?: string | null
          ctr?: number
          embedding?: string | null
          embedding_source?: string | null
          embedding_text?: string | null
          embedding_updated_at?: string | null
          engagement_score?: number
          engagement_velocity?: number
          extracted_at?: string
          has_media?: boolean
          hashtags?: string[]
          language?: string | null
          last_embedding_requested_at?: string | null
          negative_count?: number
          novelty_score?: number
          positive_count?: number
          post_id: string
          quality_score?: number
          repetitive_score?: number
          revenue_score?: number
          sentiment?: number
          topics?: string[]
          updated_at?: string
          view_count?: number
          watch_sample_count?: number | null
          wellbeing_score?: number
        }
        Update: {
          avg_watch_time_ms?: number | null
          content_sensitivity_score?: number
          creator_id?: string | null
          ctr?: number
          embedding?: string | null
          embedding_source?: string | null
          embedding_text?: string | null
          embedding_updated_at?: string | null
          engagement_score?: number
          engagement_velocity?: number
          extracted_at?: string
          has_media?: boolean
          hashtags?: string[]
          language?: string | null
          last_embedding_requested_at?: string | null
          negative_count?: number
          novelty_score?: number
          positive_count?: number
          post_id?: string
          quality_score?: number
          repetitive_score?: number
          revenue_score?: number
          sentiment?: number
          topics?: string[]
          updated_at?: string
          view_count?: number
          watch_sample_count?: number | null
          wellbeing_score?: number
        }
        Relationships: []
      }
      ml_predictions: {
        Row: {
          confidence: number
          created_at: string
          domain: string
          id: string
          is_correct: boolean | null
          latency_ms: number | null
          model_id: string | null
          prediction: NonNullable<Json>
          target_id: string | null
          target_type: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          confidence?: number
          created_at?: string
          domain: string
          id?: string
          is_correct?: boolean | null
          latency_ms?: number | null
          model_id?: string | null
          prediction: NonNullable<Json>
          target_id?: string | null
          target_type?: string | null
          user_id?: string | null
        }
        Update: {
          confidence?: number
          created_at?: string
          domain?: string
          id?: string
          is_correct?: boolean | null
          latency_ms?: number | null
          model_id?: string | null
          prediction?: NonNullable<Json>
          target_id?: string | null
          target_type?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ml_predictions_model_id_fkey"
            columns: ["model_id"]
            isOneToOne: false
            referencedRelation: "ml_models"
            referencedColumns: ["id"]
          },
        ]
      }
      ml_training_feedback: {
        Row: {
          corrected_label: string
          created_at: string
          domain: string
          feedback_source: string | null
          id: string
          original_label: string | null
          prediction_id: string | null
          reason: string | null
          reviewer_id: string | null
        }
        ComputedFields: never
        Insert: {
          corrected_label: string
          created_at?: string
          domain: string
          feedback_source?: string | null
          id?: string
          original_label?: string | null
          prediction_id?: string | null
          reason?: string | null
          reviewer_id?: string | null
        }
        Update: {
          corrected_label?: string
          created_at?: string
          domain?: string
          feedback_source?: string | null
          id?: string
          original_label?: string | null
          prediction_id?: string | null
          reason?: string | null
          reviewer_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ml_training_feedback_prediction_id_fkey"
            columns: ["prediction_id"]
            isOneToOne: false
            referencedRelation: "ml_predictions"
            referencedColumns: ["id"]
          },
        ]
      }
      ml_user_embeddings: {
        Row: {
          created_at: string
          embedding: string | null
          last_trained_at: string
          training_samples: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          embedding?: string | null
          last_trained_at?: string
          training_samples?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          embedding?: string | null
          last_trained_at?: string
          training_samples?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ml_user_profiles: {
        Row: {
          author_affinity: NonNullable<Json>
          avg_dwell_ms: number | null
          avg_session_dwell_ms: number
          created_at: string
          creator_affinity: NonNullable<Json>
          daily_activity: NonNullable<Json>
          embedding: string | null
          embedding_updated_at: string | null
          hashtag_weights: NonNullable<Json>
          hourly_activity: NonNullable<Json>
          last_trained_at: string | null
          negative_topic_weights: NonNullable<Json>
          preferred_content_length: string | null
          topic_weights: NonNullable<Json>
          total_interactions: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          author_affinity?: NonNullable<Json>
          avg_dwell_ms?: number | null
          avg_session_dwell_ms?: number
          created_at?: string
          creator_affinity?: NonNullable<Json>
          daily_activity?: NonNullable<Json>
          embedding?: string | null
          embedding_updated_at?: string | null
          hashtag_weights?: NonNullable<Json>
          hourly_activity?: NonNullable<Json>
          last_trained_at?: string | null
          negative_topic_weights?: NonNullable<Json>
          preferred_content_length?: string | null
          topic_weights?: NonNullable<Json>
          total_interactions?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          author_affinity?: NonNullable<Json>
          avg_dwell_ms?: number | null
          avg_session_dwell_ms?: number
          created_at?: string
          creator_affinity?: NonNullable<Json>
          daily_activity?: NonNullable<Json>
          embedding?: string | null
          embedding_updated_at?: string | null
          hashtag_weights?: NonNullable<Json>
          hourly_activity?: NonNullable<Json>
          last_trained_at?: string | null
          negative_topic_weights?: NonNullable<Json>
          preferred_content_length?: string | null
          topic_weights?: NonNullable<Json>
          total_interactions?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      negotiations: {
        Row: {
          buyer_id: string
          conversation_id: string | null
          counter_price: number | null
          created_at: string | null
          id: string
          offered_price: number
          order_id: string | null
          original_price: number
          product_id: string
          seller_profile_id: string
          status: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          buyer_id: string
          conversation_id?: string | null
          counter_price?: number | null
          created_at?: string | null
          id?: string
          offered_price: number
          order_id?: string | null
          original_price: number
          product_id: string
          seller_profile_id: string
          status?: string
          updated_at?: string | null
        }
        Update: {
          buyer_id?: string
          conversation_id?: string | null
          counter_price?: number | null
          created_at?: string | null
          id?: string
          offered_price?: number
          order_id?: string | null
          original_price?: number
          product_id?: string
          seller_profile_id?: string
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "negotiations_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "negotiations_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "negotiations_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "negotiations_seller_profile_id_fkey"
            columns: ["seller_profile_id"]
            isOneToOne: false
            referencedRelation: "seller_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      news_comment_limits: {
        Row: {
          last_sent: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          last_sent: string
          user_id: string
        }
        Update: {
          last_sent?: string
          user_id?: string
        }
        Relationships: []
      }
      news_comment_reports: {
        Row: {
          comment_id: string
          created_at: string
          reporter_id: string
        }
        ComputedFields: never
        Insert: {
          comment_id: string
          created_at?: string
          reporter_id: string
        }
        Update: {
          comment_id?: string
          created_at?: string
          reporter_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "news_comment_reports_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: false
            referencedRelation: "news_comments"
            referencedColumns: ["id"]
          },
        ]
      }
      news_comments: {
        Row: {
          body: string
          created_at: string
          id: string
          parent_id: string | null
          removed: boolean
          thread_id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id: string
          parent_id?: string | null
          removed?: boolean
          thread_id: string
          user_id?: string | null
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          parent_id?: string | null
          removed?: boolean
          thread_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "news_comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "news_comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "news_comments_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "news_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      news_reactions: {
        Row: {
          created_at: string
          reaction: string
          thread_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          reaction: string
          thread_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          reaction?: string
          thread_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "news_reactions_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "news_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      news_threads: {
        Row: {
          canonical_url: string
          created_at: string
          id: string
          locked: boolean
          source_name: string
        }
        ComputedFields: never
        Insert: {
          canonical_url: string
          created_at?: string
          id?: string
          locked?: boolean
          source_name: string
        }
        Update: {
          canonical_url?: string
          created_at?: string
          id?: string
          locked?: boolean
          source_name?: string
        }
        Relationships: []
      }
      notification_digest_dispatches: {
        Row: {
          digest_date: string
          notification_count: number
          queued_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          digest_date: string
          notification_count: number
          queued_at?: string
          user_id: string
        }
        Update: {
          digest_date?: string
          notification_count?: number
          queued_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notification_settings: {
        Row: {
          close_friends_posts_enabled: boolean
          comments_enabled: boolean
          created_at: string
          email_notifications_enabled: boolean
          friend_requests_enabled: boolean
          id: string
          likes_enabled: boolean
          messages_enabled: boolean
          sound_enabled: boolean
          sound_type: string
          story_views_enabled: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          close_friends_posts_enabled?: boolean
          comments_enabled?: boolean
          created_at?: string
          email_notifications_enabled?: boolean
          friend_requests_enabled?: boolean
          id?: string
          likes_enabled?: boolean
          messages_enabled?: boolean
          sound_enabled?: boolean
          sound_type?: string
          story_views_enabled?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          close_friends_posts_enabled?: boolean
          comments_enabled?: boolean
          created_at?: string
          email_notifications_enabled?: boolean
          friend_requests_enabled?: boolean
          id?: string
          likes_enabled?: boolean
          messages_enabled?: boolean
          sound_enabled?: boolean
          sound_type?: string
          story_views_enabled?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          actor_id: string
          archived_at: string | null
          created_at: string
          id: string
          metadata: Json | null
          post_id: string | null
          read_at: string | null
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          archived_at?: string | null
          created_at?: string
          id?: string
          metadata?: Json | null
          post_id?: string | null
          read_at?: string | null
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        Update: {
          actor_id?: string
          archived_at?: string | null
          created_at?: string
          id?: string
          metadata?: Json | null
          post_id?: string | null
          read_at?: string | null
          type?: Database["public"]["Enums"]["notification_type"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "feed_posts_enriched"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          commission_amount: number
          created_at: string
          id: string
          order_id: string
          price: number
          product_id: string | null
          quantity: number
          seller_id: string
          seller_payout: number
          status: Database["public"]["Enums"]["order_status"]
          subtotal: number
          title: string
        }
        ComputedFields: never
        Insert: {
          commission_amount: number
          created_at?: string
          id?: string
          order_id: string
          price: number
          product_id?: string | null
          quantity?: number
          seller_id: string
          seller_payout: number
          status?: Database["public"]["Enums"]["order_status"]
          subtotal: number
          title: string
        }
        Update: {
          commission_amount?: number
          created_at?: string
          id?: string
          order_id?: string
          price?: number
          product_id?: string | null
          quantity?: number
          seller_id?: string
          seller_payout?: number
          status?: Database["public"]["Enums"]["order_status"]
          subtotal?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "seller_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          buyer_id: string
          cancelled_at: string | null
          commission_amount: number
          commission_rate: number
          created_at: string
          delivered_at: string | null
          id: string
          notes: string | null
          order_number: string
          packing_video_status: string
          packing_video_url: string | null
          paid_at: string | null
          payment_intent_id: string | null
          payment_verified_at: string | null
          shipped_at: string | null
          shipping_address: Json | null
          shipping_label_url: string | null
          shipping_method: string | null
          shipping_relay_address: string | null
          shipping_relay_city: string | null
          shipping_relay_country: string | null
          shipping_relay_id: string | null
          shipping_relay_name: string | null
          shipping_relay_postcode: string | null
          shipping_weight_grams: number | null
          status: Database["public"]["Enums"]["order_status"]
          stripe_checkout_session_id: string | null
          stripe_customer_id: string | null
          subtotal: number
          total: number
          tracking_number: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          buyer_id: string
          cancelled_at?: string | null
          commission_amount: number
          commission_rate?: number
          created_at?: string
          delivered_at?: string | null
          id?: string
          notes?: string | null
          order_number: string
          packing_video_status?: string
          packing_video_url?: string | null
          paid_at?: string | null
          payment_intent_id?: string | null
          payment_verified_at?: string | null
          shipped_at?: string | null
          shipping_address?: Json | null
          shipping_label_url?: string | null
          shipping_method?: string | null
          shipping_relay_address?: string | null
          shipping_relay_city?: string | null
          shipping_relay_country?: string | null
          shipping_relay_id?: string | null
          shipping_relay_name?: string | null
          shipping_relay_postcode?: string | null
          shipping_weight_grams?: number | null
          status?: Database["public"]["Enums"]["order_status"]
          stripe_checkout_session_id?: string | null
          stripe_customer_id?: string | null
          subtotal: number
          total: number
          tracking_number?: string | null
          updated_at?: string
        }
        Update: {
          buyer_id?: string
          cancelled_at?: string | null
          commission_amount?: number
          commission_rate?: number
          created_at?: string
          delivered_at?: string | null
          id?: string
          notes?: string | null
          order_number?: string
          packing_video_status?: string
          packing_video_url?: string | null
          paid_at?: string | null
          payment_intent_id?: string | null
          payment_verified_at?: string | null
          shipped_at?: string | null
          shipping_address?: Json | null
          shipping_label_url?: string | null
          shipping_method?: string | null
          shipping_relay_address?: string | null
          shipping_relay_city?: string | null
          shipping_relay_country?: string | null
          shipping_relay_id?: string | null
          shipping_relay_name?: string | null
          shipping_relay_postcode?: string | null
          shipping_weight_grams?: number | null
          status?: Database["public"]["Enums"]["order_status"]
          stripe_checkout_session_id?: string | null
          stripe_customer_id?: string | null
          subtotal?: number
          total?: number
          tracking_number?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      page_admins: {
        Row: {
          added_at: string
          id: string
          page_id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          added_at?: string
          id?: string
          page_id: string
          role?: string
          user_id: string
        }
        Update: {
          added_at?: string
          id?: string
          page_id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "page_admins_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "pages"
            referencedColumns: ["id"]
          },
        ]
      }
      page_followers: {
        Row: {
          followed_at: string
          id: string
          page_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          followed_at?: string
          id?: string
          page_id: string
          user_id: string
        }
        Update: {
          followed_at?: string
          id?: string
          page_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "page_followers_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "pages"
            referencedColumns: ["id"]
          },
        ]
      }
      page_posts: {
        Row: {
          body: string
          created_at: string
          id: string
          image_url: string | null
          page_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          image_url?: string | null
          page_id: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          image_url?: string | null
          page_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "page_posts_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "pages"
            referencedColumns: ["id"]
          },
        ]
      }
      pages: {
        Row: {
          address: string | null
          category: string
          cover_image_url: string | null
          created_at: string
          created_by: string
          description: string | null
          email: string | null
          id: string
          name: string
          phone: string | null
          profile_image_url: string | null
          updated_at: string
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          category?: string
          cover_image_url?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          email?: string | null
          id?: string
          name: string
          phone?: string | null
          profile_image_url?: string | null
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          address?: string | null
          category?: string
          cover_image_url?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          email?: string | null
          id?: string
          name?: string
          phone?: string | null
          profile_image_url?: string | null
          updated_at?: string
          website_url?: string | null
        }
        Relationships: []
      }
      parental_controls: {
        Row: {
          allowed_categories: string[]
          created_at: string
          id: string
          is_active: boolean
          is_minor: boolean
          pin_hash: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          allowed_categories?: string[]
          created_at?: string
          id?: string
          is_active?: boolean
          is_minor?: boolean
          pin_hash: string
          updated_at?: string
          user_id: string
        }
        Update: {
          allowed_categories?: string[]
          created_at?: string
          id?: string
          is_active?: boolean
          is_minor?: boolean
          pin_hash?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      partner_media_items: {
        Row: {
          canonical_url: string
          discussion_id: string | null
          excerpt: string
          expires_at: string
          external_id: string
          family_safe: boolean
          id: string
          kind: string
          moderated: boolean
          partner_id: string
          published_at: string
          thumbnail_url: string | null
          title: string
          youtube_id: string | null
        }
        ComputedFields: never
        Insert: {
          canonical_url: string
          discussion_id?: string | null
          excerpt?: string
          expires_at: string
          external_id: string
          family_safe?: boolean
          id?: string
          kind: string
          moderated?: boolean
          partner_id: string
          published_at: string
          thumbnail_url?: string | null
          title: string
          youtube_id?: string | null
        }
        Update: {
          canonical_url?: string
          discussion_id?: string | null
          excerpt?: string
          expires_at?: string
          external_id?: string
          family_safe?: boolean
          id?: string
          kind?: string
          moderated?: boolean
          partner_id?: string
          published_at?: string
          thumbnail_url?: string | null
          title?: string
          youtube_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "partner_media_items_discussion_id_fkey"
            columns: ["discussion_id"]
            isOneToOne: false
            referencedRelation: "news_threads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_media_items_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "media_partners"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_rss_sources: {
        Row: {
          auto_publish: boolean
          enabled: boolean
          etag: string | null
          id: string
          last_checked_at: string | null
          last_error: string | null
          last_items: number
          last_modified: string | null
          last_status: string | null
          last_success_at: string | null
          lease_token: string | null
          lease_until: string | null
          next_fetch_at: string
          partner_id: string
          source_key: string
        }
        ComputedFields: never
        Insert: {
          auto_publish?: boolean
          enabled?: boolean
          etag?: string | null
          id?: string
          last_checked_at?: string | null
          last_error?: string | null
          last_items?: number
          last_modified?: string | null
          last_status?: string | null
          last_success_at?: string | null
          lease_token?: string | null
          lease_until?: string | null
          next_fetch_at?: string
          partner_id: string
          source_key: string
        }
        Update: {
          auto_publish?: boolean
          enabled?: boolean
          etag?: string | null
          id?: string
          last_checked_at?: string | null
          last_error?: string | null
          last_items?: number
          last_modified?: string | null
          last_status?: string | null
          last_success_at?: string | null
          lease_token?: string | null
          lease_until?: string | null
          next_fetch_at?: string
          partner_id?: string
          source_key?: string
        }
        Relationships: [
          {
            foreignKeyName: "partner_rss_sources_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "media_partners"
            referencedColumns: ["id"]
          },
        ]
      }
      post_views: {
        Row: {
          id: string
          post_id: string
          user_id: string
          viewed_at: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          post_id: string
          user_id: string
          viewed_at?: string
        }
        Update: {
          id?: string
          post_id?: string
          user_id?: string
          viewed_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_views_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "feed_posts_enriched"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_views_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      posts: {
        Row: {
          body: string
          comments_count: number
          created_at: string
          expires_at: string | null
          id: string
          image_url: string | null
          likes_count: number
          media_thumbnail_url: string | null
          publish_at: string | null
          subscriber_only: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          comments_count?: number
          created_at?: string
          expires_at?: string | null
          id?: string
          image_url?: string | null
          likes_count?: number
          media_thumbnail_url?: string | null
          publish_at?: string | null
          subscriber_only?: boolean
          user_id: string
        }
        Update: {
          body?: string
          comments_count?: number
          created_at?: string
          expires_at?: string | null
          id?: string
          image_url?: string | null
          likes_count?: number
          media_thumbnail_url?: string | null
          publish_at?: string | null
          subscriber_only?: boolean
          user_id?: string
        }
        Relationships: []
      }
      privacy_settings: {
        Row: {
          ai_data_sharing_enabled: boolean
          ai_personalization_enabled: boolean
          analytics_enabled: boolean
          comments_allowed: string
          created_at: string
          daily_limit_minutes: number | null
          detox_schedule: Json | null
          friends_list_visibility: string
          ghost_mode: boolean
          id: string
          likes_visibility: string
          messages_allowed: string
          online_status_visibility: string
          posts_visibility: string
          profile_visibility: string
          search_engine_indexing: boolean
          updated_at: string
          user_id: string
          wall_visibility: string
        }
        ComputedFields: never
        Insert: {
          ai_data_sharing_enabled?: boolean
          ai_personalization_enabled?: boolean
          analytics_enabled?: boolean
          comments_allowed?: string
          created_at?: string
          daily_limit_minutes?: number | null
          detox_schedule?: Json | null
          friends_list_visibility?: string
          ghost_mode?: boolean
          id?: string
          likes_visibility?: string
          messages_allowed?: string
          online_status_visibility?: string
          posts_visibility?: string
          profile_visibility?: string
          search_engine_indexing?: boolean
          updated_at?: string
          user_id: string
          wall_visibility?: string
        }
        Update: {
          ai_data_sharing_enabled?: boolean
          ai_personalization_enabled?: boolean
          analytics_enabled?: boolean
          comments_allowed?: string
          created_at?: string
          daily_limit_minutes?: number | null
          detox_schedule?: Json | null
          friends_list_visibility?: string
          ghost_mode?: boolean
          id?: string
          likes_visibility?: string
          messages_allowed?: string
          online_status_visibility?: string
          posts_visibility?: string
          profile_visibility?: string
          search_engine_indexing?: boolean
          updated_at?: string
          user_id?: string
          wall_visibility?: string
        }
        Relationships: []
      }
      product_favorites: {
        Row: {
          created_at: string
          id: string
          product_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          product_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          product_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_favorites_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_reviews: {
        Row: {
          body: string | null
          created_at: string
          helpful_count: number
          id: string
          images: string[] | null
          is_verified_purchase: boolean
          order_item_id: string | null
          product_id: string
          rating: number
          title: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          helpful_count?: number
          id?: string
          images?: string[] | null
          is_verified_purchase?: boolean
          order_item_id?: string | null
          product_id: string
          rating: number
          title?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          helpful_count?: number
          id?: string
          images?: string[] | null
          is_verified_purchase?: boolean
          order_item_id?: string | null
          product_id?: string
          rating?: number
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_reviews_order_item_id_fkey"
            columns: ["order_item_id"]
            isOneToOne: false
            referencedRelation: "order_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          category: string
          city: string | null
          color: string | null
          compare_at_price: number | null
          condition: string | null
          country: string | null
          created_at: string
          description: string | null
          digital_file_url: string | null
          id: string
          images: string[] | null
          is_active: boolean
          is_featured: boolean
          order_count: number
          price: number
          product_type: Database["public"]["Enums"]["product_type"]
          rating_average: number | null
          rating_count: number
          region: string | null
          seller_id: string
          shipping_price: number | null
          shipping_type: string
          size: string | null
          stock_quantity: number | null
          tags: string[] | null
          thumbnail_url: string | null
          title: string
          updated_at: string
          view_count: number
          weight_grams: number | null
        }
        ComputedFields: never
        Insert: {
          category?: string
          city?: string | null
          color?: string | null
          compare_at_price?: number | null
          condition?: string | null
          country?: string | null
          created_at?: string
          description?: string | null
          digital_file_url?: string | null
          id?: string
          images?: string[] | null
          is_active?: boolean
          is_featured?: boolean
          order_count?: number
          price: number
          product_type?: Database["public"]["Enums"]["product_type"]
          rating_average?: number | null
          rating_count?: number
          region?: string | null
          seller_id: string
          shipping_price?: number | null
          shipping_type?: string
          size?: string | null
          stock_quantity?: number | null
          tags?: string[] | null
          thumbnail_url?: string | null
          title: string
          updated_at?: string
          view_count?: number
          weight_grams?: number | null
        }
        Update: {
          category?: string
          city?: string | null
          color?: string | null
          compare_at_price?: number | null
          condition?: string | null
          country?: string | null
          created_at?: string
          description?: string | null
          digital_file_url?: string | null
          id?: string
          images?: string[] | null
          is_active?: boolean
          is_featured?: boolean
          order_count?: number
          price?: number
          product_type?: Database["public"]["Enums"]["product_type"]
          rating_average?: number | null
          rating_count?: number
          region?: string | null
          seller_id?: string
          shipping_price?: number | null
          shipping_type?: string
          size?: string | null
          stock_quantity?: number | null
          tags?: string[] | null
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
          view_count?: number
          weight_grams?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "products_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "seller_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          age_verification_status: string
          age_verified: boolean
          avatar_url: string | null
          bio: string | null
          city: string | null
          cover_position_y: number | null
          cover_url: string | null
          created_at: string
          creator_since: string | null
          creator_tier: string | null
          date_of_birth: string | null
          education_city: string | null
          education_level: string | null
          feed_bg_url: string | null
          field_visibility: Json | null
          id: string
          interests: string[] | null
          is_creator: boolean
          mood_emoji: string | null
          mood_text: string | null
          mood_updated_at: string | null
          name: string
          onboarding_completed: boolean
          onboarding_step: number
          phone_number: string | null
          profile_bg_url: string | null
          profile_music_url: string | null
          profile_type: string | null
          relationship_status: string | null
          updated_at: string
          user_id: string
          website_url: string | null
          work: string | null
        }
        ComputedFields: never
        Insert: {
          age_verification_status?: string
          age_verified?: boolean
          avatar_url?: string | null
          bio?: string | null
          city?: string | null
          cover_position_y?: number | null
          cover_url?: string | null
          created_at?: string
          creator_since?: string | null
          creator_tier?: string | null
          date_of_birth?: string | null
          education_city?: string | null
          education_level?: string | null
          feed_bg_url?: string | null
          field_visibility?: Json | null
          id?: string
          interests?: string[] | null
          is_creator?: boolean
          mood_emoji?: string | null
          mood_text?: string | null
          mood_updated_at?: string | null
          name: string
          onboarding_completed?: boolean
          onboarding_step?: number
          phone_number?: string | null
          profile_bg_url?: string | null
          profile_music_url?: string | null
          profile_type?: string | null
          relationship_status?: string | null
          updated_at?: string
          user_id: string
          website_url?: string | null
          work?: string | null
        }
        Update: {
          age_verification_status?: string
          age_verified?: boolean
          avatar_url?: string | null
          bio?: string | null
          city?: string | null
          cover_position_y?: number | null
          cover_url?: string | null
          created_at?: string
          creator_since?: string | null
          creator_tier?: string | null
          date_of_birth?: string | null
          education_city?: string | null
          education_level?: string | null
          feed_bg_url?: string | null
          field_visibility?: Json | null
          id?: string
          interests?: string[] | null
          is_creator?: boolean
          mood_emoji?: string | null
          mood_text?: string | null
          mood_updated_at?: string | null
          name?: string
          onboarding_completed?: boolean
          onboarding_step?: number
          phone_number?: string | null
          profile_bg_url?: string | null
          profile_music_url?: string | null
          profile_type?: string | null
          relationship_status?: string | null
          updated_at?: string
          user_id?: string
          website_url?: string | null
          work?: string | null
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          p256dh: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          p256dh: string
          updated_at?: string
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          p256dh?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      quality_events: {
        Row: {
          author_id: string | null
          client_event_id: string | null
          content_id: string
          created_at: string
          event_type: string
          id: number
          is_ios: boolean
          metadata: NonNullable<Json>
          session_id: string
          surface: string
          user_id: string | null
          value: number
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          client_event_id?: string | null
          content_id: string
          created_at?: string
          event_type: string
          id?: number
          is_ios?: boolean
          metadata?: NonNullable<Json>
          session_id: string
          surface: string
          user_id?: string | null
          value?: number
        }
        Update: {
          author_id?: string | null
          client_event_id?: string | null
          content_id?: string
          created_at?: string
          event_type?: string
          id?: number
          is_ios?: boolean
          metadata?: NonNullable<Json>
          session_id?: string
          surface?: string
          user_id?: string | null
          value?: number
        }
        Relationships: []
      }
      rate_limits: {
        Row: {
          action_count: number
          action_type: string
          created_at: string
          id: string
          is_blocked: boolean
          user_id: string
          window_end: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          action_count?: number
          action_type: string
          created_at?: string
          id?: string
          is_blocked?: boolean
          user_id: string
          window_end?: string
          window_start?: string
        }
        Update: {
          action_count?: number
          action_type?: string
          created_at?: string
          id?: string
          is_blocked?: boolean
          user_id?: string
          window_end?: string
          window_start?: string
        }
        Relationships: []
      }
      restricted_friends: {
        Row: {
          created_at: string
          id: string
          restrict_feed: boolean
          restrict_messages: boolean
          restrict_profile: boolean
          restrict_stories: boolean
          restricted_user_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          restrict_feed?: boolean
          restrict_messages?: boolean
          restrict_profile?: boolean
          restrict_stories?: boolean
          restricted_user_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          restrict_feed?: boolean
          restrict_messages?: boolean
          restrict_profile?: boolean
          restrict_stories?: boolean
          restricted_user_id?: string
          user_id?: string
        }
        Relationships: []
      }
      sealed_delivery_tokens: {
        Row: {
          consumed_at: string | null
          created_at: string
          expires_at: string
          recipient_user_id: string
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          consumed_at?: string | null
          created_at?: string
          expires_at: string
          recipient_user_id: string
          token_hash: string
        }
        Update: {
          consumed_at?: string | null
          created_at?: string
          expires_at?: string
          recipient_user_id?: string
          token_hash?: string
        }
        Relationships: []
      }
      sealed_sender_events: {
        Row: {
          anonymous_sender_tag: string
          conversation_id: string | null
          created_at: string
          id: string
          recipient_user_id: string | null
          sender_hint_hash: string | null
        }
        ComputedFields: never
        Insert: {
          anonymous_sender_tag: string
          conversation_id?: string | null
          created_at?: string
          id?: string
          recipient_user_id?: string | null
          sender_hint_hash?: string | null
        }
        Update: {
          anonymous_sender_tag?: string
          conversation_id?: string | null
          created_at?: string
          id?: string
          recipient_user_id?: string | null
          sender_hint_hash?: string | null
        }
        Relationships: []
      }
      sealed_sender_messages: {
        Row: {
          anonymous_sender_tag: string
          context_id: string | null
          conversation_id: string
          created_at: string
          delivered_at: string | null
          delivery_state: string
          id: string
          read_at: string | null
          recipient_user_id: string
          sealed_header: NonNullable<Json>
          sealed_payload: string
        }
        ComputedFields: never
        Insert: {
          anonymous_sender_tag: string
          context_id?: string | null
          conversation_id: string
          created_at?: string
          delivered_at?: string | null
          delivery_state?: string
          id?: string
          read_at?: string | null
          recipient_user_id: string
          sealed_header?: NonNullable<Json>
          sealed_payload: string
        }
        Update: {
          anonymous_sender_tag?: string
          context_id?: string | null
          conversation_id?: string
          created_at?: string
          delivered_at?: string | null
          delivery_state?: string
          id?: string
          read_at?: string | null
          recipient_user_id?: string
          sealed_header?: NonNullable<Json>
          sealed_payload?: string
        }
        Relationships: []
      }
      sealed_sender_tokens: {
        Row: {
          consumed_at: string | null
          context_id: string | null
          conversation_id: string
          created_at: string
          expires_at: string
          id: string
          issued_at: string
          nonce: string
          protocol_version: number
          recipient_user_id: string
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          consumed_at?: string | null
          context_id?: string | null
          conversation_id: string
          created_at?: string
          expires_at: string
          id?: string
          issued_at: string
          nonce: string
          protocol_version: number
          recipient_user_id: string
          token_hash: string
        }
        Update: {
          consumed_at?: string | null
          context_id?: string | null
          conversation_id?: string
          created_at?: string
          expires_at?: string
          id?: string
          issued_at?: string
          nonce?: string
          protocol_version?: number
          recipient_user_id?: string
          token_hash?: string
        }
        Relationships: []
      }
      security_ai_patterns: {
        Row: {
          autonomy_level: number | null
          avg_reaction_ms: number | null
          confidence: number
          confirmed_count: number | null
          created_at: string
          detection_rule: string
          false_positive_count: number | null
          id: string
          is_active: boolean
          last_matched_at: string | null
          pattern_name: string
          pattern_signature: NonNullable<Json>
          severity: string
          source: string
          times_matched: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          autonomy_level?: number | null
          avg_reaction_ms?: number | null
          confidence?: number
          confirmed_count?: number | null
          created_at?: string
          detection_rule: string
          false_positive_count?: number | null
          id?: string
          is_active?: boolean
          last_matched_at?: string | null
          pattern_name: string
          pattern_signature?: NonNullable<Json>
          severity?: string
          source?: string
          times_matched?: number
          updated_at?: string
        }
        Update: {
          autonomy_level?: number | null
          avg_reaction_ms?: number | null
          confidence?: number
          confirmed_count?: number | null
          created_at?: string
          detection_rule?: string
          false_positive_count?: number | null
          id?: string
          is_active?: boolean
          last_matched_at?: string | null
          pattern_name?: string
          pattern_signature?: NonNullable<Json>
          severity?: string
          source?: string
          times_matched?: number
          updated_at?: string
        }
        Relationships: []
      }
      security_alert_config: {
        Row: {
          alert_email: string
          created_at: string
          id: string
          is_active: boolean
          min_severity: string
        }
        ComputedFields: never
        Insert: {
          alert_email: string
          created_at?: string
          id?: string
          is_active?: boolean
          min_severity?: string
        }
        Update: {
          alert_email?: string
          created_at?: string
          id?: string
          is_active?: boolean
          min_severity?: string
        }
        Relationships: []
      }
      security_auto_mitigations: {
        Row: {
          action_result: Json | null
          autonomy_level: number | null
          confidence_score: number | null
          created_at: string
          id: string
          incident_id: string | null
          mitigation_type: string
          reason: string
          severity: string | null
          source_ip: string | null
        }
        ComputedFields: never
        Insert: {
          action_result?: Json | null
          autonomy_level?: number | null
          confidence_score?: number | null
          created_at?: string
          id?: string
          incident_id?: string | null
          mitigation_type: string
          reason: string
          severity?: string | null
          source_ip?: string | null
        }
        Update: {
          action_result?: Json | null
          autonomy_level?: number | null
          confidence_score?: number | null
          created_at?: string
          id?: string
          incident_id?: string | null
          mitigation_type?: string
          reason?: string
          severity?: string | null
          source_ip?: string | null
        }
        Relationships: []
      }
      security_incidents: {
        Row: {
          ai_analysis: string | null
          ai_recommendation: string | null
          alert_sent: boolean
          attack_vector: string | null
          autonomy_level: number | null
          confidence_factors: Json | null
          confidence_score: number | null
          created_at: string
          detection_source: string | null
          human_verified: boolean | null
          id: string
          incident_type: string
          raw_data: Json | null
          resolved_at: string | null
          severity: string
          source_ip: string | null
          status: string
          success: boolean
          target_endpoint: string | null
          vulnerability_found: string | null
          was_false_positive: boolean | null
        }
        ComputedFields: never
        Insert: {
          ai_analysis?: string | null
          ai_recommendation?: string | null
          alert_sent?: boolean
          attack_vector?: string | null
          autonomy_level?: number | null
          confidence_factors?: Json | null
          confidence_score?: number | null
          created_at?: string
          detection_source?: string | null
          human_verified?: boolean | null
          id?: string
          incident_type?: string
          raw_data?: Json | null
          resolved_at?: string | null
          severity?: string
          source_ip?: string | null
          status?: string
          success?: boolean
          target_endpoint?: string | null
          vulnerability_found?: string | null
          was_false_positive?: boolean | null
        }
        Update: {
          ai_analysis?: string | null
          ai_recommendation?: string | null
          alert_sent?: boolean
          attack_vector?: string | null
          autonomy_level?: number | null
          confidence_factors?: Json | null
          confidence_score?: number | null
          created_at?: string
          detection_source?: string | null
          human_verified?: boolean | null
          id?: string
          incident_type?: string
          raw_data?: Json | null
          resolved_at?: string | null
          severity?: string
          source_ip?: string | null
          status?: string
          success?: boolean
          target_endpoint?: string | null
          vulnerability_found?: string | null
          was_false_positive?: boolean | null
        }
        Relationships: []
      }
      security_logs: {
        Row: {
          created_at: string
          details: Json | null
          event_type: string
          id: string
          ip_address: string | null
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details?: Json | null
          event_type: string
          id?: string
          ip_address?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          details?: Json | null
          event_type?: string
          id?: string
          ip_address?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      security_quality_metrics: {
        Row: {
          ai_cost_saved: boolean | null
          ai_detections: number | null
          autonomy_level: number | null
          autonomy_score: number | null
          confirmed_threats: number | null
          created_at: string
          detection_rate: number | null
          false_negatives: number | null
          false_positives: number | null
          gemini_calls: number | null
          id: string
          local_detections: number | null
          metadata: Json | null
          patterns_learned: number | null
          patterns_used: number | null
          reaction_time_ms: number | null
          scan_id: string
          total_incidents: number | null
        }
        ComputedFields: never
        Insert: {
          ai_cost_saved?: boolean | null
          ai_detections?: number | null
          autonomy_level?: number | null
          autonomy_score?: number | null
          confirmed_threats?: number | null
          created_at?: string
          detection_rate?: number | null
          false_negatives?: number | null
          false_positives?: number | null
          gemini_calls?: number | null
          id?: string
          local_detections?: number | null
          metadata?: Json | null
          patterns_learned?: number | null
          patterns_used?: number | null
          reaction_time_ms?: number | null
          scan_id: string
          total_incidents?: number | null
        }
        Update: {
          ai_cost_saved?: boolean | null
          ai_detections?: number | null
          autonomy_level?: number | null
          autonomy_score?: number | null
          confirmed_threats?: number | null
          created_at?: string
          detection_rate?: number | null
          false_negatives?: number | null
          false_positives?: number | null
          gemini_calls?: number | null
          id?: string
          local_detections?: number | null
          metadata?: Json | null
          patterns_learned?: number | null
          patterns_used?: number | null
          reaction_time_ms?: number | null
          scan_id?: string
          total_incidents?: number | null
        }
        Relationships: []
      }
      seller_payouts: {
        Row: {
          amount: number
          created_at: string
          id: string
          notes: string | null
          order_item_id: string | null
          paid_at: string | null
          seller_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          id?: string
          notes?: string | null
          order_item_id?: string | null
          paid_at?: string | null
          seller_id: string
          status?: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          notes?: string | null
          order_item_id?: string | null
          paid_at?: string | null
          seller_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "seller_payouts_order_item_id_fkey"
            columns: ["order_item_id"]
            isOneToOne: false
            referencedRelation: "order_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seller_payouts_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "seller_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      seller_profiles: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          is_verified: boolean
          rating_average: number | null
          rating_count: number
          store_banner_url: string | null
          store_description: string | null
          store_logo_url: string | null
          store_name: string
          total_revenue: number
          total_sales: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          is_verified?: boolean
          rating_average?: number | null
          rating_count?: number
          store_banner_url?: string | null
          store_description?: string | null
          store_logo_url?: string | null
          store_name: string
          total_revenue?: number
          total_sales?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          is_verified?: boolean
          rating_average?: number | null
          rating_count?: number
          store_banner_url?: string | null
          store_description?: string | null
          store_logo_url?: string | null
          store_name?: string
          total_revenue?: number
          total_sales?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      seller_reviews: {
        Row: {
          body: string | null
          created_at: string
          id: string
          order_id: string | null
          rating: number
          seller_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          order_id?: string | null
          rating: number
          seller_id: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          order_id?: string | null
          rating?: number
          seller_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "seller_reviews_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seller_reviews_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "seller_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      sender_key_distribution: {
        Row: {
          consumed_at: string | null
          conversation_id: string
          created_at: string
          encrypted_skdm: string
          id: string
          recipient_device_id: string
          recipient_user_id: string
          sender_device_id: string
          sender_user_id: string
        }
        ComputedFields: never
        Insert: {
          consumed_at?: string | null
          conversation_id: string
          created_at?: string
          encrypted_skdm: string
          id?: string
          recipient_device_id: string
          recipient_user_id: string
          sender_device_id: string
          sender_user_id: string
        }
        Update: {
          consumed_at?: string | null
          conversation_id?: string
          created_at?: string
          encrypted_skdm?: string
          id?: string
          recipient_device_id?: string
          recipient_user_id?: string
          sender_device_id?: string
          sender_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sender_key_distribution_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      short_videos: {
        Row: {
          caption: string | null
          comment_count: number
          created_at: string
          duration_seconds: number
          hashtags: string[] | null
          id: string
          is_public: boolean
          like_count: number
          share_count: number
          sound_id: string | null
          sound_name: string | null
          thumbnail_url: string | null
          updated_at: string
          user_id: string
          video_url: string
          view_count: number
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          comment_count?: number
          created_at?: string
          duration_seconds?: number
          hashtags?: string[] | null
          id?: string
          is_public?: boolean
          like_count?: number
          share_count?: number
          sound_id?: string | null
          sound_name?: string | null
          thumbnail_url?: string | null
          updated_at?: string
          user_id: string
          video_url: string
          view_count?: number
        }
        Update: {
          caption?: string | null
          comment_count?: number
          created_at?: string
          duration_seconds?: number
          hashtags?: string[] | null
          id?: string
          is_public?: boolean
          like_count?: number
          share_count?: number
          sound_id?: string | null
          sound_name?: string | null
          thumbnail_url?: string | null
          updated_at?: string
          user_id?: string
          video_url?: string
          view_count?: number
        }
        Relationships: []
      }
      stories: {
        Row: {
          caption: string | null
          created_at: string
          expires_at: string
          id: string
          image_url: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          image_url: string
          user_id: string
        }
        Update: {
          caption?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          image_url?: string
          user_id?: string
        }
        Relationships: []
      }
      story_likes: {
        Row: {
          created_at: string
          id: string
          story_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          story_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          story_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "story_likes_story_id_fkey"
            columns: ["story_id"]
            isOneToOne: false
            referencedRelation: "stories"
            referencedColumns: ["id"]
          },
        ]
      }
      story_views: {
        Row: {
          id: string
          story_id: string
          viewed_at: string
          viewer_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          story_id: string
          viewed_at?: string
          viewer_id: string
        }
        Update: {
          id?: string
          story_id?: string
          viewed_at?: string
          viewer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "story_views_story_id_fkey"
            columns: ["story_id"]
            isOneToOne: false
            referencedRelation: "stories"
            referencedColumns: ["id"]
          },
        ]
      }
      stripe_processed_events: {
        Row: {
          event_id: string
          event_type: string
          processed_at: string
        }
        ComputedFields: never
        Insert: {
          event_id: string
          event_type: string
          processed_at?: string
        }
        Update: {
          event_id?: string
          event_type?: string
          processed_at?: string
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      threat_decisions: {
        Row: {
          action_taken: string
          category: string
          confidence: number
          created_at: string
          decided_by: string | null
          detector: string
          endpoint: string
          id: string
          ip: string | null
          payload_hash: string | null
          reason: string | null
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action_taken: string
          category: string
          confidence: number
          created_at?: string
          decided_by?: string | null
          detector: string
          endpoint: string
          id?: string
          ip?: string | null
          payload_hash?: string | null
          reason?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action_taken?: string
          category?: string
          confidence?: number
          created_at?: string
          decided_by?: string | null
          detector?: string
          endpoint?: string
          id?: string
          ip?: string | null
          payload_hash?: string | null
          reason?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      threat_model_weights: {
        Row: {
          accuracy: number | null
          active: boolean
          bias: number
          f1: number | null
          id: string
          notes: string | null
          precision_score: number | null
          recall: number | null
          samples_used: number
          trained_at: string
          version: number
          weights: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          accuracy?: number | null
          active?: boolean
          bias?: number
          f1?: number | null
          id?: string
          notes?: string | null
          precision_score?: number | null
          recall?: number | null
          samples_used?: number
          trained_at?: string
          version: number
          weights: NonNullable<Json>
        }
        Update: {
          accuracy?: number | null
          active?: boolean
          bias?: number
          f1?: number | null
          id?: string
          notes?: string | null
          precision_score?: number | null
          recall?: number | null
          samples_used?: number
          trained_at?: string
          version?: number
          weights?: NonNullable<Json>
        }
        Relationships: []
      }
      threat_training_samples: {
        Row: {
          category: string | null
          created_at: string
          endpoint: string | null
          features: NonNullable<Json>
          id: string
          label: number
          source: string
          used_in_version: number | null
          weight: number
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          endpoint?: string | null
          features: NonNullable<Json>
          id?: string
          label: number
          source: string
          used_in_version?: number | null
          weight?: number
        }
        Update: {
          category?: string | null
          created_at?: string
          endpoint?: string | null
          features?: NonNullable<Json>
          id?: string
          label?: number
          source?: string
          used_in_version?: number | null
          weight?: number
        }
        Relationships: []
      }
      tips: {
        Row: {
          amount: number
          commission_amount: number
          commission_rate: number
          created_at: string
          creator_id: string
          creator_payout: number
          id: string
          live_stream_id: string | null
          message: string | null
          paid_at: string | null
          status: string
          stripe_session_id: string | null
          tipper_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          commission_amount: number
          commission_rate?: number
          created_at?: string
          creator_id: string
          creator_payout: number
          id?: string
          live_stream_id?: string | null
          message?: string | null
          paid_at?: string | null
          status?: string
          stripe_session_id?: string | null
          tipper_id: string
        }
        Update: {
          amount?: number
          commission_amount?: number
          commission_rate?: number
          created_at?: string
          creator_id?: string
          creator_payout?: number
          id?: string
          live_stream_id?: string | null
          message?: string | null
          paid_at?: string | null
          status?: string
          stripe_session_id?: string | null
          tipper_id?: string
        }
        Relationships: []
      }
      trust_scores: {
        Row: {
          account_age_score: number
          created_at: string
          disputes_lost: number
          disputes_opened: number
          flag_reason: string | null
          id: string
          is_flagged: boolean
          is_verified_identity: boolean
          reports_confirmed: number
          reports_received: number
          social_score: number
          successful_purchases: number
          successful_sales: number
          transaction_score: number
          trust_score: number
          updated_at: string
          user_id: string
          verification_score: number
        }
        ComputedFields: never
        Insert: {
          account_age_score?: number
          created_at?: string
          disputes_lost?: number
          disputes_opened?: number
          flag_reason?: string | null
          id?: string
          is_flagged?: boolean
          is_verified_identity?: boolean
          reports_confirmed?: number
          reports_received?: number
          social_score?: number
          successful_purchases?: number
          successful_sales?: number
          transaction_score?: number
          trust_score?: number
          updated_at?: string
          user_id: string
          verification_score?: number
        }
        Update: {
          account_age_score?: number
          created_at?: string
          disputes_lost?: number
          disputes_opened?: number
          flag_reason?: string | null
          id?: string
          is_flagged?: boolean
          is_verified_identity?: boolean
          reports_confirmed?: number
          reports_received?: number
          social_score?: number
          successful_purchases?: number
          successful_sales?: number
          transaction_score?: number
          trust_score?: number
          updated_at?: string
          user_id?: string
          verification_score?: number
        }
        Relationships: []
      }
      tv_channels: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          theme: string
          thumbnail_url: string | null
          updated_at: string
          user_id: string
          viewer_count: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          theme?: string
          thumbnail_url?: string | null
          updated_at?: string
          user_id: string
          viewer_count?: number
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          theme?: string
          thumbnail_url?: string | null
          updated_at?: string
          user_id?: string
          viewer_count?: number
        }
        Relationships: []
      }
      user_backups: {
        Row: {
          backup_type: string
          created_at: string
          encrypted_blob: string
          id: string
          iv: string
          master_key_iv: string | null
          mk_attempts_count: number
          mk_attempts_window_start: string | null
          mk_locked_until: string | null
          salt: string
          user_id: string
          wrapped_master_key: string | null
        }
        ComputedFields: never
        Insert: {
          backup_type?: string
          created_at?: string
          encrypted_blob: string
          id?: string
          iv: string
          master_key_iv?: string | null
          mk_attempts_count?: number
          mk_attempts_window_start?: string | null
          mk_locked_until?: string | null
          salt: string
          user_id: string
          wrapped_master_key?: string | null
        }
        Update: {
          backup_type?: string
          created_at?: string
          encrypted_blob?: string
          id?: string
          iv?: string
          master_key_iv?: string | null
          mk_attempts_count?: number
          mk_attempts_window_start?: string | null
          mk_locked_until?: string | null
          salt?: string
          user_id?: string
          wrapped_master_key?: string | null
        }
        Relationships: []
      }
      user_behavior_signals: {
        Row: {
          created_at: string
          id: string
          metadata: Json | null
          post_id: string
          signal_type: string
          user_id: string
          value: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          metadata?: Json | null
          post_id: string
          signal_type: string
          user_id: string
          value?: number | null
        }
        Update: {
          created_at?: string
          id?: string
          metadata?: Json | null
          post_id?: string
          signal_type?: string
          user_id?: string
          value?: number | null
        }
        Relationships: []
      }
      user_chat_pins: {
        Row: {
          created_at: string
          failed_attempts: number | null
          id: string
          locked_until: string | null
          pin_hash: string
          pin_mode: string
          reset_code_expires: string | null
          reset_code_hash: string | null
          reset_code_salt: string | null
          salt: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          failed_attempts?: number | null
          id?: string
          locked_until?: string | null
          pin_hash: string
          pin_mode?: string
          reset_code_expires?: string | null
          reset_code_hash?: string | null
          reset_code_salt?: string | null
          salt: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          failed_attempts?: number | null
          id?: string
          locked_until?: string | null
          pin_hash?: string
          pin_mode?: string
          reset_code_expires?: string | null
          reset_code_hash?: string | null
          reset_code_salt?: string | null
          salt?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_crypto_state: {
        Row: {
          client_key_published_at: string | null
          created_at: string
          fingerprint: string | null
          identity_epoch: number
          key_slot_id: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          client_key_published_at?: string | null
          created_at?: string
          fingerprint?: string | null
          identity_epoch?: number
          key_slot_id?: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          client_key_published_at?: string | null
          created_at?: string
          fingerprint?: string | null
          identity_epoch?: number
          key_slot_id?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_devices: {
        Row: {
          account_bound_at: string | null
          approval_challenge_id: string | null
          approval_email_sent_at: string | null
          approval_requested_at: string | null
          approval_status: string
          approved_at: string | null
          approved_by: string | null
          approved_by_device_id: string | null
          binding_status: string
          created_at: string
          crypto_invalid_at: string | null
          crypto_invalid_reason: string | null
          device_authorization_signature: string | null
          device_id: string
          device_name: string | null
          device_public_key: string
          device_role: string
          device_signing_key: string | null
          id: string
          is_active: boolean
          last_seen_at: string
          libsignal_device_number: number | null
          lifecycle_status: string
          platform: string | null
          possession_verified_at: string | null
          prekey_repair_requested_at: string | null
          rejected_at: string | null
          rejected_by: string | null
          rejected_by_device_id: string | null
          revoke_reason: string | null
          revoked_at: string | null
          routing_checked_at: string | null
          routing_error: string | null
          routing_status: string
          stale_at: string | null
          updated_at: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_bound_at?: string | null
          approval_challenge_id?: string | null
          approval_email_sent_at?: string | null
          approval_requested_at?: string | null
          approval_status?: string
          approved_at?: string | null
          approved_by?: string | null
          approved_by_device_id?: string | null
          binding_status?: string
          created_at?: string
          crypto_invalid_at?: string | null
          crypto_invalid_reason?: string | null
          device_authorization_signature?: string | null
          device_id: string
          device_name?: string | null
          device_public_key: string
          device_role?: string
          device_signing_key?: string | null
          id?: string
          is_active?: boolean
          last_seen_at?: string
          libsignal_device_number?: number | null
          lifecycle_status?: string
          platform?: string | null
          possession_verified_at?: string | null
          prekey_repair_requested_at?: string | null
          rejected_at?: string | null
          rejected_by?: string | null
          rejected_by_device_id?: string | null
          revoke_reason?: string | null
          revoked_at?: string | null
          routing_checked_at?: string | null
          routing_error?: string | null
          routing_status?: string
          stale_at?: string | null
          updated_at?: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          account_bound_at?: string | null
          approval_challenge_id?: string | null
          approval_email_sent_at?: string | null
          approval_requested_at?: string | null
          approval_status?: string
          approved_at?: string | null
          approved_by?: string | null
          approved_by_device_id?: string | null
          binding_status?: string
          created_at?: string
          crypto_invalid_at?: string | null
          crypto_invalid_reason?: string | null
          device_authorization_signature?: string | null
          device_id?: string
          device_name?: string | null
          device_public_key?: string
          device_role?: string
          device_signing_key?: string | null
          id?: string
          is_active?: boolean
          last_seen_at?: string
          libsignal_device_number?: number | null
          lifecycle_status?: string
          platform?: string | null
          possession_verified_at?: string | null
          prekey_repair_requested_at?: string | null
          rejected_at?: string | null
          rejected_by?: string | null
          rejected_by_device_id?: string | null
          revoke_reason?: string | null
          revoked_at?: string | null
          routing_checked_at?: string | null
          routing_error?: string | null
          routing_status?: string
          stale_at?: string | null
          updated_at?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_devices_approval_challenge_id_fkey"
            columns: ["approval_challenge_id"]
            isOneToOne: false
            referencedRelation: "device_enrollment_challenges"
            referencedColumns: ["id"]
          },
        ]
      }
      user_feed: {
        Row: {
          inserted_at: string
          post_id: string
          score: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          inserted_at?: string
          post_id: string
          score?: number
          user_id: string
        }
        Update: {
          inserted_at?: string
          post_id?: string
          score?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_feed_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "feed_posts_enriched"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_feed_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      user_feed_preferences: {
        Row: {
          ai_summaries_enabled: boolean
          auto_translate_enabled: boolean
          created_at: string
          diversity_boost: number
          feed_algorithm: string
          muted_keywords: string[]
          priority_topics: string[]
          reduced_topics: string[]
          seen_posts_hide: boolean
          sensitive_content_filter: boolean
          updated_at: string
          user_id: string
          viral_content_reduce: boolean
          weight_discovery: number
          weight_friends: number
          weight_marketplace: number
          weight_news: number
        }
        ComputedFields: never
        Insert: {
          ai_summaries_enabled?: boolean
          auto_translate_enabled?: boolean
          created_at?: string
          diversity_boost?: number
          feed_algorithm?: string
          muted_keywords?: string[]
          priority_topics?: string[]
          reduced_topics?: string[]
          seen_posts_hide?: boolean
          sensitive_content_filter?: boolean
          updated_at?: string
          user_id: string
          viral_content_reduce?: boolean
          weight_discovery?: number
          weight_friends?: number
          weight_marketplace?: number
          weight_news?: number
        }
        Update: {
          ai_summaries_enabled?: boolean
          auto_translate_enabled?: boolean
          created_at?: string
          diversity_boost?: number
          feed_algorithm?: string
          muted_keywords?: string[]
          priority_topics?: string[]
          reduced_topics?: string[]
          seen_posts_hide?: boolean
          sensitive_content_filter?: boolean
          updated_at?: string
          user_id?: string
          viral_content_reduce?: boolean
          weight_discovery?: number
          weight_friends?: number
          weight_marketplace?: number
          weight_news?: number
        }
        Relationships: []
      }
      user_identity_change_events: {
        Row: {
          acknowledged: boolean
          acknowledged_at: string | null
          change_type: string
          id: number
          new_fingerprint: string
          observed_at: string
          observer_user_id: string
          peer_user_id: string
          previous_fingerprint: string | null
        }
        ComputedFields: never
        Insert: {
          acknowledged?: boolean
          acknowledged_at?: string | null
          change_type?: string
          id?: number
          new_fingerprint: string
          observed_at?: string
          observer_user_id: string
          peer_user_id: string
          previous_fingerprint?: string | null
        }
        Update: {
          acknowledged?: boolean
          acknowledged_at?: string | null
          change_type?: string
          id?: number
          new_fingerprint?: string
          observed_at?: string
          observer_user_id?: string
          peer_user_id?: string
          previous_fingerprint?: string | null
        }
        Relationships: []
      }
      user_interests: {
        Row: {
          created_at: string
          explicit: boolean
          id: string
          interest_type: string
          interest_value: string
          updated_at: string
          user_id: string
          weight: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          explicit?: boolean
          id?: string
          interest_type: string
          interest_value: string
          updated_at?: string
          user_id: string
          weight?: number
        }
        Update: {
          created_at?: string
          explicit?: boolean
          id?: string
          interest_type?: string
          interest_value?: string
          updated_at?: string
          user_id?: string
          weight?: number
        }
        Relationships: []
      }
      user_known_fingerprints: {
        Row: {
          acknowledged: boolean
          fingerprint: string
          first_seen_at: string
          id: string
          last_seen_at: string
          peer_user_id: string
          user_id: string
          verified_manually: boolean
        }
        ComputedFields: never
        Insert: {
          acknowledged?: boolean
          fingerprint: string
          first_seen_at?: string
          id?: string
          last_seen_at?: string
          peer_user_id: string
          user_id: string
          verified_manually?: boolean
        }
        Update: {
          acknowledged?: boolean
          fingerprint?: string
          first_seen_at?: string
          id?: string
          last_seen_at?: string
          peer_user_id?: string
          user_id?: string
          verified_manually?: boolean
        }
        Relationships: []
      }
      user_learned_profiles: {
        Row: {
          content_style: string | null
          created_at: string
          engagement_score: number | null
          id: string
          interests: Json | null
          last_analyzed_at: string | null
          posting_patterns: Json | null
          sentiment_average: number | null
          top_topics: string[] | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content_style?: string | null
          created_at?: string
          engagement_score?: number | null
          id?: string
          interests?: Json | null
          last_analyzed_at?: string | null
          posting_patterns?: Json | null
          sentiment_average?: number | null
          top_topics?: string[] | null
          updated_at?: string
          user_id: string
        }
        Update: {
          content_style?: string | null
          created_at?: string
          engagement_score?: number | null
          id?: string
          interests?: Json | null
          last_analyzed_at?: string | null
          posting_patterns?: Json | null
          sentiment_average?: number | null
          top_topics?: string[] | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_message_blocks: {
        Row: {
          blocked_user_id: string
          blocker_user_id: string
          created_at: string
        }
        ComputedFields: never
        Insert: {
          blocked_user_id: string
          blocker_user_id: string
          created_at?: string
        }
        Update: {
          blocked_user_id?: string
          blocker_user_id?: string
          created_at?: string
        }
        Relationships: []
      }
      user_online_presence: {
        Row: {
          last_seen_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          last_seen_at?: string
          user_id: string
        }
        Update: {
          last_seen_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_public_keys: {
        Row: {
          created_at: string
          fingerprint: string
          id: string
          identity_binding_signature: string | null
          identity_binding_version: number | null
          identity_epoch: number
          identity_key: string
          is_active: boolean
          kem_type: string
          pq_public_key: string | null
          signing_key: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fingerprint: string
          id?: string
          identity_binding_signature?: string | null
          identity_binding_version?: number | null
          identity_epoch?: number
          identity_key: string
          is_active?: boolean
          kem_type?: string
          pq_public_key?: string | null
          signing_key: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          fingerprint?: string
          id?: string
          identity_binding_signature?: string | null
          identity_binding_version?: number | null
          identity_epoch?: number
          identity_key?: string
          is_active?: boolean
          kem_type?: string
          pq_public_key?: string | null
          signing_key?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_recovery_events: {
        Row: {
          fingerprint: string
          id: number
          occurred_at: string
          reason: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          fingerprint: string
          id?: number
          occurred_at?: string
          reason?: string
          user_id: string
        }
        Update: {
          fingerprint?: string
          id?: number
          occurred_at?: string
          reason?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      video_comments: {
        Row: {
          body: string
          created_at: string
          id: string
          like_count: number
          parent_id: string | null
          user_id: string
          video_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          like_count?: number
          parent_id?: string | null
          user_id: string
          video_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          like_count?: number
          parent_id?: string | null
          user_id?: string
          video_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "video_comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "video_comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "video_comments_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "short_videos"
            referencedColumns: ["id"]
          },
        ]
      }
      video_likes: {
        Row: {
          created_at: string
          id: string
          user_id: string
          video_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          user_id: string
          video_id: string
        }
        Update: {
          created_at?: string
          id?: string
          user_id?: string
          video_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "video_likes_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "short_videos"
            referencedColumns: ["id"]
          },
        ]
      }
      video_saves: {
        Row: {
          created_at: string
          id: string
          user_id: string
          video_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          user_id: string
          video_id: string
        }
        Update: {
          created_at?: string
          id?: string
          user_id?: string
          video_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "video_saves_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "short_videos"
            referencedColumns: ["id"]
          },
        ]
      }
      video_shares: {
        Row: {
          created_at: string
          id: string
          share_type: string | null
          user_id: string
          video_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          share_type?: string | null
          user_id: string
          video_id: string
        }
        Update: {
          created_at?: string
          id?: string
          share_type?: string | null
          user_id?: string
          video_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "video_shares_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "short_videos"
            referencedColumns: ["id"]
          },
        ]
      }
      video_views: {
        Row: {
          completion_rate: number
          id: string
          replayed: boolean
          source: string | null
          user_id: string
          video_id: string
          viewed_at: string
          watch_time_seconds: number
        }
        ComputedFields: never
        Insert: {
          completion_rate?: number
          id?: string
          replayed?: boolean
          source?: string | null
          user_id: string
          video_id: string
          viewed_at?: string
          watch_time_seconds?: number
        }
        Update: {
          completion_rate?: number
          id?: string
          replayed?: boolean
          source?: string | null
          user_id?: string
          video_id?: string
          viewed_at?: string
          watch_time_seconds?: number
        }
        Relationships: [
          {
            foreignKeyName: "video_views_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "short_videos"
            referencedColumns: ["id"]
          },
        ]
      }
      voice_command_grants: {
        Row: {
          created_at: string
          expires_at: string | null
          reason: string
          revoked_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string | null
          reason?: string
          revoked_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string | null
          reason?: string
          revoked_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      wellbeing_preferences: {
        Row: {
          bedtime_hour: number
          bedtime_reminder_enabled: boolean
          created_at: string
          daily_limit_minutes: number
          focus_mode_enabled: boolean
          grayscale_after_limit: boolean
          hide_like_counts: boolean
          scroll_pause_enabled: boolean
          scroll_pause_minutes: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bedtime_hour?: number
          bedtime_reminder_enabled?: boolean
          created_at?: string
          daily_limit_minutes?: number
          focus_mode_enabled?: boolean
          grayscale_after_limit?: boolean
          hide_like_counts?: boolean
          scroll_pause_enabled?: boolean
          scroll_pause_minutes?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          bedtime_hour?: number
          bedtime_reminder_enabled?: boolean
          created_at?: string
          daily_limit_minutes?: number
          focus_mode_enabled?: boolean
          grayscale_after_limit?: boolean
          hide_like_counts?: boolean
          scroll_pause_enabled?: boolean
          scroll_pause_minutes?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      wellbeing_scores: {
        Row: {
          break_frequency_score: number
          computed_at: string
          content_diversity_score: number
          created_at: string
          factors: Json | null
          id: string
          positivity_score: number
          score: number
          screen_time_score: number
          social_balance_score: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          break_frequency_score?: number
          computed_at?: string
          content_diversity_score?: number
          created_at?: string
          factors?: Json | null
          id?: string
          positivity_score?: number
          score?: number
          screen_time_score?: number
          social_balance_score?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          break_frequency_score?: number
          computed_at?: string
          content_diversity_score?: number
          created_at?: string
          factors?: Json | null
          id?: string
          positivity_score?: number
          score?: number
          screen_time_score?: number
          social_balance_score?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      zeus_conversations: {
        Row: {
          created_at: string
          id: string
          messages: NonNullable<Json>
          title: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          messages?: NonNullable<Json>
          title?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          messages?: NonNullable<Json>
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      zeus_memory: {
        Row: {
          category: string
          content: string
          created_at: string
          id: string
          importance: number
          source_message: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          content: string
          created_at?: string
          id?: string
          importance?: number
          source_message?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string
          content?: string
          created_at?: string
          id?: string
          importance?: number
          source_message?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      zeus_user_settings: {
        Row: {
          created_at: string | null
          custom_name: string | null
          id: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          custom_name?: string | null
          id?: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          custom_name?: string | null
          id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      zeux_google_connections: {
        Row: {
          access_token_ciphertext: string
          connected_at: string
          google_email: string | null
          google_subject: string | null
          refresh_token_ciphertext: string | null
          scopes: string[]
          token_expires_at: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          access_token_ciphertext: string
          connected_at?: string
          google_email?: string | null
          google_subject?: string | null
          refresh_token_ciphertext?: string | null
          scopes?: string[]
          token_expires_at: string
          updated_at?: string
          user_id: string
        }
        Update: {
          access_token_ciphertext?: string
          connected_at?: string
          google_email?: string | null
          google_subject?: string | null
          refresh_token_ciphertext?: string | null
          scopes?: string[]
          token_expires_at?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "zeux_google_connections_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "zeux_google_connections_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles_public"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "zeux_google_connections_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles_safe"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "zeux_google_connections_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      zeux_google_oauth_states: {
        Row: {
          created_at: string
          expires_at: string
          redirect_path: string
          state_hash: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          redirect_path?: string
          state_hash: string
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          redirect_path?: string
          state_hash?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "zeux_google_oauth_states_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "zeux_google_oauth_states_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "zeux_google_oauth_states_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_safe"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "zeux_google_oauth_states_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
    }
    Views: {
      anonymous_wall_messages_public: {
        Row: {
          author_id: string | null
          created_at: string | null
          id: string | null
          is_approved: boolean | null
          message: string | null
          target_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          author_id?: never
          created_at?: string | null
          id?: string | null
          is_approved?: boolean | null
          message?: string | null
          target_user_id?: string | null
        }
        Update: {
          author_id?: never
          created_at?: string | null
          id?: string | null
          is_approved?: boolean | null
          message?: string | null
          target_user_id?: string | null
        }
        Relationships: []
      }
      anonymous_wall_messages_safe: {
        Row: {
          author_id: string | null
          created_at: string | null
          id: string | null
          is_approved: boolean | null
          message: string | null
          target_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          author_id?: never
          created_at?: string | null
          id?: string | null
          is_approved?: boolean | null
          message?: string | null
          target_user_id?: string | null
        }
        Update: {
          author_id?: never
          created_at?: string | null
          id?: string | null
          is_approved?: boolean | null
          message?: string | null
          target_user_id?: string | null
        }
        Relationships: []
      }
      anonymous_wall_public: {
        Row: {
          created_at: string | null
          id: string | null
          is_approved: boolean | null
          message: string | null
          target_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string | null
          is_approved?: boolean | null
          message?: string | null
          target_user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string | null
          is_approved?: boolean | null
          message?: string | null
          target_user_id?: string | null
        }
        Relationships: []
      }
      feed_posts_enriched: {
        Row: {
          author_avatar_url: string | null
          author_mood_emoji: string | null
          author_name: string | null
          author_profile_type: string | null
          body: string | null
          comments_count: number | null
          created_at: string | null
          expires_at: string | null
          id: string | null
          image_url: string | null
          likes_count: number | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      ml_training_labels_v8: {
        Row: {
          avg_dwell_ms: number | null
          label_negative_action: number | null
          label_positive_action: number | null
          label_watch_complete: number | null
          last_signal_at: string | null
          post_id: string | null
          sample_count: number | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      profiles_public: {
        Row: {
          age_verified: boolean | null
          avatar_url: string | null
          bio: string | null
          city: string | null
          created_at: string | null
          date_of_birth: string | null
          mood_emoji: string | null
          name: string | null
          onboarding_completed: boolean | null
          phone_number: string | null
          profile_music_url: string | null
          profile_type: string | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          age_verified?: boolean | null
          avatar_url?: string | null
          bio?: string | null
          city?: string | null
          created_at?: string | null
          date_of_birth?: never
          mood_emoji?: string | null
          name?: string | null
          onboarding_completed?: boolean | null
          phone_number?: never
          profile_music_url?: string | null
          profile_type?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          age_verified?: boolean | null
          avatar_url?: string | null
          bio?: string | null
          city?: string | null
          created_at?: string | null
          date_of_birth?: never
          mood_emoji?: string | null
          name?: string | null
          onboarding_completed?: boolean | null
          phone_number?: never
          profile_music_url?: string | null
          profile_type?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      profiles_safe: {
        Row: {
          avatar_url: string | null
          bio: string | null
          city: string | null
          created_at: string | null
          is_creator: boolean | null
          mood_emoji: string | null
          name: string | null
          profile_type: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          city?: string | null
          created_at?: string | null
          is_creator?: boolean | null
          mood_emoji?: string | null
          name?: string | null
          profile_type?: string | null
          user_id?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          city?: string | null
          created_at?: string | null
          is_creator?: boolean | null
          mood_emoji?: string | null
          name?: string | null
          profile_type?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      public_profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          city: string | null
          created_at: string | null
          is_creator: boolean | null
          mood_emoji: string | null
          name: string | null
          profile_type: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          city?: string | null
          created_at?: string | null
          is_creator?: boolean | null
          mood_emoji?: string | null
          name?: string | null
          profile_type?: string | null
          user_id?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          city?: string | null
          created_at?: string | null
          is_creator?: boolean | null
          mood_emoji?: string | null
          name?: string | null
          profile_type?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      ack_sealed_sender_wakeups: {
        Args: { p_message_ids: string[] }
        Returns: number
      }
      acknowledge_all_content_strikes: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      acknowledge_content_strike: {
        Args: { p_strike_id: string }
        Returns: boolean
      }
      ad_adult_internal: { Args: { p_user: string }; Returns: boolean }
      ad_effective_location_internal: {
        Args: { p_user: string }
        Returns: Json
      }
      ad_is_deliverable_internal: {
        Args: { p_ad: string; p_placement: string; p_user: string }
        Returns: boolean
      }
      ad_location_matches_internal: {
        Args: {
          p_city: string
          p_consent: boolean
          p_country: string
          p_region: string
          p_target: Json
        }
        Returns: boolean
      }
      ad_my_topics_internal: { Args: { p_user: string }; Returns: string[] }
      ad_place_key_internal: { Args: { p_label: string }; Returns: string }
      ad_session_internal: { Args: Record<PropertyKey, never>; Returns: string }
      ad_text_topics_internal: { Args: { p_text: string }; Returns: string[] }
      ad_topic_internal: { Args: { p_text: string }; Returns: string }
      add_group_members: {
        Args: { p_conv_id: string; p_member_ids: string[] }
        Returns: number
      }
      add_news_comment: {
        Args: {
          p_body: string
          p_id: string
          p_parent?: string
          p_thread: string
        }
        Returns: string
      }
      admin_aegis_journey: {
        Args: { p_account?: string; p_before_id?: number; p_outcome?: string }
        Returns: Json
      }
      admin_creator_revenue: {
        Args: { p_since?: string }
        Returns: {
          amount: number
          commission_amount: number
          creator_id: string
          creator_name: string
          creator_payout: number
          live_stream_id: string
          live_title: string
          paid_at: string
          tip_id: string
        }[]
      }
      admin_list_profiles: {
        Args: { p_limit?: number; p_search?: string; p_user_ids?: string[] }
        Returns: {
          avatar_url: string
          bio: string
          city: string
          created_at: string
          id: string
          name: string
          profile_type: string
          user_id: string
        }[]
      }
      admin_update_identity_verification: {
        Args: {
          p_admin_note?: string
          p_auto_deleted?: boolean
          p_status: string
          p_verification_id: string
        }
        Returns: boolean
      }
      admin_update_profile: {
        Args: {
          p_bio: string
          p_city: string
          p_name: string
          p_profile_type: string
          p_user_id: string
        }
        Returns: boolean
      }
      advance_onboarding_step: {
        Args: { _expected_step: number; _user_id: string }
        Returns: number
      }
      aegis_account_binding_payload: {
        Args: { p_identity_key: string; p_signing_key: string }
        Returns: string
      }
      aegis_account_fingerprint: {
        Args: { p_payload: string }
        Returns: string
      }
      aegis_ack_device_messages: {
        Args: {
          p_device_id: string
          p_mark_read?: boolean
          p_message_ids: string[]
        }
        Returns: number
      }
      aegis_build_message_commit_receipt: {
        Args: {
          p_existing: boolean
          p_message_id: string
          p_request_digest: string
        }
        Returns: Json
      }
      aegis_call_create: {
        Args: {
          p_call_id: string
          p_call_type: string
          p_caller_device_id: string
          p_conversation_id: string
          p_invitations: Json
          p_invitee_ids: string[]
        }
        Returns: Json
      }
      aegis_call_get_invitation: {
        Args: { p_call_id: string; p_device_id: string }
        Returns: Json
      }
      aegis_call_invitation_proof_payload: {
        Args: {
          p_call_id: string
          p_call_type: string
          p_caller_device_id: string
          p_caller_id: string
          p_conversation_id: string
          p_is_group: boolean
          p_recipient_device_id: string
          p_recipient_user_id: string
          p_unsigned_envelope: string
        }
        Returns: string
      }
      aegis_call_latest_for_device: {
        Args: { p_device_id: string }
        Returns: Json
      }
      aegis_call_update_status: {
        Args: { p_call_id: string; p_device_id: string; p_status: string }
        Returns: Json
      }
      aegis_can_view_message: {
        Args: {
          p_conversation_id: string
          p_message_id: string
          p_sender_user_id: string
          p_status: string
        }
        Returns: boolean
      }
      aegis_chat_pin_reset_authorize: {
        Args: {
          p_authorization_expires_at: string
          p_authorization_hash: string
          p_challenge_id: string
          p_device_id: string
          p_device_proof_issued_at_ms: number
          p_device_proof_signature: string
          p_expected_code_hash: string
          p_user_id: string
        }
        Returns: Json
      }
      aegis_chat_pin_reset_begin: {
        Args: {
          p_code_hash: string
          p_code_salt: string
          p_expires_at: string
          p_user_id: string
        }
        Returns: Json
      }
      aegis_chat_pin_reset_commit: {
        Args: {
          p_authorization_hash: string
          p_challenge_id: string
          p_ciphertext: string
          p_device_id: string
          p_expected_generation: number
          p_iv: string
          p_user_id: string
          p_version: number
        }
        Returns: Json
      }
      aegis_decode_base64: { Args: { p_value: string }; Returns: string }
      aegis_device_authorization_payload: {
        Args: {
          p_account_fingerprint: string
          p_device_id: string
          p_device_public_key: string
          p_device_signing_key: string
          p_user_id: string
        }
        Returns: string
      }
      aegis_get_user_message_block_status: {
        Args: { p_target_user_id: string }
        Returns: boolean
      }
      aegis_issue_sealed_sender_certificate: {
        Args: Record<PropertyKey, never>
        Returns: {
          device_number: number
          public_bundle: string
          user_id: string
        }[]
      }
      aegis_message_block_reason: {
        Args: { p_recipient_user_id: string; p_sender_user_id: string }
        Returns: string
      }
      aegis_pin_continuity_get: {
        Args: Record<PropertyKey, never>
        Returns: {
          ciphertext: string
          iv: string
          updated_at: string
          version: number
        }[]
      }
      aegis_pin_continuity_has: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      aegis_pin_continuity_state: {
        Args: Record<PropertyKey, never>
        Returns: {
          ciphertext: string
          generation: number
          iv: string
          updated_at: string
          version: number
        }[]
      }
      aegis_pin_continuity_upsert: {
        Args: { p_ciphertext: string; p_iv: string; p_version: number }
        Returns: boolean
      }
      aegis_prune_device_inbox: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      aegis_resolve_conversation_route: {
        Args: { p_conversation_id: string; p_sender_device_id?: string }
        Returns: Json
      }
      aegis_send_message: {
        Args: {
          p_body: string
          p_conversation_id: string
          p_copies: Json
          p_extra: Json
          p_image_url: string
          p_message_id: string
          p_route_version: string
          p_sender_device_id: string
        }
        Returns: Json
      }
      aegis_set_user_message_block: {
        Args: { p_blocked: boolean; p_target_user_id: string }
        Returns: boolean
      }
      aegis_sync_device: {
        Args: { p_device_id: string; p_limit?: number }
        Returns: {
          archive_body: string
          conversation_id: string
          copy_id: string
          created_at: string
          document_mime: string
          document_name: string
          document_size_bytes: number
          document_url: string
          encrypted_body: string
          expires_at: string
          image_url: string
          message_id: string
          parent_body: string
          sender_device_id: string
          sender_user_id: string
        }[]
      }
      aegis_verify_account_binding: {
        Args: {
          p_binding_signature: string
          p_binding_version: number
          p_fingerprint: string
          p_identity_key: string
          p_signing_key: string
        }
        Returns: boolean
      }
      aegis_verify_device_authorization: {
        Args: {
          p_account_fingerprint: string
          p_account_signing_key: string
          p_device_authorization_signature: string
          p_device_id: string
          p_device_public_key: string
          p_device_signing_key: string
          p_user_id: string
        }
        Returns: boolean
      }
      aegis_verify_ed25519: {
        Args: { p_message: string; p_public_key: string; p_signature: string }
        Returns: boolean
      }
      ai_engine_module_stats: {
        Args: { p_window_minutes?: number }
        Returns: {
          avg_latency_ms: number
          last_used: string
          module_id: string
          success_rate: number
          total_calls: number
        }[]
      }
      apply_admin_feed_config_update: {
        Args: {
          p_actor: string
          p_expected: Json
          p_key: string
          p_reason: string
          p_updates: Json
        }
        Returns: Json
      }
      apply_feed_preference_command: {
        Args: { p_command: Json; p_summary: string }
        Returns: {
          applied_state: Json
          change_id: string
        }[]
      }
      apply_owned_content_moderation: {
        Args: {
          p_actor: string
          p_category: string
          p_content: string
          p_expected_body: string
          p_kind: string
          p_reason: string
          p_reasoning: string
          p_reply: string
          p_severity: string
        }
        Returns: Json
      }
      apply_security_auto_mitigations: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      approve_device_enrollment_decision:
        | {
            Args: {
              p_approver_device_id: string
              p_bootstrap_primary: boolean
              p_challenge_id: string
              p_decision: string
              p_device_id: string
              p_signature: string
            }
            Returns: Json
          }
        | {
            Args: {
              p_approver_device_id: string
              p_bootstrap_primary: boolean
              p_challenge_id: string
              p_decision: string
              p_device_authorization_signature: string
              p_device_id: string
              p_signature: string
            }
            Returns: Json
          }
      approve_device_enrollment_decision_pre_account_authorization: {
        Args: {
          p_approver_device_id: string
          p_bootstrap_primary: boolean
          p_challenge_id: string
          p_decision: string
          p_device_id: string
          p_signature: string
        }
        Returns: Json
      }
      assert_current_login_session_approved: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      assert_current_messaging_client: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      begin_aegis_view_once_consume: {
        Args: { p_device_id: string; p_message_id: string }
        Returns: Json
      }
      begin_user_device_enrollment: {
        Args: {
          p_device_name?: string
          p_platform?: string
          p_user_agent?: string
        }
        Returns: Json
      }
      bind_device_account: {
        Args: { p_device_authorization_signature: string; p_device_id: string }
        Returns: Json
      }
      bump_aegis_user_route_version: {
        Args: { p_user_id: string }
        Returns: undefined
      }
      can_read_social_post: { Args: { p_post_id: string }; Returns: boolean }
      can_view_order: {
        Args: { _buyer_id: string; _order_id: string }
        Returns: boolean
      }
      can_view_order_item: {
        Args: { _order_id: string; _seller_id: string }
        Returns: boolean
      }
      cancel_user_device_enrollment: {
        Args: { p_challenge_id: string; p_nonce: string; p_reason?: string }
        Returns: Json
      }
      check_login_rate_limit: {
        Args: { p_email_hash: string; p_ip: string }
        Returns: Json
      }
      check_peer_knows_my_fingerprint: {
        Args: { p_peer_user_id: string }
        Returns: {
          acknowledged: boolean
          fingerprint: string
        }[]
      }
      check_rate_limit: {
        Args: {
          p_key: string
          p_max_requests: number
          p_window_seconds: number
        }
        Returns: boolean
      }
      claim_feed_feature_jobs: {
        Args: { p_limit?: number }
        Returns: {
          body: string
          comments_count: number
          created_at: string
          image_url: string
          likes_count: number
          post_id: string
          revision: string
          user_id: string
        }[]
      }
      claim_feed_training_lease: {
        Args: { p_name: string; p_owner: string }
        Returns: boolean
      }
      claim_libsignal_prekey_bundle: {
        Args: {
          p_conversation_id: string
          p_device_id: string
          p_sender_device_id: string
          p_user_id: string
        }
        Returns: {
          bundle_signature: string
          device_number: number
          public_bundle: string
          registration_id: number
        }[]
      }
      claim_marketplace_shipment: {
        Args: { p_caller: string; p_claim: string; p_order: string }
        Returns: Json
      }
      claim_partner_rss_sources: { Args: { p_limit?: number }; Returns: Json }
      cleanup_ai_cache: { Args: Record<PropertyKey, never>; Returns: undefined }
      cleanup_current_user_stale_devices: {
        Args: { p_current_device_id: string; p_stale_after?: string }
        Returns: Json
      }
      cleanup_discovery_data: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_edge_rate_limits: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_old_behavior_signals: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_old_fingerprints: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_old_login_attempts: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_stale_user_devices:
        | {
            Args: Record<PropertyKey, never>
            Returns: {
              action: string
              device_id: string
            }[]
          }
        | {
            Args: { p_revoke_after?: string; p_stale_after?: string }
            Returns: {
              action: string
              device_id: string
            }[]
          }
      commit_aegis_view_once_consume: {
        Args: {
          p_claim_token: string
          p_device_id: string
          p_message_id: string
        }
        Returns: Json
      }
      complete_current_device_synchronization: {
        Args: { p_device_id: string }
        Returns: Json
      }
      complete_device_copy_retry: {
        Args: {
          p_encrypted_body: string
          p_request_id: string
          p_sender_device_id: string
        }
        Returns: Json
      }
      complete_marketplace_shipment: {
        Args: {
          p_claim: string
          p_label: string
          p_order: string
          p_tracking: string
          p_weight: number
        }
        Returns: boolean
      }
      complete_onboarding: { Args: { _user_id: string }; Returns: boolean }
      complete_user_device_enrollment: {
        Args: {
          p_challenge_id: string
          p_device_possession_signature: string
          p_device_public_key: string
          p_device_signing_key: string
          p_nonce: string
        }
        Returns: Json
      }
      create_group_conversation: {
        Args: { p_member_ids: string[]; p_name: string }
        Returns: string
      }
      create_or_get_dm_conversation: {
        Args: { p_other_user: string }
        Returns: string
      }
      current_login_security_session_id: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      current_viewer_parental_post_allowed: {
        Args: { p_body: string; p_post_id: string }
        Returns: boolean
      }
      ddos_check_ip: {
        Args: {
          p_endpoint?: string
          p_ip: string
          p_max_requests?: number
          p_window_seconds?: number
        }
        Returns: Json
      }
      ddos_cleanup: { Args: Record<PropertyKey, never>; Returns: undefined }
      deactivate_own_creator_profile: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      decide_direct_message_request: {
        Args: { p_accept: boolean; p_conversation_id: string }
        Returns: number
      }
      decrement_product_stock: {
        Args: { p_product_id: string; p_quantity: number }
        Returns: boolean
      }
      delete_aegis_message_for_everyone: {
        Args: { p_message_id: string }
        Returns: boolean
      }
      delete_aegis_message_for_me: {
        Args: { p_message_id: string }
        Returns: boolean
      }
      delete_email: {
        Args: { message_id: number; queue_name: string }
        Returns: boolean
      }
      diagnose_device_lifecycle_drift: {
        Args: Record<PropertyKey, never>
        Returns: {
          device_id: string
          lifecycle_status: string
          routing_status: string
          updated_at: string
        }[]
      }
      dispatch_aegis_push: {
        Args: {
          p_kind: string
          p_require_interaction?: boolean
          p_user_id: string
        }
        Returns: undefined
      }
      email_queue_dispatch: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      end_overdue_live_broadcasts: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      enqueue_email: {
        Args: { payload: Json; queue_name: string }
        Returns: number
      }
      enqueue_notification_email_digests: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      ensure_user_crypto_state: {
        Args: Record<PropertyKey, never>
        Returns: {
          client_key_published_at: string | null
          created_at: string
          fingerprint: string | null
          identity_epoch: number
          key_slot_id: string
          status: string
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "user_crypto_state"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      feed_api_session_active: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      feed_eligible_post_ids_internal: {
        Args: { p_post_ids: string[]; p_viewer_id: string }
        Returns: {
          post_id: string
        }[]
      }
      feed_evaluation_slates: {
        Args: { p_as_of?: string; p_limit?: number }
        Returns: Json
      }
      feed_explicit_preference_scores: {
        Args: { p_post_ids: string[] }
        Returns: {
          hidden: boolean
          post_id: string
          score_delta: number
        }[]
      }
      feed_ml_health: { Args: Record<PropertyKey, never>; Returns: Json }
      feed_normalize_topic: { Args: { p_topic: string }; Returns: string }
      feed_normalize_topics: {
        Args: { p_limit?: number; p_value: Json }
        Returns: string[]
      }
      feed_post_is_eligible_internal: {
        Args: { p_post_id: string; p_viewer_id: string }
        Returns: boolean
      }
      feed_priority_topic_matches: {
        Args: {
          p_body: string
          p_hashtags: string[]
          p_priority_topics: string[]
          p_topics: string[]
        }
        Returns: boolean
      }
      feed_score_batch: {
        Args: { p_algo?: string; p_post_ids: string[]; p_user_id: string }
        Returns: {
          classic_score: number
          final_score: number
          ml_score: number
          post_id: string
          reason: string
        }[]
      }
      feed_training_events: {
        Args: { p_as_of?: string; p_limit?: number }
        Returns: {
          created_at: string
          day_of_week: number
          dwell_ms: number | null
          exposure_id: string | null
          hour_of_day: number
          id: string
          is_weekend: boolean
          post_id: string
          scroll_depth: number | null
          signal_type: string
          surface: string
          user_id: string
          weight: number
        }[]
        SetofOptions: {
          from: "*"
          to: "ml_interactions"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      finalize_device_account_binding: {
        Args: {
          p_device_authorization_signature: string
          p_device_id: string
          p_user_id: string
        }
        Returns: Json
      }
      finalize_device_approval_decision: {
        Args: {
          p_approver_device_id?: string
          p_challenge_id: string
          p_decision: string
          p_target_device_id: string
          p_user_id: string
        }
        Returns: Json
      }
      finish_ai_agent_usage: {
        Args: { p_request_id: string; p_success: boolean }
        Returns: boolean
      }
      finish_feed_feature_job: {
        Args: { p_features: Json; p_post: string; p_revision: string }
        Returns: boolean
      }
      finish_partner_rss_import: {
        Args: {
          p_error?: string
          p_etag?: string
          p_items: Json
          p_lease: string
          p_modified?: string
          p_source: string
          p_status: string
        }
        Returns: boolean
      }
      generate_order_number: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_active_ads_for_placement: {
        Args: { p_limit?: number; p_placement?: string }
        Returns: {
          cta_text: string
          cta_url: string
          headline: string
          id: string
          image_url: string
          primary_text: string
          video_url: string
        }[]
      }
      get_active_device_public_key: {
        Args: { p_device_id: string; p_user_id: string }
        Returns: {
          device_id: string
          device_public_key: string
          user_id: string
        }[]
      }
      get_aegis_conversation_route_version: {
        Args: { p_conversation_id: string }
        Returns: string
      }
      get_ai_data_sharing_enabled: {
        Args: { p_user_id: string }
        Returns: boolean
      }
      get_canonical_remote_device_identity: {
        Args: { p_device_id: string; p_user_id: string }
        Returns: {
          approval_status: string
          binding_status: string
          crypto_invalid_at: string
          device_authorization_signature: string
          device_id: string
          device_public_key: string
          device_signing_key: string
          is_active: boolean
          revoked_at: string
          routing_status: string
          stale_at: string
        }[]
      }
      get_contextual_partner_media: {
        Args: {
          p_city?: string
          p_country: string
          p_kind: string
          p_region: string
          p_scope: string
        }
        Returns: Json
      }
      get_conversation_deliverable_devices: {
        Args: { p_conversation_id: string; p_exclude_device_id?: string }
        Returns: {
          device_id: string
          device_public_key: string
          is_self: boolean
          user_id: string
        }[]
      }
      get_conversations_with_details: {
        Args: { p_user_id: string }
        Returns: {
          conv_created_at: string
          conv_id: string
          conv_name: string
          conv_updated_at: string
          created_by: string
          is_group: boolean
          last_message_at: string
          last_message_body: string
          last_message_sender: string
          other_avatar: string
          other_name: string
          other_user_id: string
          unread_count: number
        }[]
      }
      get_device_copies_for_messages: {
        Args: { p_device_id: string; p_message_ids: string[] }
        Returns: {
          created_at: string
          encrypted_body: string
          message_id: string
          recipient_device_id: string
          sender_device_id: string
          sender_user_id: string
        }[]
      }
      get_device_copies_for_user: {
        Args: { p_message_id: string }
        Returns: {
          created_at: string
          encrypted_body: string
          recipient_device_id: string
          sender_device_id: string
          sender_user_id: string
        }[]
      }
      get_device_copy_for_message: {
        Args: { p_device_id: string; p_message_id: string }
        Returns: {
          created_at: string
          encrypted_body: string
          sender_device_id: string
          sender_user_id: string
        }[]
      }
      get_device_enrollment_approval_mode: {
        Args: { p_device_id: string }
        Returns: Json
      }
      get_feed_posts: {
        Args: { p_limit?: number; p_offset?: number; p_user_id: string }
        Returns: {
          author_avatar: string
          author_mood: string
          author_name: string
          body: string
          comments_count: number
          created_at: string
          expires_at: string
          id: string
          image_url: string
          is_friend: boolean
          likes_count: number
          user_id: string
          user_reaction: string
        }[]
      }
      get_feed_posts_v8: {
        Args: { p_limit?: number; p_offset?: number; p_user_id: string }
        Returns: {
          author_avatar: string
          author_mood: string
          author_name: string
          body: string
          comments_count: number
          created_at: string
          experiment_variant: string
          expires_at: string
          final_score: number
          id: string
          image_url: string
          is_friend: boolean
          likes_count: number
          rank_reason: string
          user_id: string
          user_reaction: string
        }[]
      }
      get_friend_suggestions: {
        Args: { limit_count?: number; target_user_id: string }
        Returns: {
          avatar_url: string
          bio: string
          city: string
          created_at: string
          mutual_friends_count: number
          name: string
          profile_type: string
          user_id: string
        }[]
      }
      get_libsignal_device_number: {
        Args: { p_device_id: string; p_user_id: string }
        Returns: number
      }
      get_libsignal_prekey_inventory: {
        Args: { p_device_id: string }
        Returns: Json
      }
      get_libsignal_receive_attestation: {
        Args: { p_device_id: string; p_user_id: string }
        Returns: Json
      }
      get_local_partner_media: {
        Args: { p_kind?: string; p_scope?: string }
        Returns: Json
      }
      get_my_ad_explanation: { Args: { p_ad_id: string }; Returns: Json }
      get_my_ad_location_context: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_my_live_stream_key: { Args: { _stream_id: string }; Returns: string }
      get_my_media_profile_city: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_my_seller_revenue: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      get_my_stream_key: { Args: { p_stream_id: string }; Returns: string }
      get_news_discussion: {
        Args: { p_after_id?: string; p_after_time?: string; p_thread: string }
        Returns: Json
      }
      get_news_reactions: { Args: { p_thread: string }; Returns: Json }
      get_onboarding_state: { Args: { _user_id: string }; Returns: Json }
      get_own_phone_number: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_parental_controls: {
        Args: { p_user_id: string }
        Returns: {
          allowed_categories: string[]
          created_at: string
          id: string
          is_active: boolean
          is_minor: boolean
          updated_at: string
          user_id: string
        }[]
      }
      get_partner_rss_coverage: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_pending_device_copy_retry_requests: {
        Args: { p_limit?: number }
        Returns: {
          conversation_id: string
          created_at: string
          id: string
          message_id: string
          requester_device_id: string
          requester_user_id: string
        }[]
      }
      get_profile_for_viewer: { Args: { p_user_id: string }; Returns: Json }
      get_profile_for_viewer_redacted: {
        Args: { p_user_id: string }
        Returns: Json
      }
      get_profile_privacy: {
        Args: { p_user_id: string }
        Returns: {
          friends_list_visibility: string
          posts_visibility: string
          profile_visibility: string
          search_engine_indexing: boolean
          wall_visibility: string
        }[]
      }
      get_public_profile: {
        Args: { profile_user_id: string }
        Returns: {
          avatar_url: string
          bio: string
          city: string
          country: string
          cover_url: string
          creator_tier: string
          id: string
          is_creator: boolean
          mood_emoji: string
          name: string
          user_id: string
        }[]
      }
      get_public_trust_score: { Args: { p_user_id: string }; Returns: number }
      get_public_wellbeing_score: {
        Args: { p_user_id: string }
        Returns: number
      }
      get_ranked_feed_page: {
        Args: { p_cursor?: string; p_limit?: number }
        Returns: Json
      }
      get_safe_live_stream: {
        Args: { p_live_id: string }
        Returns: {
          category: string
          created_at: string
          description: string
          ended_at: string
          hashtags: string[]
          id: string
          is_active: boolean
          peak_viewer_count: number
          recording_url: string
          started_at: string
          stream_key: string
          thumbnail_url: string
          title: string
          total_views: number
          user_id: string
          viewer_count: number
        }[]
      }
      get_sesame_device_list: {
        Args: { p_user_id: string }
        Returns: {
          account_binding_signature: string
          account_binding_version: number
          account_fingerprint: string
          account_identity_key: string
          account_signing_key: string
          device_authorization_signature: string
          device_id: string
          device_public_key: string
          device_signing_key: string
          is_routable: boolean
          last_seen_at: string
        }[]
      }
      get_user_archive_keys: {
        Args: Record<PropertyKey, never>
        Returns: {
          conversation_id: string
          created_at: string
          kdf_version: number
          wrapped_key: string
        }[]
      }
      get_visible_mutual_friends: {
        Args: { p_limit?: number; p_user_id: string }
        Returns: {
          avatar_url: string
          id: string
          name: string
          user_id: string
        }[]
      }
      get_visible_profile_friend_count: {
        Args: { p_user_id: string }
        Returns: number
      }
      get_visible_profile_friends: {
        Args: { p_limit?: number; p_user_id: string }
        Returns: {
          avatar_url: string
          name: string
          user_id: string
        }[]
      }
      has_active_creator_badge: {
        Args: { p_user_id: string }
        Returns: boolean
      }
      has_backup_pin: { Args: { _user_id?: string }; Returns: boolean }
      has_chat_pin: { Args: { p_user_id: string }; Returns: boolean }
      has_creator_tool_access: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      hook_password_verification_audit: { Args: { event: Json }; Returns: Json }
      import_partner_media: {
        Args: { p_items: Json; p_partner: string }
        Returns: number
      }
      is_active_fan: {
        Args: { p_creator_id: string; p_fan_id: string }
        Returns: boolean
      }
      is_ad_set_paid_and_active: {
        Args: { p_ad_set_id: string }
        Returns: boolean
      }
      is_conversation_participant: {
        Args: { conv_id: string; uid: string }
        Returns: boolean
      }
      is_current_login_session_approved: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      is_group_member: {
        Args: { _group_id: string; _user_id: string }
        Returns: boolean
      }
      is_invalid_e2ee_device: {
        Args: { p_device_id: string; p_user_id: string }
        Returns: boolean
      }
      is_restricted_by: {
        Args: { p_owner_id: string; p_viewer_id: string }
        Returns: boolean
      }
      is_supported_aegis_archive: {
        Args: { p_archive_body: string; p_message_id: string }
        Returns: boolean
      }
      is_supported_aegis_device_copy: {
        Args: { p_body: string }
        Returns: boolean
      }
      is_supported_aegis_message: {
        Args: { p_body: string; p_body_kind: string }
        Returns: boolean
      }
      is_user_device_revoked: {
        Args: { p_device_id: string; p_user_id: string }
        Returns: boolean
      }
      is_user_minor: { Args: { p_user_id: string }; Returns: boolean }
      is_user_protected_minor: { Args: { p_user_id: string }; Returns: boolean }
      kt_get_signing_key: {
        Args: { p_key_id: string }
        Returns: {
          algorithm: string
          created_at: string
          id: string
          public_key_jwk: Json
          retired_at: string
        }[]
      }
      libsignal_bundle_binding_payload: {
        Args: {
          p_device_id: string
          p_device_number: number
          p_public_bundle: string
          p_registration_id: number
          p_user_id: string
        }
        Returns: string
      }
      list_active_devices_for_user: {
        Args: { p_user_id: string }
        Returns: {
          device_id: string
          device_public_key: string
          last_seen_at: string
          platform: string
        }[]
      }
      list_pending_device_copy_retries: {
        Args: { p_limit?: number }
        Returns: {
          attempt_count: number
          conversation_id: string
          created_at: string
          message_body: string
          message_id: string
          request_id: string
          requester_device_id: string
          requester_device_public_key: string
          requester_user_id: string
        }[]
      }
      live_feed_bundle: {
        Args: {
          p_active_limit?: number
          p_replay_limit?: number
          p_user_id: string
        }
        Returns: Json
      }
      live_score_batch: {
        Args: { p_limit: number; p_user_id: string }
        Returns: {
          engagement_score: number
          freshness_score: number
          live_id: string
          score: number
          wellbeing_score: number
        }[]
      }
      mark_current_device_route_ready: {
        Args: { p_device_id: string }
        Returns: Json
      }
      mark_current_device_route_unavailable: {
        Args: { p_device_id: string; p_error_code: string }
        Returns: Json
      }
      mark_device_copy_retry_failed: {
        Args: { p_error?: string; p_request_id: string }
        Returns: Json
      }
      mark_device_copy_retry_request: {
        Args: { p_error?: string; p_request_id: string; p_status: string }
        Returns: Json
      }
      mark_seller_order_delivered: { Args: { p_order: string }; Returns: Json }
      mark_user_crypto_ready: {
        Args: { p_fingerprint: string }
        Returns: {
          client_key_published_at: string | null
          created_at: string
          fingerprint: string | null
          identity_epoch: number
          key_slot_id: string
          status: string
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "user_crypto_state"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      match_contacts_by_phone:
        | {
            Args: { p_phone_numbers: string[] }
            Returns: {
              avatar_url: string
              is_friend: boolean
              name: string
              user_id: string
            }[]
          }
        | {
            Args: { p_phone_numbers: string[]; p_user_id: string }
            Returns: {
              avatar_url: string
              is_friend: boolean
              name: string
              phone_number: string
              user_id: string
            }[]
          }
      media_place_key: { Args: { p_value: string }; Returns: string }
      ml_backfill_feed_feature_shells: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      ml_build_post_embedding_text: {
        Args: { p_post_id: string }
        Returns: string
      }
      ml_build_user_embedding_text: {
        Args: { p_user_id: string }
        Returns: string
      }
      ml_capture_feed_coverage_snapshot: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      ml_cold_start_feed: {
        Args: { p_limit?: number; p_user_id: string }
        Returns: {
          post_id: string
          score: number
        }[]
      }
      ml_compute_post_scores: {
        Args: { p_post_id: string }
        Returns: undefined
      }
      ml_embeddings_cron_tick: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      ml_feed_train_cron_tick: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      ml_find_similar_posts: {
        Args: { p_limit?: number; p_user_id: string }
        Returns: {
          post_id: string
          similarity: number
        }[]
      }
      ml_ingest_feed_events: { Args: { p_events: Json }; Returns: number }
      ml_is_cold_start: { Args: { p_user_id: string }; Returns: boolean }
      ml_pareto_score: {
        Args: {
          p_post_id: string
          p_user_id: string
          p_w_engagement?: number
          p_w_revenue?: number
          p_w_wellbeing?: number
        }
        Returns: number
      }
      ml_pareto_score_batch: {
        Args: { p_post_ids: string[]; p_user_id: string }
        Returns: {
          post_id: string
          score: number
        }[]
      }
      ml_pareto_score_batch_for_current_user: {
        Args: { p_post_ids: string[] }
        Returns: {
          post_id: string
          score: number
        }[]
      }
      ml_queue_post_embedding: {
        Args: { p_post_id: string; p_priority?: number }
        Returns: boolean
      }
      ml_queue_user_embedding: {
        Args: { p_priority?: number; p_user_id?: string }
        Returns: boolean
      }
      ml_record_feed_ab_events: { Args: { p_events: Json }; Returns: number }
      ml_record_watch_time: {
        Args: { p_post_id: string; p_sample_count: number; p_total_ms: number }
        Returns: undefined
      }
      ml_recsys_v8_assignment: {
        Args: { p_experiment_key?: string; p_user_id: string }
        Returns: {
          diversity_author_cap: number
          experiment_key: string
          exploration_weight: number
          new_creator_boost: number
          retrieval_weight: number
          variant: string
        }[]
      }
      ml_refresh_creator_features_v8: {
        Args: { p_creator_id: string }
        Returns: boolean
      }
      ml_retrieve_feed_candidates_v8: {
        Args: { p_limit?: number; p_user_id: string }
        Returns: {
          post_id: string
          retrieval_score: number
          retrieval_source: string
        }[]
      }
      ml_score_post: {
        Args: { p_post_id: string; p_user_id: string }
        Returns: number
      }
      ml_score_post_v2: {
        Args: { p_post_id: string; p_user_id: string }
        Returns: number
      }
      ml_score_post_v3: {
        Args: { p_post_id: string; p_user_id: string }
        Returns: number
      }
      ml_score_post_v4: {
        Args: { p_post_id: string; p_user_id: string }
        Returns: number
      }
      ml_score_post_v5: {
        Args: { p_post_id: string; p_user_id: string }
        Returns: number
      }
      moderate_news_comment: { Args: { p_id: string }; Returns: boolean }
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      my_seller_profile: { Args: Record<PropertyKey, never>; Returns: Json }
      news_thread_readable: {
        Args: { p_thread: string; p_user: string }
        Returns: boolean
      }
      news_users_unblocked: {
        Args: { p_other: string; p_user: string }
        Returns: boolean
      }
      parental_content_category_allowed: {
        Args: {
          p_allowed_categories: string[]
          p_body: string
          p_hashtags: string[]
          p_topics: string[]
        }
        Returns: boolean
      }
      partner_media_detect_topics: {
        Args: { p_category: string; p_excerpt: string; p_title: string }
        Returns: string[]
      }
      partner_media_for_zone: {
        Args: {
          p_city: string
          p_country: string
          p_kind: string
          p_region: string
          p_scope: string
        }
        Returns: Json
      }
      preview_feed_training_order: {
        Args: { p_limit?: number; p_user_id: string }
        Returns: Json
      }
      privacy_scope_allows: {
        Args: { p_owner_user_id: string; p_scope: string }
        Returns: boolean
      }
      process_email_queue_cron_tick: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      publish_libsignal_prekey_bundle: {
        Args: {
          p_bundle_signature?: string
          p_device_id: string
          p_device_number: number
          p_kyber_prekey_id: number
          p_prekey_id: number
          p_public_bundle: string
          p_registration_id: number
          p_signed_prekey_id: number
        }
        Returns: Json
      }
      publish_own_identity_key_v2: {
        Args: {
          p_binding_signature: string
          p_binding_version: number
          p_fingerprint: string
          p_identity_key: string
          p_kem_type?: string
          p_signing_key: string
        }
        Returns: Json
      }
      publish_transparency_epoch: {
        Args: {
          p_epoch: number
          p_leaves: Json
          p_prev_epoch: number
          p_root: string
          p_signature: string
          p_signing_key: string
        }
        Returns: boolean
      }
      purge_old_ai_engine_events: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      purge_old_audit_logs: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      purge_old_crypto_error_logs: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      purge_old_feed_score_tamper_events: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      purge_old_notifications: { Args: { p_dry_run?: boolean }; Returns: Json }
      purge_old_threat_decisions: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      push_my_fingerprint_to_peers: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      quality_metrics_summary: {
        Args: { p_author_id?: string; p_since?: string; p_surface?: string }
        Returns: Json
      }
      quality_metrics_timeline: {
        Args: {
          p_author_id?: string
          p_bucket?: string
          p_since?: string
          p_surface?: string
        }
        Returns: {
          avg_completion: number
          avg_watch_ms: number
          bucket: string
          ios_perf_ms: number
          skip_fast: number
          views: number
        }[]
      }
      quarantine_own_invalid_device: {
        Args: { p_device_id: string; p_reason?: string }
        Returns: Json
      }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
      record_aegis_request_event: {
        Args: {
          p_duration_ms?: number
          p_error_code?: string
          p_request_id: string
          p_rpc: string
          p_status: number
        }
        Returns: undefined
      }
      record_login_attempt: {
        Args: {
          p_email_hash: string
          p_ip: string
          p_success: boolean
          p_user_agent?: string
        }
        Returns: undefined
      }
      refresh_my_ad_audience: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      relay_sealed_sender: {
        Args: {
          p_anonymous_sender_tag: string
          p_context_id: string
          p_conversation_id: string
          p_nonce: string
          p_protocol_version: number
          p_recipient_user_id: string
          p_sealed_header: Json
          p_sealed_payload: string
          p_token_hash: string
        }
        Returns: string
      }
      release_aegis_view_once_claim: {
        Args: {
          p_claim_token: string
          p_device_id: string
          p_message_id: string
        }
        Returns: boolean
      }
      release_backup_master_key: {
        Args: { _backup_type: string; _user_id: string }
        Returns: {
          allowed: boolean
          attempts_remaining: number
          locked_until: string
          master_key_iv: string
          wrapped_master_key: string
        }[]
      }
      release_backup_pin_blob: {
        Args: { _user_id: string }
        Returns: {
          allowed: boolean
          attempts_remaining: number
          kdf_version: number
          locked_until: string
          pin_wrap_master: string
          salt: string
        }[]
      }
      remove_news_comment: { Args: { p_id: string }; Returns: boolean }
      remove_news_reaction: { Args: { p_thread: string }; Returns: undefined }
      replace_own_identity_key: {
        Args: {
          p_binding_signature: string
          p_binding_version: number
          p_fingerprint: string
          p_identity_key: string
          p_signing_key: string
        }
        Returns: string
      }
      replace_unrecoverable_identity_v2: {
        Args: {
          p_binding_signature: string
          p_binding_version: number
          p_fingerprint: string
          p_identity_key: string
          p_signing_key: string
          p_user_id: string
        }
        Returns: Json
      }
      report_news_comment: {
        Args: { p_id: string; p_reason: string }
        Returns: boolean
      }
      request_device_copy_retry: {
        Args: {
          p_message_id: string
          p_requester_device_id: string
          p_sender_user_id: string
        }
        Returns: Json
      }
      request_message_refanout: {
        Args: {
          p_message_id: string
          p_requester_device_id: string
          p_sender_user_id: string
        }
        Returns: Json
      }
      require_approved_recovery_login: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      reserve_ai_agent_usage: {
        Args: { p_agent_id: string; p_request_id: string; p_user_id: string }
        Returns: Json
      }
      reset_backup_pin_attempts: {
        Args: { _user_id: string }
        Returns: undefined
      }
      revoke_login_security_auth_session: {
        Args: { p_session_id: string; p_user_id: string }
        Returns: boolean
      }
      revoke_user_device: { Args: { p_device_id: string }; Returns: Json }
      rollback_feed_legacy_config: {
        Args: { p_change_id: string }
        Returns: Json
      }
      security_monitor_cron_tick: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      set_conversation_retention: {
        Args: { p_conversation_id: string; p_seconds: number }
        Returns: Json
      }
      set_discovery_preferences: {
        Args: { p_preferences: Json }
        Returns: Json
      }
      set_message_archive_body: {
        Args: { p_archive_body: string; p_message_id: string }
        Returns: boolean
      }
      set_news_reaction: {
        Args: { p_reaction: string; p_thread: string }
        Returns: undefined
      }
      settle_marketplace_payment: {
        Args: {
          p_amount_cents: number
          p_buyer_id: string
          p_currency: string
          p_order_id: string
          p_payment_intent_id: string
          p_session_id: string
        }
        Returns: boolean
      }
      social_post_access_internal: {
        Args: { p_post_id: string; p_viewer_id: string }
        Returns: boolean
      }
      store_ad_location_context: {
        Args: {
          p_city: string
          p_country: string
          p_region: string
          p_revision: string
          p_session: string
          p_source: string
          p_user: string
        }
        Returns: boolean
      }
      stripe_mark_event_processed: {
        Args: { p_event_id: string; p_event_type: string }
        Returns: boolean
      }
      submit_own_identity_document: {
        Args: { p_document_path: string }
        Returns: boolean
      }
      threat_shield_active_model: {
        Args: Record<PropertyKey, never>
        Returns: {
          accuracy: number
          bias: number
          samples_used: number
          trained_at: string
          version: number
          weights: Json
        }[]
      }
      threat_shield_feedback: {
        Args: { p_decision_id: string; p_is_attack: boolean }
        Returns: undefined
      }
      threat_shield_ml_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          active_accuracy: number
          active_precision: number
          active_recall: number
          active_version: number
          decided_by_gemini: number
          decided_by_ml: number
          decided_by_regex: number
          positive_samples: number
          total_samples: number
        }[]
      }
      threat_shield_stats: {
        Args: { window_minutes?: number }
        Returns: {
          banned: number
          last_block: string
          logged: number
          penalized: number
          top_category: string
          total: number
        }[]
      }
      track_ad_interaction: {
        Args: { p_ad_id: string; p_kind: string; p_placement?: string }
        Returns: boolean
      }
      try_consume_backup_pin_attempt: {
        Args: {
          _lockout_seconds?: number
          _max_attempts?: number
          _user_id: string
          _window_seconds?: number
        }
        Returns: {
          allowed: boolean
          attempts_remaining: number
          locked_until: string
        }[]
      }
      undo_feed_preference_change: {
        Args: { p_change_id: string }
        Returns: Json
      }
      update_own_profile: { Args: { p_updates: Json }; Returns: Json }
      video_score_batch: {
        Args: { p_user_id: string; p_video_ids: string[] }
        Returns: {
          engagement_score: number
          score: number
          velocity_score: number
          video_id: string
          wellbeing_score: number
        }[]
      }
      voice_command_access: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      write_aegis_recovery_vault: {
        Args: {
          p_ciphertext: string
          p_generation: number
          p_identity_fingerprint: string
          p_kdf_salt: string
          p_nonce: string
          p_protocol_version: number
        }
        Returns: number
      }
      zeus_activity_summary: { Args: Record<PropertyKey, never>; Returns: Json }
      zeus_capability_policies: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      zeus_capability_state: {
        Args: { p_capability: string; p_from_voice?: boolean }
        Returns: Json
      }
      zeus_claim_command: {
        Args: {
          p_capability: string
          p_confirmed?: boolean
          p_fingerprint: string
          p_from_voice?: boolean
          p_key: string
          p_prepared_at: string
        }
        Returns: Json
      }
      zeus_dispatch_post_command: {
        Args: { p_fingerprint: string; p_key: string }
        Returns: boolean
      }
      zeus_execute_personal_command: {
        Args: {
          p_action: Json
          p_confirmed?: boolean
          p_from_voice?: boolean
          p_key: string
          p_prepared_at: string
        }
        Returns: Json
      }
      zeus_find_contacts: {
        Args: { p_name: string }
        Returns: {
          avatar_url: string
          name: string
          user_id: string
        }[]
      }
      zeus_pending_friend_requests: {
        Args: { p_name?: string }
        Returns: {
          avatar_url: string
          friendship_id: string
          name: string
          requester_id: string
        }[]
      }
      zeus_respond_friend_request: {
        Args: { p_accept: boolean; p_friendship_id: string }
        Returns: Json
      }
      zeus_set_capability_policy: {
        Args: {
          p_capability: string
          p_confirmation: boolean
          p_enabled: boolean
          p_paid_only: boolean
          p_required_role: Database["public"]["Enums"]["app_role"]
          p_revision: number
        }
        Returns: Json
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
      friendship_status: "pending" | "accepted" | "rejected"
      notification_type:
        | "like"
        | "comment"
        | "reaction"
        | "friend_request"
        | "friend_accepted"
        | "message"
        | "story_view"
        | "sale"
        | "new_device"
        | "close_friend_post"
      order_status:
        | "pending"
        | "paid"
        | "processing"
        | "shipped"
        | "delivered"
        | "cancelled"
        | "refunded"
      product_type: "physical" | "digital" | "service"
      reaction_type: "like" | "love" | "haha" | "wow" | "sad" | "angry"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user"],
      friendship_status: ["pending", "accepted", "rejected"],
      notification_type: [
        "like",
        "comment",
        "reaction",
        "friend_request",
        "friend_accepted",
        "message",
        "story_view",
        "sale",
        "new_device",
        "close_friend_post",
      ],
      order_status: [
        "pending",
        "paid",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
        "refunded",
      ],
      product_type: ["physical", "digital", "service"],
      reaction_type: ["like", "love", "haha", "wow", "sad", "angry"],
    },
  },
} as const
