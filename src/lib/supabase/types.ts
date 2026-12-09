/* Generated from the Supabase schema (public), trimmed to Finlio tables. Regenerate after migrations. */
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  __InternalSupabase: { PostgrestVersion: "14.18" };
  public: {
    Tables: {
      activity: {
        Row: { business_id: string; created_at: string; id: string; invoice_id: string | null; message: string; payment_link_id: string | null; type: string };
        Insert: { business_id: string; created_at?: string; id?: string; invoice_id?: string | null; message: string; payment_link_id?: string | null; type: string };
        Update: { business_id?: string; created_at?: string; id?: string; invoice_id?: string | null; message?: string; payment_link_id?: string | null; type?: string };
        Relationships: [
          { foreignKeyName: "activity_business_id_fkey"; columns: ["business_id"]; isOneToOne: false; referencedRelation: "businesses"; referencedColumns: ["id"] },
          { foreignKeyName: "activity_invoice_tenant"; columns: ["invoice_id", "business_id"]; isOneToOne: false; referencedRelation: "invoices"; referencedColumns: ["id", "business_id"] },
          { foreignKeyName: "activity_link_tenant"; columns: ["payment_link_id", "business_id"]; isOneToOne: false; referencedRelation: "payment_links"; referencedColumns: ["id", "business_id"] },
        ];
      };
      business_members: {
        Row: { business_id: string; created_at: string; role: Database["public"]["Enums"]["member_role"]; user_id: string };
        Insert: { business_id: string; created_at?: string; role?: Database["public"]["Enums"]["member_role"]; user_id: string };
        Update: { business_id?: string; created_at?: string; role?: Database["public"]["Enums"]["member_role"]; user_id?: string };
        Relationships: [
          { foreignKeyName: "business_members_business_id_fkey"; columns: ["business_id"]; isOneToOne: false; referencedRelation: "businesses"; referencedColumns: ["id"] },
        ];
      };
      businesses: {
        Row: { address_line1: string | null; address_line2: string | null; bank_account_name: string | null; bank_account_number: string | null; bank_ifsc: string | null; bank_name: string | null; city: string | null; default_notes: string | null; default_terms: string | null; email: string | null; gstin: string | null; legal_name: string | null; logo_url: string | null; pan: string | null; phone: string | null; postal_code: string | null; state_code: string | null; upi_id: string | null; brand_color: string; country: string; created_at: string; default_due_days: number; id: string; invoice_prefix: string; name: string; next_invoice_number: number; next_quote_number: number; quote_prefix: string };
        Insert: { address_line1?: string | null; address_line2?: string | null; bank_account_name?: string | null; bank_account_number?: string | null; bank_ifsc?: string | null; bank_name?: string | null; city?: string | null; default_notes?: string | null; default_terms?: string | null; email?: string | null; gstin?: string | null; legal_name?: string | null; logo_url?: string | null; pan?: string | null; phone?: string | null; postal_code?: string | null; state_code?: string | null; upi_id?: string | null; brand_color?: string; country?: string; created_at?: string; default_due_days?: number; id?: string; invoice_prefix?: string; name: string; next_invoice_number?: number; next_quote_number?: number; quote_prefix?: string };
        Update: { address_line1?: string | null; address_line2?: string | null; bank_account_name?: string | null; bank_account_number?: string | null; bank_ifsc?: string | null; bank_name?: string | null; city?: string | null; default_notes?: string | null; default_terms?: string | null; email?: string | null; gstin?: string | null; legal_name?: string | null; logo_url?: string | null; pan?: string | null; phone?: string | null; postal_code?: string | null; state_code?: string | null; upi_id?: string | null; brand_color?: string; country?: string; created_at?: string; default_due_days?: number; id?: string; invoice_prefix?: string; name?: string; next_invoice_number?: number; next_quote_number?: number; quote_prefix?: string };
        Relationships: [];
      };
      customers: {
        Row: { address_line1: string | null; address_line2: string | null; city: string | null; contact_name: string | null; email: string | null; gstin: string | null; notes: string | null; phone: string | null; postal_code: string | null; state_code: string | null; archived: boolean; business_id: string; country: string; created_at: string; id: string; name: string; type: Database["public"]["Enums"]["customer_type"]; updated_at: string };
        Insert: { address_line1?: string | null; address_line2?: string | null; city?: string | null; contact_name?: string | null; email?: string | null; gstin?: string | null; notes?: string | null; phone?: string | null; postal_code?: string | null; state_code?: string | null; archived?: boolean; business_id: string; country?: string; created_at?: string; id?: string; name: string; type?: Database["public"]["Enums"]["customer_type"]; updated_at?: string };
        Update: { address_line1?: string | null; address_line2?: string | null; city?: string | null; contact_name?: string | null; email?: string | null; gstin?: string | null; notes?: string | null; phone?: string | null; postal_code?: string | null; state_code?: string | null; archived?: boolean; business_id?: string; country?: string; created_at?: string; id?: string; name?: string; type?: Database["public"]["Enums"]["customer_type"]; updated_at?: string };
        Relationships: [
          { foreignKeyName: "customers_business_id_fkey"; columns: ["business_id"]; isOneToOne: false; referencedRelation: "businesses"; referencedColumns: ["id"] },
        ];
      };
      email_outbox: {
        Row: { body: string; business_id: string; created_at: string; dedupe_key: string | null; id: string; invoice_id: string | null; kind: Database["public"]["Enums"]["email_kind"]; status: Database["public"]["Enums"]["email_status"]; subject: string; to_email: string };
        Insert: { body: string; business_id: string; created_at?: string; dedupe_key?: string | null; id?: string; invoice_id?: string | null; kind: Database["public"]["Enums"]["email_kind"]; status?: Database["public"]["Enums"]["email_status"]; subject: string; to_email: string };
        Update: { body?: string; business_id?: string; created_at?: string; dedupe_key?: string | null; id?: string; invoice_id?: string | null; kind?: Database["public"]["Enums"]["email_kind"]; status?: Database["public"]["Enums"]["email_status"]; subject?: string; to_email?: string };
        Relationships: [
          { foreignKeyName: "email_outbox_invoice_tenant"; columns: ["invoice_id", "business_id"]; isOneToOne: false; referencedRelation: "invoices"; referencedColumns: ["id", "business_id"] },
        ];
      };
      invoice_items: {
        Row: { amount: number; business_id: string; description: string; details: string | null; discount_pct: number; hsn_sac: string | null; id: string; invoice_id: string; item_id: string | null; position: number; quantity: number; tax_rate: number; unit: string; unit_price: number };
        Insert: { amount?: number; business_id: string; description: string; details?: string | null; discount_pct?: number; hsn_sac?: string | null; id?: string; invoice_id: string; item_id?: string | null; position?: number; quantity?: number; tax_rate?: number; unit?: string; unit_price?: number };
        Update: { amount?: number; business_id?: string; description?: string; details?: string | null; discount_pct?: number; hsn_sac?: string | null; id?: string; invoice_id?: string; item_id?: string | null; position?: number; quantity?: number; tax_rate?: number; unit?: string; unit_price?: number };
        Relationships: [
          { foreignKeyName: "invoice_items_invoice_tenant"; columns: ["invoice_id", "business_id"]; isOneToOne: false; referencedRelation: "invoices"; referencedColumns: ["id", "business_id"] },
          { foreignKeyName: "invoice_items_item_tenant"; columns: ["item_id", "business_id"]; isOneToOne: false; referencedRelation: "items"; referencedColumns: ["id", "business_id"] },
        ];
      };
      invoices: {
        Row: { amount_paid: number; business_id: string; cgst: number; converted_invoice_id: string | null; created_at: string; created_by: string | null; currency: string; customer_id: string; discount_total: number; due_date: string | null; first_viewed_at: string | null; id: string; igst: number; issue_date: string; kind: Database["public"]["Enums"]["doc_kind"]; notes: string | null; number: string | null; paid_at: string | null; place_of_supply: string | null; public_token: string; recurring_schedule_id: string | null; sent_at: string | null; service_from: string | null; service_to: string | null; sgst: number; status: Database["public"]["Enums"]["doc_status"]; subtotal: number; terms: string | null; total: number; updated_at: string; voided_at: string | null };
        Insert: { amount_paid?: number; business_id: string; cgst?: number; converted_invoice_id?: string | null; created_at?: string; created_by?: string | null; currency?: string; customer_id: string; discount_total?: number; due_date?: string | null; first_viewed_at?: string | null; id?: string; igst?: number; issue_date?: string; kind?: Database["public"]["Enums"]["doc_kind"]; notes?: string | null; number?: string | null; paid_at?: string | null; place_of_supply?: string | null; public_token?: string; recurring_schedule_id?: string | null; sent_at?: string | null; service_from?: string | null; service_to?: string | null; sgst?: number; status?: Database["public"]["Enums"]["doc_status"]; subtotal?: number; terms?: string | null; total?: number; updated_at?: string; voided_at?: string | null };
        Update: { amount_paid?: number; business_id?: string; cgst?: number; converted_invoice_id?: string | null; created_at?: string; created_by?: string | null; currency?: string; customer_id?: string; discount_total?: number; due_date?: string | null; first_viewed_at?: string | null; id?: string; igst?: number; issue_date?: string; kind?: Database["public"]["Enums"]["doc_kind"]; notes?: string | null; number?: string | null; paid_at?: string | null; place_of_supply?: string | null; public_token?: string; recurring_schedule_id?: string | null; sent_at?: string | null; service_from?: string | null; service_to?: string | null; sgst?: number; status?: Database["public"]["Enums"]["doc_status"]; subtotal?: number; terms?: string | null; total?: number; updated_at?: string; voided_at?: string | null };
        Relationships: [
          { foreignKeyName: "invoices_business_id_fkey"; columns: ["business_id"]; isOneToOne: false; referencedRelation: "businesses"; referencedColumns: ["id"] },
          { foreignKeyName: "invoices_customer_tenant"; columns: ["customer_id", "business_id"]; isOneToOne: false; referencedRelation: "customers"; referencedColumns: ["id", "business_id"] },
          { foreignKeyName: "invoices_recurring_tenant"; columns: ["recurring_schedule_id", "business_id"]; isOneToOne: false; referencedRelation: "recurring_schedules"; referencedColumns: ["id", "business_id"] },
          { foreignKeyName: "invoices_converted_tenant"; columns: ["converted_invoice_id", "business_id"]; isOneToOne: false; referencedRelation: "invoices"; referencedColumns: ["id", "business_id"] },
        ];
      };
      items: {
        Row: { archived: boolean; business_id: string; created_at: string; description: string | null; hsn_sac: string | null; id: string; name: string; tax_rate: number; unit: string; unit_price: number };
        Insert: { archived?: boolean; business_id: string; created_at?: string; description?: string | null; hsn_sac?: string | null; id?: string; name: string; tax_rate?: number; unit?: string; unit_price?: number };
        Update: { archived?: boolean; business_id?: string; created_at?: string; description?: string | null; hsn_sac?: string | null; id?: string; name?: string; tax_rate?: number; unit?: string; unit_price?: number };
        Relationships: [
          { foreignKeyName: "items_business_id_fkey"; columns: ["business_id"]; isOneToOne: false; referencedRelation: "businesses"; referencedColumns: ["id"] },
        ];
      };
      payment_links: {
        Row: { active: boolean; amount: number | null; business_id: string; created_at: string; currency: string; customer_id: string | null; description: string | null; expires_at: string | null; id: string; max_uses: number | null; public_token: string; title: string; uses: number };
        Insert: { active?: boolean; amount?: number | null; business_id: string; created_at?: string; currency?: string; customer_id?: string | null; description?: string | null; expires_at?: string | null; id?: string; max_uses?: number | null; public_token?: string; title: string; uses?: number };
        Update: { active?: boolean; amount?: number | null; business_id?: string; created_at?: string; currency?: string; customer_id?: string | null; description?: string | null; expires_at?: string | null; id?: string; max_uses?: number | null; public_token?: string; title?: string; uses?: number };
        Relationships: [
          { foreignKeyName: "payment_links_customer_tenant"; columns: ["customer_id", "business_id"]; isOneToOne: false; referencedRelation: "customers"; referencedColumns: ["id", "business_id"] },
        ];
      };
      payments: {
        Row: { amount: number; business_id: string; created_at: string; customer_id: string | null; gateway_ref: string | null; id: string; invoice_id: string | null; method: Database["public"]["Enums"]["payment_method"]; note: string | null; paid_at: string; payer_email: string | null; payer_name: string | null; payment_link_id: string | null; source: Database["public"]["Enums"]["payment_source"]; status: Database["public"]["Enums"]["payment_status"] };
        Insert: { amount: number; business_id: string; created_at?: string; customer_id?: string | null; gateway_ref?: string | null; id?: string; invoice_id?: string | null; method?: Database["public"]["Enums"]["payment_method"]; note?: string | null; paid_at?: string; payer_email?: string | null; payer_name?: string | null; payment_link_id?: string | null; source?: Database["public"]["Enums"]["payment_source"]; status?: Database["public"]["Enums"]["payment_status"] };
        Update: { amount?: number; business_id?: string; created_at?: string; customer_id?: string | null; gateway_ref?: string | null; id?: string; invoice_id?: string | null; method?: Database["public"]["Enums"]["payment_method"]; note?: string | null; paid_at?: string; payer_email?: string | null; payer_name?: string | null; payment_link_id?: string | null; source?: Database["public"]["Enums"]["payment_source"]; status?: Database["public"]["Enums"]["payment_status"] };
        Relationships: [
          { foreignKeyName: "payments_customer_tenant"; columns: ["customer_id", "business_id"]; isOneToOne: false; referencedRelation: "customers"; referencedColumns: ["id", "business_id"] },
          { foreignKeyName: "payments_invoice_tenant"; columns: ["invoice_id", "business_id"]; isOneToOne: false; referencedRelation: "invoices"; referencedColumns: ["id", "business_id"] },
          { foreignKeyName: "payments_link_tenant"; columns: ["payment_link_id", "business_id"]; isOneToOne: false; referencedRelation: "payment_links"; referencedColumns: ["id", "business_id"] },
        ];
      };
      recurring_schedules: {
        Row: { active: boolean; auto_send: boolean; business_id: string; cgst: number; created_at: string; customer_id: string; discount_total: number; due_days: number; end_date: string | null; frequency: Database["public"]["Enums"]["recur_frequency"]; id: string; igst: number; last_run_at: string | null; line_items: Json; name: string; next_run_date: string; notes: string | null; place_of_supply: string | null; sgst: number; start_date: string; subtotal: number; terms: string | null; total: number };
        Insert: { active?: boolean; auto_send?: boolean; business_id: string; cgst?: number; created_at?: string; customer_id: string; discount_total?: number; due_days?: number; end_date?: string | null; frequency?: Database["public"]["Enums"]["recur_frequency"]; id?: string; igst?: number; last_run_at?: string | null; line_items?: Json; name?: string; next_run_date?: string; notes?: string | null; place_of_supply?: string | null; sgst?: number; start_date?: string; subtotal?: number; terms?: string | null; total?: number };
        Update: { active?: boolean; auto_send?: boolean; business_id?: string; cgst?: number; created_at?: string; customer_id?: string; discount_total?: number; due_days?: number; end_date?: string | null; frequency?: Database["public"]["Enums"]["recur_frequency"]; id?: string; igst?: number; last_run_at?: string | null; line_items?: Json; name?: string; next_run_date?: string; notes?: string | null; place_of_supply?: string | null; sgst?: number; start_date?: string; subtotal?: number; terms?: string | null; total?: number };
        Relationships: [
          { foreignKeyName: "recurring_customer_tenant"; columns: ["customer_id", "business_id"]; isOneToOne: false; referencedRelation: "customers"; referencedColumns: ["id", "business_id"] },
        ];
      };
      reminder_settings: {
        Row: { business_id: string; days_after_due: number[]; days_before_due: number[]; enabled: boolean; on_due: boolean; updated_at: string };
        Insert: { business_id: string; days_after_due?: number[]; days_before_due?: number[]; enabled?: boolean; on_due?: boolean; updated_at?: string };
        Update: { business_id?: string; days_after_due?: number[]; days_before_due?: number[]; enabled?: boolean; on_due?: boolean; updated_at?: string };
        Relationships: [
          { foreignKeyName: "reminder_settings_business_id_fkey"; columns: ["business_id"]; isOneToOne: false; referencedRelation: "businesses"; referencedColumns: ["id"] },
        ];
      };
    };
    Views: {
      invoice_overview: {
        Row: { amount_paid: number | null; business_id: string | null; cgst: number | null; converted_invoice_id: string | null; created_at: string | null; created_by: string | null; currency: string | null; customer_id: string | null; discount_total: number | null; due_date: string | null; first_viewed_at: string | null; id: string | null; igst: number | null; issue_date: string | null; kind: Database["public"]["Enums"]["doc_kind"] | null; notes: string | null; number: string | null; paid_at: string | null; place_of_supply: string | null; public_token: string | null; recurring_schedule_id: string | null; sent_at: string | null; service_from: string | null; service_to: string | null; sgst: number | null; status: Database["public"]["Enums"]["doc_status"] | null; subtotal: number | null; terms: string | null; total: number | null; updated_at: string | null; voided_at: string | null; customer_name: string | null; customer_email: string | null; amount_due: number | null; is_overdue: boolean | null };
        Relationships: [
          { foreignKeyName: "invoices_business_id_fkey"; columns: ["business_id"]; isOneToOne: false; referencedRelation: "businesses"; referencedColumns: ["id"] },
          { foreignKeyName: "invoices_customer_tenant"; columns: ["customer_id", "business_id"]; isOneToOne: false; referencedRelation: "customers"; referencedColumns: ["id", "business_id"] },
          { foreignKeyName: "invoices_recurring_tenant"; columns: ["recurring_schedule_id", "business_id"]; isOneToOne: false; referencedRelation: "recurring_schedules"; referencedColumns: ["id", "business_id"] },
          { foreignKeyName: "invoices_converted_tenant"; columns: ["converted_invoice_id", "business_id"]; isOneToOne: false; referencedRelation: "invoices"; referencedColumns: ["id", "business_id"] },
        ];
      };
    };
    Functions: {
      create_business_for_user: { Args: { p_name: string }; Returns: string };
      duplicate_document: { Args: { p_id: string; p_kind?: Database["public"]["Enums"]["doc_kind"] }; Returns: string };
      mark_document_viewed: { Args: { p_token: string }; Returns: undefined };
      public_document: { Args: { p_token: string }; Returns: Json };
      public_payment_link: { Args: { p_token: string }; Returns: Json };
      record_payment: { Args: { p_amount: number; p_invoice: string; p_method: Database["public"]["Enums"]["payment_method"]; p_note?: string; p_paid_at?: string }; Returns: string };
      respond_to_quote: { Args: { p_accept: boolean; p_token: string }; Returns: string };
      run_daily_jobs: { Args: { p_business?: string }; Returns: Json };
      save_document: { Args: { p_business: string; p_doc: Json; p_id: string | null; p_items: Json; p_kind: Database["public"]["Enums"]["doc_kind"] }; Returns: string };
      send_document: { Args: { p_id: string }; Returns: string };
      simulate_invoice_payment: { Args: { p_method: Database["public"]["Enums"]["payment_method"]; p_payer_email?: string; p_payer_name?: string; p_token: string }; Returns: Json };
      simulate_link_payment: { Args: { p_amount: number | null; p_method: Database["public"]["Enums"]["payment_method"]; p_payer_email?: string; p_payer_name?: string; p_token: string }; Returns: Json };
      void_document: { Args: { p_id: string }; Returns: undefined };
    };
    Enums: {
      customer_type: "company" | "individual";
      doc_kind: "invoice" | "quote";
      doc_status: "draft" | "sent" | "partially_paid" | "paid" | "void" | "accepted" | "declined" | "converted";
      email_kind: "invoice_sent" | "quote_sent" | "reminder" | "receipt" | "payment_link";
      email_status: "queued" | "simulated" | "sent" | "failed";
      member_role: "owner" | "admin" | "member";
      payment_method: "upi" | "card" | "netbanking" | "wallet" | "bank_transfer" | "cash" | "cheque" | "other";
      payment_source: "manual" | "simulated" | "gateway";
      payment_status: "succeeded" | "failed" | "refunded";
      recur_frequency: "weekly" | "monthly" | "quarterly" | "yearly";
    };
    CompositeTypes: { [_ in never]: never };
  };
};

type PublicSchema = Database["public"];
export type Tables<T extends keyof (PublicSchema["Tables"] & PublicSchema["Views"])> = (PublicSchema["Tables"] & PublicSchema["Views"])[T]["Row"];
export type Enums<T extends keyof PublicSchema["Enums"]> = PublicSchema["Enums"][T];
