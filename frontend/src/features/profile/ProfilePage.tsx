import React, { useState } from 'react';
import { CheckCircle2, Save, UserCircle } from 'lucide-react';
import { useAuth } from '../../auth/AuthProvider';
import { useUpdateProfile } from '../../lib/api/profile';
import { PageTransition } from '../../components/ui/MotionPrimitives';

export const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  const updateProfile = useUpdateProfile();

  const [name, setName] = useState(user?.name || '');
  const [role, setRole] = useState<'student' | 'switcher' | 'freelancer'>(
    user?.role === 'switcher' || user?.role === 'freelancer' ? user.role : 'student'
  );
  const [targetRolesInput, setTargetRolesInput] = useState((user?.targetRoles || []).join(', '));
  const [targetLocationsInput, setTargetLocationsInput] = useState(
    (user?.targetLocations || []).join(', ')
  );
  const [skillsInput, setSkillsInput] = useState((user?.skills || []).join(', '));
  const [preferredComp, setPreferredComp] = useState(user?.preferredComp || '');
  const [savedBanner, setSavedBanner] = useState(false);

  const parseCsv = (val: string) =>
    val
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile.mutateAsync({
      name: name.trim(),
      role,
      targetRoles: parseCsv(targetRolesInput),
      targetLocations: parseCsv(targetLocationsInput),
      skills: parseCsv(skillsInput),
      preferredComp: preferredComp.trim() || undefined,
    });
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3000);
  };

  return (
    <PageTransition className="space-y-6">
      <div className="border-b border-[var(--border-subtle)] pb-5">
        <p className="font-mono text-xs uppercase tracking-widest text-[var(--primary)]">
          Candidate Identity
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text-main)]">
          Profile
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Keep your target roles, preferred locations, and verified skills up to date for accurate job matching.
        </p>
      </div>

      {savedBanner && (
        <div className="flex items-center gap-2 rounded-lg border border-[var(--success)]/40 bg-[var(--success-light)] px-4 py-2.5 text-xs font-medium text-[var(--success)]">
          <CheckCircle2 size={15} />
          <span>Profile updated successfully.</span>
        </div>
      )}

      <form onSubmit={handleSave} className="card-surface max-w-3xl space-y-5 p-6">
        <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--primary)]/35 bg-[var(--primary-light)] text-[var(--primary)]">
            <UserCircle size={22} />
          </div>
          <div>
            <div className="text-sm font-semibold text-[var(--text-main)]">{user?.email}</div>
            <div className="text-xs text-[var(--text-muted)]">Account ID: {user?._id}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-main)]">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-2 text-sm text-[var(--text-main)] outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-main)]">
              Career Track
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as typeof role)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-2 text-sm text-[var(--text-main)] outline-none focus:border-[var(--primary)]"
            >
              <option value="student">Student / New Grad</option>
              <option value="switcher">Career Switcher</option>
              <option value="freelancer">Freelancer / Consultant</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--text-main)]">
            Target Roles (comma-separated)
          </label>
          <input
            type="text"
            value={targetRolesInput}
            onChange={(e) => setTargetRolesInput(e.target.value)}
            placeholder="e.g. Full Stack Engineer, Frontend Developer"
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-2 text-sm text-[var(--text-main)] outline-none focus:border-[var(--primary)]"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-main)]">
              Preferred Locations (comma-separated)
            </label>
            <input
              type="text"
              value={targetLocationsInput}
              onChange={(e) => setTargetLocationsInput(e.target.value)}
              placeholder="e.g. Remote, San Francisco, New York"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-2 text-sm text-[var(--text-main)] outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-main)]">
              Preferred Compensation
            </label>
            <input
              type="text"
              value={preferredComp}
              onChange={(e) => setPreferredComp(e.target.value)}
              placeholder="e.g. $120,000 - $150,000"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-2 text-sm text-[var(--text-main)] outline-none focus:border-[var(--primary)]"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--text-main)]">
            Skills (comma-separated)
          </label>
          <textarea
            rows={3}
            value={skillsInput}
            onChange={(e) => setSkillsInput(e.target.value)}
            placeholder="e.g. TypeScript, React, Node.js, PostgreSQL, Docker"
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-2 text-sm text-[var(--text-main)] outline-none focus:border-[var(--primary)]"
          />
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={updateProfile.isPending}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-[var(--primary-fg)] transition-colors hover:bg-[var(--primary-hover)] disabled:opacity-60"
          >
            <Save size={14} />
            <span>{updateProfile.isPending ? 'Saving...' : 'Save Profile'}</span>
          </button>
        </div>
      </form>
    </PageTransition>
  );
};
