// Type exports for convenience
export type User = Database["public"]["Tables"]["users"]["Row"];
export type Client = Database["public"]["Tables"]["clients"]["Row"];
export type Material = Database["public"]["Tables"]["materials"]["Row"];
export type Ticket = Database["public"]["Tables"]["tickets"]["Row"];
export type TicketItem = Database["public"]["Tables"]["ticket_items"]["Row"];
export type CashMovement =
  Database["public"]["Tables"]["cash_movements"]["Row"];
export type SystemSetting =
  Database["public"]["Tables"]["system_settings"]["Row"];
export type ClientAccountMovement =
  Database["public"]["Tables"]["client_account_movements"]["Row"];
export type Organization = Database["public"]["Tables"]["organizations"]["Row"];

export interface Database {
  public: {
    Tables: {
      organizations: {
        Row: {
          id: string;
          name: string;
          slug: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          created_at?: string;
        };
      };
      users: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          role: "Administrador" | "Operador" | "Consultor";
          is_active: boolean;
          organization_id: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          full_name: string;
          role: "Administrador" | "Operador" | "Consultor";
          is_active?: boolean;
          organization_id: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string;
          role?: "Administrador" | "Operador" | "Consultor";
          is_active?: boolean;
          organization_id?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      clients: {
        Row: {
          id: string;
          organization_id: string;
          client_type: "particular" | "empresa";
          first_name: string | null;
          last_name: string | null;
          business_name: string | null;
          person_type: "particular" | "persona_fisica" | "persona_juridica";
          document_type: "DNI" | "CUIT" | null;
          document_number: string | null;
          phone: string | null;
          email: string | null;
          address: string | null;
          is_special: boolean;
          commission_rate: number;
          commission_contact_name: string | null;
          current_account_balance_ars: number;
          current_account_balance_usd: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id?: string;
          client_type: "particular" | "empresa";
          first_name?: string | null;
          last_name?: string | null;
          business_name?: string | null;
          person_type?: "particular" | "persona_fisica" | "persona_juridica";
          document_type?: "DNI" | "CUIT" | null;
          document_number?: string | null;
          phone?: string | null;
          email?: string | null;
          address?: string | null;
          is_special?: boolean;
          commission_rate?: number;
          commission_contact_name?: string | null;
          current_account_balance_ars?: number;
          current_account_balance_usd?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          client_type?: "particular" | "empresa";
          first_name?: string | null;
          last_name?: string | null;
          business_name?: string | null;
          person_type?: "particular" | "persona_fisica" | "persona_juridica";
          document_type?: "DNI" | "CUIT" | null;
          document_number?: string | null;
          phone?: string | null;
          email?: string | null;
          address?: string | null;
          is_special?: boolean;
          commission_rate?: number;
          commission_contact_name?: string | null;
          current_account_balance_ars?: number;
          current_account_balance_usd?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      materials: {
        Row: {
          id: string;
          organization_id: string;
          name: string;
          category: string;
          unit: "kg" | "ton" | "unidad" | "metro";
          current_stock: number;
          min_stock: number;
          avg_purchase_price_ars: number;
          avg_purchase_price_usd: number;
          current_sale_price_ars: number;
          current_sale_price_usd: number;
          margin_percentage: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id?: string;
          name: string;
          category: string;
          unit: "kg" | "ton" | "unidad" | "metro";
          current_stock?: number;
          min_stock?: number;
          avg_purchase_price_ars?: number;
          avg_purchase_price_usd?: number;
          current_sale_price_ars?: number;
          current_sale_price_usd?: number;
          margin_percentage?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          name?: string;
          category?: string;
          unit?: "kg" | "ton" | "unidad" | "metro";
          current_stock?: number;
          min_stock?: number;
          avg_purchase_price_ars?: number;
          avg_purchase_price_usd?: number;
          current_sale_price_ars?: number;
          current_sale_price_usd?: number;
          margin_percentage?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      tickets: {
        Row: {
          id: string;
          organization_id: string;
          ticket_number: string;
          ticket_type: "ingreso" | "egreso";
          client_id: string | null;
          currency: "ARS" | "USD";
          subtotal: number;
          discount_percentage: number;
          discount_amount: number;
          total_amount: number;
          commission_amount: number;
          status: "pendiente" | "pagada" | "cancelada";
          payment_date: string | null;
          notes: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id?: string;
          ticket_number?: string;
          ticket_type: "ingreso" | "egreso";
          client_id?: string | null;
          currency: "ARS" | "USD";
          subtotal?: number;
          discount_percentage?: number;
          discount_amount?: number;
          total_amount: number;
          commission_amount?: number;
          status?: "pendiente" | "pagada" | "cancelada";
          payment_date?: string | null;
          notes?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          ticket_number?: string;
          ticket_type?: "ingreso" | "egreso";
          client_id?: string | null;
          currency?: "ARS" | "USD";
          subtotal?: number;
          discount_percentage?: number;
          discount_amount?: number;
          total_amount?: number;
          commission_amount?: number;
          status?: "pendiente" | "pagada" | "cancelada";
          payment_date?: string | null;
          notes?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      ticket_items: {
        Row: {
          id: string;
          ticket_id: string;
          material_id: string;
          quantity: number;
          unit_price: number;
          discount_percentage: number;
          line_total: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          ticket_id: string;
          material_id: string;
          quantity: number;
          unit_price: number;
          discount_percentage?: number;
          line_total: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          ticket_id?: string;
          material_id?: string;
          quantity?: number;
          unit_price?: number;
          discount_percentage?: number;
          line_total?: number;
          created_at?: string;
        };
      };
      cash_movements: {
        Row: {
          id: string;
          organization_id: string;
          movement_type: "ingreso" | "egreso";
          category: string;
          currency: "ARS" | "USD";
          amount: number;
          description: string;
          ticket_id: string | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          organization_id?: string;
          movement_type: "ingreso" | "egreso";
          category: string;
          currency: "ARS" | "USD";
          amount: number;
          description: string;
          ticket_id?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          movement_type?: "ingreso" | "egreso";
          category?: string;
          currency?: "ARS" | "USD";
          amount?: number;
          description?: string;
          ticket_id?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
      };
      system_settings: {
        Row: {
          id: string;
          organization_id: string;
          setting_key: string;
          setting_value: string;
          description: string | null;
          updated_by: string | null;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id?: string;
          setting_key: string;
          setting_value: string;
          description?: string | null;
          updated_by?: string | null;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          setting_key?: string;
          setting_value?: string;
          description?: string | null;
          updated_by?: string | null;
          updated_at?: string;
        };
      };
      client_account_movements: {
        Row: {
          id: string;
          organization_id: string;
          client_id: string;
          movement_type: "debito" | "credito";
          currency: "ARS" | "USD";
          amount: number;
          balance_after: number;
          ticket_id: string | null;
          description: string;
          notes: string | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          organization_id?: string;
          client_id: string;
          movement_type: "debito" | "credito";
          currency: "ARS" | "USD";
          amount: number;
          balance_after: number;
          ticket_id?: string | null;
          description: string;
          notes?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          client_id?: string;
          movement_type?: "debito" | "credito";
          currency?: "ARS" | "USD";
          amount?: number;
          balance_after?: number;
          ticket_id?: string | null;
          description?: string;
          notes?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      generate_ticket_number: {
        Args: {
          ticket_type_param: string;
          p_organization_id?: string | null;
        };
        Returns: string;
      };
      register_client_payment: {
        Args: {
          p_client_id: string;
          p_currency: string;
          p_amount: number;
          p_description: string;
          p_notes?: string | null;
          p_created_by?: string | null;
        };
        Returns: string;
      };
    };
    Enums: {
      [_ in never]: never;
    };
  };
}
