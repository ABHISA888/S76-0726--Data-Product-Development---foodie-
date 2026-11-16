/**
 * BABO Compliance Assistant - Centralized Frontend API Client
 */

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001";

export interface ApiDocument {
  id: string;
  title: string;
  subtitle?: string | null;
  filename: string;
  file_size?: string | null;
  file_hash?: string | null;
  document_type: string;
  status: string;
  version: string;
  published_date?: string | null;
  effective_date?: string | null;
  supersedes_id?: string | null;
  supersedes_title?: string | null;
  purpose?: string | null;
  statutory_scope?: string | null;
  corpus_volume?: string | null;
  chunks_count: number;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface ApiDocumentChunk {
  id: string;
  document_id: string;
  chunk_index: number;
  text: string;
  content?: string | null;
  page_number?: number | null;
  section?: string | null;
  chunk_hash?: string | null;
  created_at?: string | null;
}

export interface ApiSourceItem {
  document_id?: string | null;
  chunk_id?: string | null;
  document: string;
  document_type?: string | null;
  version?: string | null;
  published_date?: string | null;
  effective_date?: string | null;
  section?: string | null;
  page?: number | null;
  excerpt: string;
  relevance_score?: number | null;
}

export interface ApiHistoricalRuleItem {
  year: string;
  amount?: string | null;
  title: string;
  notes: string;
  badge: "ACTIVE" | "SUPERSEDED" | "ARCHIVED" | string;
}

export interface ApiDetermination {
  headline: string;
  summary: string;
  inquiry_amount?: string | null;
  applicable_threshold?: string | null;
  variance?: string | null;
  mathematical_comparison?: string | null;
}

export interface ApiQueryResponse {
  query_id: string;
  ref_id: string;
  question: string;
  answer: string;
  explanation: string;
  status: "SUPPORTED" | "INSUFFICIENT_EVIDENCE" | "CONFLICT" | "REVIEW_REQUIRED" | string;
  status_label?: string | null;
  review_required: boolean;
  confidence?: number | null;
  sources: ApiSourceItem[];
  conflicts: string[];
  historical_rules: ApiHistoricalRuleItem[];
  determination?: ApiDetermination | null;
  verbatim_excerpt?: {
    sourceTitle: string;
    section: string;
    text: string;
    page: number;
    hash: string;
  } | null;
  created_at?: string | null;
}

export interface ApiHistoryItem {
  id: string;
  ref_id: string;
  time: string;
  date_group: string;
  author: string;
  query: string;
  target_rule: string;
  status: string;
  status_label: string;
  sources_count: number;
  sources_summary: string;
  metrics_summary: string;
  footer_note: string;
  action_text: string;
  confidence?: number | null;
  determination?: Record<string, unknown> | null;
  verbatim_excerpt?: Record<string, unknown> | null;
  precedence_history?: Record<string, unknown>[] | null;
  created_at: string;
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl.replace(/\/$/, "");
  }

  private async fetchJson<T>(path: string, options?: RequestInit): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const res = await fetch(url, {
      ...options,
      headers: {
        Accept: "application/json",
        ...(options?.headers || {}),
      },
    });

    if (!res.ok) {
      let errorMsg = `API Error ${res.status}: ${res.statusText}`;
      try {
        const errorJson = await res.json();
        if (errorJson && errorJson.detail) {
          errorMsg = errorJson.detail;
        }
      } catch {
        // use default error message
      }
      throw new Error(errorMsg);
    }

    return res.json() as Promise<T>;
  }

  async checkHealth(): Promise<{ status: string; database?: string; vector_store?: string }> {
    return this.fetchJson("/api/v1/health");
  }

  async listDocuments(params?: {
    search?: string;
    type?: string;
    status?: string;
  }): Promise<{ total: number; documents: ApiDocument[] }> {
    const q = new URLSearchParams();
    if (params?.search) q.set("search", params.search);
    if (params?.type && params.type !== "All" && params.type !== "All Types") q.set("type", params.type);
    if (params?.status && params.status !== "All") q.set("status", params.status);

    const queryStr = q.toString() ? `?${q.toString()}` : "";
    return this.fetchJson(`/api/v1/documents${queryStr}`);
  }

  async getDocument(id: string): Promise<ApiDocument> {
    return this.fetchJson(`/api/v1/documents/${id}`);
  }

  async getDocumentChunks(id: string): Promise<ApiDocumentChunk[]> {
    return this.fetchJson(`/api/v1/documents/${id}/chunks`);
  }

  async uploadDocument(formData: FormData): Promise<ApiDocument> {
    const url = `${this.baseUrl}/api/v1/documents`;
    const res = await fetch(url, {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      let errorMsg = `Upload failed (${res.status})`;
      try {
        const errorJson = await res.json();
        if (errorJson && errorJson.detail) errorMsg = errorJson.detail;
      } catch {
        // fallback
      }
      throw new Error(errorMsg);
    }

    return res.json() as Promise<ApiDocument>;
  }

  async deleteDocument(id: string): Promise<{ deleted: boolean; document_id: string }> {
    return this.fetchJson(`/api/v1/documents/${id}`, {
      method: "DELETE",
    });
  }

  async submitQuery(payload: {
    question: string;
    document_type_filter?: string;
    top_k?: number;
  }): Promise<ApiQueryResponse> {
    return this.fetchJson("/api/v1/query", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  }

  async getHistory(params?: {
    status?: string;
    search?: string;
  }): Promise<{ total: number; history: ApiHistoryItem[] }> {
    const q = new URLSearchParams();
    if (params?.status && params.status !== "All" && params.status !== "all") q.set("status", params.status);
    if (params?.search) q.set("search", params.search);

    const queryStr = q.toString() ? `?${q.toString()}` : "";
    return this.fetchJson(`/api/v1/history${queryStr}`);
  }

  async getHistoryDetail(id: string): Promise<ApiQueryResponse> {
    return this.fetchJson(`/api/v1/history/${id}`);
  }
}

export const api = new ApiClient(API_BASE_URL);

