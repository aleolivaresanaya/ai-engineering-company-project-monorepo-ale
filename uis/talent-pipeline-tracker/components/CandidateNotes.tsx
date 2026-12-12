'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { trackerApi } from '@/services';
import type { CandidateNote, Candidate } from '@/types/candidate';

interface CandidateNotesProps {
  candidateId: string;
  onNotesCountChange?: (count: number) => void;
  onCandidateUpdate?: (updatedCandidate: Partial<Candidate>) => void;
}

type UIState = 'loading' | 'error' | 'success';

export function CandidateNotes({
  candidateId,
  onNotesCountChange,
  onCandidateUpdate,
}: CandidateNotesProps) {
  const [notes, setNotes] = useState<CandidateNote[]>([]);
  const [uiState, setUiState] = useState<UIState>('loading');
  const [error, setError] = useState<string | null>(null);

  const [noteContent, setNoteContent] = useState('');
  const [addingNote, setAddingNote] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [addSuccess, setAddSuccess] = useState<string | null>(null);

  const [deletingNoteId, setDeletingNoteId] = useState<string | null>(null);
  const [deleteSuccess, setDeleteSuccess] = useState<string | null>(null);

  // Track last loaded notes count to avoid redundant callbacks
  const lastNotesCountRef = useRef<number>(0);

  // Cargar notas al montar o cuando cambia candidateId
  useEffect(() => {
    const loadNotes = async () => {
      setUiState('loading');
      setError(null);

      try {
        const fetchedNotes = await trackerApi.getRecordNotes(candidateId);
        // Ordenar cronológicamente (más recientes primero)
        const sortedNotes = fetchedNotes.sort(
          (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
        setNotes(sortedNotes);
        setUiState('success');

        // Only call callback if count changed
        if (lastNotesCountRef.current !== sortedNotes.length) {
          lastNotesCountRef.current = sortedNotes.length;
          onNotesCountChange?.(sortedNotes.length);
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Error al cargar notas';
        setError(errorMessage);
        setUiState('error');
      }
    };

    loadNotes();
  }, [candidateId, onNotesCountChange]);

  const handleRetry = useCallback(async () => {
    setUiState('loading');
    setError(null);

    try {
      const fetchedNotes = await trackerApi.getRecordNotes(candidateId);
      const sortedNotes = fetchedNotes.sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      setNotes(sortedNotes);
      setUiState('success');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al cargar notas';
      setError(errorMessage);
      setUiState('error');
    }
  }, [candidateId]);

  const handleAddNote = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setAddError(null);
      setAddSuccess(null);

      if (!noteContent.trim()) {
        setAddError('La nota no puede estar vacía');
        return;
      }

      setAddingNote(true);

      try {
        const newNote = await trackerApi.addRecordNote(candidateId, noteContent.trim());
        // Agregar al inicio de la lista (más reciente)
        const updatedNotes = [newNote, ...notes];
        setNotes(updatedNotes);
        setNoteContent('');
        setAddSuccess('Nota agregada correctamente');

        // Update count only if changed
        if (lastNotesCountRef.current !== updatedNotes.length) {
          lastNotesCountRef.current = updatedNotes.length;
          onNotesCountChange?.(updatedNotes.length);
          onCandidateUpdate?.({ notes_count: updatedNotes.length });
        }

        // Hide success message after 3 seconds
        setTimeout(() => setAddSuccess(null), 3000);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Error al agregar nota';
        setAddError(errorMessage);
      } finally {
        setAddingNote(false);
      }
    },
    [candidateId, notes, noteContent, onNotesCountChange, onCandidateUpdate]
  );

  const handleDeleteNote = useCallback(
    async (noteId: string) => {
      if (!confirm('¿Estás seguro de que deseas eliminar esta nota?')) {
        return;
      }

      setDeletingNoteId(noteId);
      setDeleteSuccess(null);

      try {
        await trackerApi.deleteRecordNote(candidateId, noteId);
        const updatedNotes = notes.filter((note) => note.id !== noteId);
        setNotes(updatedNotes);
        setDeleteSuccess('Nota eliminada correctamente');

        // Update count only if changed
        if (lastNotesCountRef.current !== updatedNotes.length) {
          lastNotesCountRef.current = updatedNotes.length;
          onNotesCountChange?.(updatedNotes.length);
          onCandidateUpdate?.({ notes_count: updatedNotes.length });
        }

        // Hide success message after 3 seconds
        setTimeout(() => setDeleteSuccess(null), 3000);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Error al eliminar nota';
        setError(errorMessage);
        setTimeout(() => setError(null), 5000);
      } finally {
        setDeletingNoteId(null);
      }
    },
    [candidateId, notes, onNotesCountChange, onCandidateUpdate]
  );

  const handleRetryLoadNotes = useCallback(async () => {
    setUiState('loading');
    setError(null);

    try {
      const fetchedNotes = await trackerApi.getRecordNotes(candidateId);
      const sortedNotes = fetchedNotes.sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      setNotes(sortedNotes);
      setUiState('success');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al cargar notas';
      setError(errorMessage);
      setUiState('error');
    }
  }, [candidateId]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="bg-white rounded-lg shadow p-6 space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Notas Internas</h3>

        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            <p className="text-sm">{error}</p>
            <button
              onClick={handleRetryLoadNotes}
              className="text-sm font-medium underline mt-2 hover:no-underline"
            >
              Reintentar
            </button>
          </div>
        )}

        {deleteSuccess && (
          <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
            <p className="text-sm">✓ {deleteSuccess}</p>
          </div>
        )}

        {/* Formulario de agregar nota */}
        <form onSubmit={handleAddNote} className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
          {addError && (
            <div className="mb-3 bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded text-sm">
              {addError}
            </div>
          )}

          {addSuccess && (
            <div className="mb-3 bg-green-50 border border-green-200 text-green-700 px-3 py-2 rounded text-sm">
              ✓ {addSuccess}
            </div>
          )}

          <label htmlFor="note-input" className="block text-sm font-medium text-gray-700 mb-2">
            Agregar una nota
          </label>
          <textarea
            id="note-input"
            value={noteContent}
            onChange={(e) => {
              setNoteContent(e.target.value);
              if (addError) setAddError(null);
            }}
            placeholder="Escribe una nota interna sobre este candidato..."
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-amber-500 focus:border-amber-500 resize-none"
            rows={3}
            disabled={addingNote}
          />
          <button
            type="submit"
            disabled={addingNote}
            className="mt-3 px-4 py-2 bg-amber-600 text-white rounded-md hover:bg-amber-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
          >
            {addingNote ? (
              <>
                <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                Guardando...
              </>
            ) : (
              'Agregar nota'
            )}
          </button>
        </form>

        {/* Estado: Cargando */}
        {uiState === 'loading' && (
          <div className="flex justify-center py-8">
            <div className="animate-spin h-8 w-8 border-4 border-amber-600 border-t-transparent rounded-full"></div>
          </div>
        )}

        {/* Estado: Error */}
        {uiState === 'error' && (
          <div className="text-center py-8">
            <p className="text-gray-600 mb-3">Error al cargar las notas</p>
            <button
              onClick={handleRetry}
              className="px-4 py-2 bg-amber-600 text-white rounded-md hover:bg-amber-700 transition-colors"
            >
              Reintentar
            </button>
          </div>
        )}

        {/* Estado: Éxito - Sin notas */}
        {uiState === 'success' && notes.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <p>Aún no hay notas para este candidato</p>
          </div>
        )}

        {/* Estado: Éxito - Con notas */}
        {uiState === 'success' && notes.length > 0 && (
          <div className="space-y-3">
            {notes.map((note) => (
              <div
                key={note.id}
                className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex justify-between items-start gap-4 mb-2">
                  <time className="text-sm text-gray-500">{formatDate(note.created_at)}</time>
                  <button
                    onClick={() => handleDeleteNote(note.id)}
                    disabled={deletingNoteId === note.id}
                    className="text-red-600 hover:text-red-800 hover:underline text-sm disabled:text-gray-400 disabled:cursor-not-allowed transition-colors flex items-center gap-1"
                  >
                    {deletingNoteId === note.id ? (
                      <>
                        <div className="animate-spin h-3 w-3 border-2 border-red-600 border-t-transparent rounded-full"></div>
                        Eliminando...
                      </>
                    ) : (
                      'Eliminar'
                    )}
                  </button>
                </div>
                <p className="text-gray-700 whitespace-pre-wrap break-words">{note.content}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
