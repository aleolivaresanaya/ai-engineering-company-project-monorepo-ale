import type {
  Candidate,
  CandidatePayload,
  CandidatePatchPayload,
  CandidateNote,
  RecordsListResponse,
} from '@/types/candidate';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'https://playground.4geeks.com/tracker/api/v1';

interface FetchOptions extends RequestInit {
  headers?: Record<string, string>;
}

class TrackerApiError extends Error {
  constructor(
    public statusCode: number,
    public detail?: string
  ) {
    super(`API Error: ${statusCode}${detail ? ` - ${detail}` : ''}`);
    this.name = 'TrackerApiError';
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get('content-type');
  let data: unknown;

  if (contentType?.includes('application/json')) {
    data = await response.json();
  } else {
    await response.text();
    data = null;
  }

  if (!response.ok) {
    const detail = typeof data === 'object' && data !== null && 'detail' in data
      ? (data as Record<string, unknown>).detail
      : undefined;
    throw new TrackerApiError(response.status, typeof detail === 'string' ? detail : undefined);
  }

  return data as T;
}

async function request<T>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  return handleResponse<T>(response);
}

export const trackerApi = {
  async getRecords(params?: {
    status?: string;
    stage?: string;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<RecordsListResponse> {
    const searchParams = new URLSearchParams();

    if (params?.status) searchParams.append('status', params.status);
    if (params?.stage) searchParams.append('stage', params.stage);
    if (params?.search) searchParams.append('search', params.search);
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());

    const query = searchParams.toString();
    const endpoint = `/records${query ? `?${query}` : ''}`;

    return request<RecordsListResponse>(endpoint);
  },

  async getRecordById(id: string): Promise<Candidate> {
    return request<Candidate>(`/records/${id}`);
  },

  async createRecord(payload: CandidatePayload): Promise<Candidate> {
    return request<Candidate>('/records', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async updateRecord(id: string, payload: CandidatePayload): Promise<Candidate> {
    return request<Candidate>(`/records/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  async patchRecord(id: string, payload: CandidatePatchPayload): Promise<Candidate> {
    return request<Candidate>(`/records/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  async getRecordNotes(id: string): Promise<CandidateNote[]> {
    const response = await request<CandidateNote[] | { notes: CandidateNote[] } | { data: CandidateNote[] }>(
      `/records/${id}/notes`
    );

    // Handle different response formats from the API
    if (Array.isArray(response)) {
      return response;
    }
    if ('notes' in response) {
      return response.notes;
    }
    if ('data' in response) {
      return response.data;
    }

    return [];
  },

  async addRecordNote(id: string, content: string): Promise<CandidateNote> {
    return request<CandidateNote>(`/records/${id}/notes`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    });
  },

  async deleteRecordNote(id: string, noteId: string): Promise<void> {
    await request<void>(`/records/${id}/notes/${noteId}`, {
      method: 'DELETE',
    });
  },
};
