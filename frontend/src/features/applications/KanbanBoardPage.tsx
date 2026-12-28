import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  X,
  Trash2,
  FolderOpen,
  Clock,
  MessageSquarePlus,
  MapPin,
  GripVertical,
} from 'lucide-react';
import {
  useApplications,
  useCreateApplication,
  useUpdateApplicationStatus,
  useDeleteApplication,
  useAddApplicationNote,
  type Application,
} from '../../lib/api/applications';
import { PageTransition, SkeletonBlock } from '../../components/ui/MotionPrimitives';
import { CompanyAvatar } from '../../components/ui/CompanyAvatar';

const COLUMNS: Array<{
  id: 'applied' | 'saved' | 'interviewing' | 'offer' | 'rejected';
  label: string;
  accent: string;
}> = [
  { id: 'applied', label: 'Applied', accent: '#38BDF8' },
  { id: 'saved', label: 'Under Review', accent: '#92939B' },
  { id: 'interviewing', label: 'Interview', accent: '#FF7043' },
  { id: 'offer', label: 'Selected', accent: '#22C55E' },
  { id: 'rejected', label: 'Rejected', accent: '#EF4444' },
];

export const KanbanBoardPage: React.FC = () => {
  const { data: appData, isLoading } = useApplications();
  const createMutation = useCreateApplication();
  const updateStatusMutation = useUpdateApplicationStatus();
  const deleteMutation = useDeleteApplication();
  const addNoteMutation = useAddApplicationNote();

  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [pendingDeleteApp, setPendingDeleteApp] = useState<Application | null>(null);
  const [mobileStage, setMobileStage] = useState<
    'applied' | 'saved' | 'interviewing' | 'offer' | 'rejected'
  >('applied');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [noteInput, setNoteInput] = useState('');
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<string | null>(null);

  const [newCompany, setNewCompany] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newLocation, setNewLocation] = useState('Remote');
  const [newStage, setNewStage] = useState<'applied' | 'saved' | 'interviewing' | 'offer'>('applied');

  const applications = appData?.data || [];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompany.trim() || !newRole.trim()) return;

    await createMutation.mutateAsync({
      company: newCompany.trim(),
      jobTitle: newRole.trim(),
      location: newLocation.trim() || 'Remote',
      status: newStage,
    });

    setNewCompany('');
    setNewRole('');
    setNewLocation('Remote');
    setNewStage('applied');
    setIsAddModalOpen(false);
  };

  const handleStatusChange = async (appId: string, targetStatus: string) => {
    await updateStatusMutation.mutateAsync({ id: appId, status: targetStatus });
    if (selectedApp && selectedApp._id === appId) {
      setSelectedApp({ ...selectedApp, status: targetStatus as Application['status'] });
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp || !noteInput.trim()) return;
    const content = noteInput.trim();
    await addNoteMutation.mutateAsync({ id: selectedApp._id, content });
    setSelectedApp({
      ...selectedApp,
      notes: [
        ...(selectedApp.notes || []),
        { content, createdAt: new Date().toISOString() },
      ],
    });
    setNoteInput('');
  };

  const handleConfirmDelete = async () => {
    if (!pendingDeleteApp) return;
    const appId = pendingDeleteApp._id;
    await deleteMutation.mutateAsync(appId);
    setPendingDeleteApp(null);
    if (selectedApp?._id === appId) {
      setSelectedApp(null);
    }
  };

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--primary)]">
            Pipeline
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text-main)]">
            My Applications
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Track every application across Applied, Under Review, Interview, Selected, and Rejected.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-md bg-[var(--primary)] px-3.5 py-2 text-xs font-semibold text-[var(--primary-fg)] transition-colors hover:bg-[var(--primary-hover)]"
        >
          <Plus size={14} />
          <span>Add Application</span>
        </button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:grid-cols-5">
          <SkeletonBlock className="h-64" />
          <SkeletonBlock className="h-64" />
          <SkeletonBlock className="h-64" />
          <SkeletonBlock className="h-64" />
          <SkeletonBlock className="h-64" />
        </div>
      ) : applications.length === 0 ? (
        <div className="card-surface flex flex-col items-center justify-center border-dashed py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] text-[var(--primary)]">
            <FolderOpen size={22} />
          </div>
          <h2 className="mt-4 text-base font-semibold text-[var(--text-main)]">
            No applications tracked yet
          </h2>
          <p className="mt-1 max-w-sm text-xs text-[var(--text-muted)]">
            Your pipeline is clean. Add an application manually or apply directly from Find Jobs.
          </p>
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="mt-5 inline-flex items-center gap-1.5 rounded-md bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-[var(--primary-fg)]"
          >
            <Plus size={14} />
            <span>Add First Application</span>
          </button>
        </div>
      ) : (
        <>
          {/* Mobile Stage Selector Tabs */}
          <div className="flex gap-1.5 overflow-x-auto pb-1 md:hidden">
            {COLUMNS.map((col) => {
              const count = applications.filter((a) => a.status === col.id).length;
              const active = mobileStage === col.id;
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => setMobileStage(col.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'border-[var(--primary)] bg-[var(--primary-light)] text-[var(--primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)]'
                  }`}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: col.accent }}
                  />
                  <span>{col.label}</span>
                  <span className="font-mono text-[10px] opacity-80">{count}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-4 overflow-x-auto pb-2 md:grid-cols-3 xl:grid-cols-5">
            {COLUMNS.map((col) => {
              const colApps = applications.filter((a) => a.status === col.id);
              const isDropTarget = dragOverCol === col.id;
              const hiddenOnMobile = mobileStage !== col.id;
              return (
                <div
                  key={col.id}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (dragOverCol !== col.id) setDragOverCol(col.id);
                  }}
                  onDragLeave={() => {
                    if (dragOverCol === col.id) setDragOverCol(null);
                  }}
                  onDrop={async (e) => {
                    e.preventDefault();
                    setDragOverCol(null);
                    const appId = e.dataTransfer.getData('text/plain') || draggingId;
                    setDraggingId(null);
                    if (appId) {
                      const current = applications.find((a) => a._id === appId);
                      if (current && current.status !== col.id) {
                        await handleStatusChange(appId, col.id);
                      }
                    }
                  }}
                  className={`${
                    hiddenOnMobile ? 'hidden md:flex' : 'flex'
                  } min-w-0 flex-col rounded-xl border p-3.5 transition-colors md:min-w-[240px] ${
                    isDropTarget
                      ? 'border-[var(--primary)] bg-[var(--primary-light)]/40'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                  }`}
                >
                <div className="mb-3 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: col.accent }}
                    />
                    <span className="text-xs font-semibold text-[var(--text-main)]">
                      {col.label}
                    </span>
                  </div>
                  <span className="rounded bg-[var(--bg-app)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--text-muted)]">
                    {colApps.length}
                  </span>
                </div>

                <div className="flex-1 space-y-2.5">
                  {colApps.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-[var(--border-subtle)] py-6 text-center text-[11px] text-[var(--text-subtle)]">
                      Drop card here
                    </div>
                  ) : (
                    colApps.map((app) => (
                      <motion.div
                        layout
                        key={app._id}
                        draggable
                        onDragStart={(e: any) => {
                          setDraggingId(app._id);
                          e.dataTransfer?.setData('text/plain', app._id);
                        }}
                        onDragEnd={() => {
                          setDraggingId(null);
                          setDragOverCol(null);
                        }}
                        whileHover={{ y: -1 }}
                        onClick={() => setSelectedApp(app)}
                        className={`cursor-pointer rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-card)] p-3.5 transition-colors hover:border-[var(--border-strong)] ${
                          draggingId === app._id ? 'opacity-50' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <CompanyAvatar company={app.company} size="sm" />
                            <div className="min-w-0">
                              <div className="truncate text-xs font-semibold text-[var(--text-main)]">
                                {app.jobTitle}
                              </div>
                              <div className="truncate text-[11px] text-[var(--text-muted)]">
                                {app.company}
                              </div>
                            </div>
                          </div>
                          <GripVertical size={13} className="shrink-0 text-[var(--text-subtle)]" />
                        </div>

                        {app.location && (
                          <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] text-[var(--text-subtle)]">
                            <span className="inline-flex min-w-0 items-center gap-1">
                              <MapPin size={11} className="shrink-0" />
                              <span className="truncate">{app.location}</span>
                            </span>
                            {app.createdAt && (
                              <span className="shrink-0 font-mono text-[10px]">
                                {new Date(app.createdAt).toLocaleDateString(undefined, {
                                  month: 'short',
                                  day: 'numeric',
                                })}
                              </span>
                            )}
                          </div>
                        )}

                        <div
                          className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <select
                            value={app.status}
                            onChange={(e) => handleStatusChange(app._id, e.target.value)}
                            aria-label="Change stage"
                            className="rounded border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2 py-1 text-[11px] text-[var(--text-main)] outline-none focus:border-[var(--primary)]"
                          >
                            {COLUMNS.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.label}
                              </option>
                            ))}
                          </select>

                          <button
                            type="button"
                            onClick={() => setPendingDeleteApp(app)}
                            aria-label="Delete application"
                            className="rounded p-1 text-[var(--text-subtle)] hover:text-[var(--danger)]"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
        </>
      )}

      {/* Application Detail Drawer / Modal */}
      <AnimatePresence>
        {selectedApp && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setSelectedApp(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 px-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-card)] p-6 shadow-2xl"
            >
            <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
              <div className="flex items-center gap-3">
                <CompanyAvatar company={selectedApp.company} />
                <div>
                  <h2 className="text-base font-semibold text-[var(--text-main)]">
                    {selectedApp.jobTitle}
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    {selectedApp.company} · {selectedApp.location || 'Remote'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-main)]"
              >
                <X size={16} />
              </button>
            </div>

            <div className="mt-4 space-y-5">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-muted)]">
                  Pipeline Stage
                </label>
                <select
                  value={selectedApp.status}
                  onChange={(e) => handleStatusChange(selectedApp._id, e.target.value)}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-2 text-xs text-[var(--text-main)] outline-none focus:border-[var(--primary)]"
                >
                  {COLUMNS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
                  <Clock size={13} />
                  <span>Notes ({selectedApp.notes?.length || 0})</span>
                </div>
                <div className="max-h-40 space-y-2 overflow-y-auto">
                  {selectedApp.notes && selectedApp.notes.length > 0 ? (
                    selectedApp.notes.map((n, i) => (
                      <div
                        key={i}
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] p-3 text-xs text-[var(--text-main)]"
                      >
                        {n.content}
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-[var(--text-subtle)]">No notes added yet.</p>
                  )}
                </div>

                <form onSubmit={handleAddNote} className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder="Add interview note or follow-up reminder..."
                    className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-2 text-xs text-[var(--text-main)] outline-none focus:border-[var(--primary)]"
                  />
                  <button
                    type="submit"
                    disabled={addNoteMutation.isPending}
                    className="inline-flex items-center gap-1 rounded-lg bg-[var(--primary)] px-3 py-2 text-xs font-semibold text-[var(--primary-fg)]"
                  >
                    <MessageSquarePlus size={13} />
                    <span>Add</span>
                  </button>
                </form>
              </div>

              {selectedApp.timeline && selectedApp.timeline.length > 0 && (
                <div>
                  <div className="mb-2 text-xs font-medium text-[var(--text-muted)]">
                    Lifecycle Timeline
                  </div>
                  <div className="relative space-y-2.5 pl-4 before:absolute before:top-1.5 before:bottom-1.5 before:left-[5px] before:w-px before:bg-[var(--border-subtle)]">
                    {selectedApp.timeline.map((ev, idx) => (
                      <div key={idx} className="relative flex items-center justify-between text-xs">
                        <span className="absolute -left-[15px] h-2 w-2 rounded-full bg-[var(--primary)]" />
                        <span className="font-medium capitalize text-[var(--text-main)]">
                          {ev.status === 'saved' ? 'Under Review' : ev.status}
                        </span>
                        <span className="font-mono text-[10px] text-[var(--text-subtle)]">
                          {new Date(ev.date).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedApp.tailoredBullets && selectedApp.tailoredBullets.length > 0 && (
                <div>
                  <div className="mb-1.5 text-xs font-medium text-[var(--text-muted)]">
                    Tailored Resume Bullets
                  </div>
                  <ul className="max-h-36 space-y-1.5 overflow-y-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] p-3 text-xs text-[var(--text-main)]">
                    {selectedApp.tailoredBullets.map((b, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--primary)]" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {selectedApp.coverLetter && (
                <div>
                  <div className="mb-1.5 text-xs font-medium text-[var(--text-muted)]">
                    Attached Cover Letter
                  </div>
                  <div className="max-h-36 overflow-y-auto whitespace-pre-line rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] p-3 text-xs text-[var(--text-muted)]">
                    {selectedApp.coverLetter}
                  </div>
                </div>
              )}
            </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Application Confirmation Modal */}
      <AnimatePresence>
        {pendingDeleteApp && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setPendingDeleteApp(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 px-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-card)] p-6 shadow-2xl"
            >
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                Delete Application?
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
                Remove{' '}
                <span className="font-semibold text-[var(--text-main)]">
                  {pendingDeleteApp.jobTitle}
                </span>{' '}
                at{' '}
                <span className="font-semibold text-[var(--text-main)]">
                  {pendingDeleteApp.company}
                </span>{' '}
                from your tracker? This action cannot be undone.
              </p>
              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPendingDeleteApp(null)}
                  className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-main)]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deleteMutation.isPending}
                  onClick={handleConfirmDelete}
                  className="rounded-md bg-[var(--danger)] px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Application Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setIsAddModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 px-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-card)] p-6 shadow-2xl"
            >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <h2 className="text-base font-semibold text-[var(--text-main)]">Add Application</h2>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-main)]"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreate} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--text-main)]">
                  Company
                </label>
                <input
                  type="text"
                  required
                  value={newCompany}
                  onChange={(e) => setNewCompany(e.target.value)}
                  placeholder="e.g. Linear"
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-2 text-sm text-[var(--text-main)] outline-none focus:border-[var(--primary)]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--text-main)]">
                  Role Title
                </label>
                <input
                  type="text"
                  required
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  placeholder="e.g. Senior Frontend Engineer"
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-2 text-sm text-[var(--text-main)] outline-none focus:border-[var(--primary)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-main)]">
                    Location
                  </label>
                  <input
                    type="text"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder="Remote"
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-2 text-sm text-[var(--text-main)] outline-none focus:border-[var(--primary)]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-main)]">
                    Stage
                  </label>
                  <select
                    value={newStage}
                    onChange={(e) => setNewStage(e.target.value as typeof newStage)}
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-2 text-sm text-[var(--text-main)] outline-none focus:border-[var(--primary)]"
                  >
                    <option value="applied">Applied</option>
                    <option value="saved">Under Review</option>
                    <option value="interviewing">Interview</option>
                    <option value="offer">Selected</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--text-main)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="rounded-md bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-[var(--primary-fg)]"
                >
                  {createMutation.isPending ? 'Saving...' : 'Save Application'}
                </button>
              </div>
            </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
};
