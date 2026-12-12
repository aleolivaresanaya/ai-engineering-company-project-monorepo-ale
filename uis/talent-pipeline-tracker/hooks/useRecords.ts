import { useState, useCallback } from 'react';
import { trackerApi } from '@/services/trackerApi';
import type {
  Candidate,
  CandidatePayload,
  CandidatePatchPayload,
  RecordsListResponse,
} from '@/types/candidate';

interface UseRecordsOptions {
  page?: number;
  limit?: number;
  status?: string;
  stage?: string;
  search?: string;
}

interface UseRecordsState {
  data: RecordsListResponse | null;
  loading: boolean;
  error: Error | null;
}

export function useRecords(options?: UseRecordsOptions) {
  const [state, setState] = useState<UseRecordsState>({
    data: null,
    loading: false,
    error: null,
  });

  const fetchRecords = useCallback(async (overrideOptions?: UseRecordsOptions) => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const result = await trackerApi.getRecords(overrideOptions || options);
      setState({ data: result, loading: false, error: null });
      return result;
    } catch (error) {
      const err = error instanceof Error ? error : new Error('Unknown error');
      setState({ data: null, loading: false, error: err });
      throw err;
    }
  }, [options]);

  return {
    ...state,
    fetchRecords,
  };
}

interface UseRecordState {
  data: Candidate | null;
  loading: boolean;
  error: Error | null;
}

export function useRecord(id?: string) {
  const [state, setState] = useState<UseRecordState>({
    data: null,
    loading: false,
    error: null,
  });

  const fetchRecord = useCallback(async (recordId: string) => {
    if (!recordId) return;
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const result = await trackerApi.getRecordById(recordId);
      setState({ data: result, loading: false, error: null });
      return result;
    } catch (error) {
      const err = error instanceof Error ? error : new Error('Unknown error');
      setState({ data: null, loading: false, error: err });
      throw err;
    }
  }, []);

  const createRecord = useCallback(async (payload: CandidatePayload) => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const result = await trackerApi.createRecord(payload);
      setState({ data: result, loading: false, error: null });
      return result;
    } catch (error) {
      const err = error instanceof Error ? error : new Error('Unknown error');
      setState({ data: null, loading: false, error: err });
      throw err;
    }
  }, []);

  const updateRecord = useCallback(async (recordId: string, payload: CandidatePayload) => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const result = await trackerApi.updateRecord(recordId, payload);
      setState({ data: result, loading: false, error: null });
      return result;
    } catch (error) {
      const err = error instanceof Error ? error : new Error('Unknown error');
      setState({ data: null, loading: false, error: err });
      throw err;
    }
  }, []);

  const patchRecord = useCallback(async (recordId: string, payload: CandidatePatchPayload) => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const result = await trackerApi.patchRecord(recordId, payload);
      setState({ data: result, loading: false, error: null });
      return result;
    } catch (error) {
      const err = error instanceof Error ? error : new Error('Unknown error');
      setState({ data: null, loading: false, error: err });
      throw err;
    }
  }, []);

  return {
    ...state,
    fetchRecord,
    createRecord,
    updateRecord,
    patchRecord,
  };
}
