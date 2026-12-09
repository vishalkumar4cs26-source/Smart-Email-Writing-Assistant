import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { Loader2, Mail } from 'lucide-react';
import { motion } from 'motion/react';
import { AuthScreen } from './components/AuthScreen';
import { ConfirmDialog } from './components/ConfirmDialog';
import { SettingsModal } from './components/SettingsModal';
import { Sidebar } from './components/Sidebar';
import { ToastContainer } from './components/ToastContainer';
import { TopBar } from './components/TopBar';
import { auth, googleProvider } from './lib/firebase';
import { AboutPage } from './pages/AboutPage';
import { ComposePage } from './pages/ComposePage';
import { DashboardPage } from './pages/DashboardPage';
import { DraftEditorPage } from './pages/DraftEditorPage';
import { SavedDraftsPage } from './pages/SavedDraftsPage';
import { WritingTipsPage } from './pages/WritingTipsPage';
import {
  createDraft,
  deleteDraft,
  generateEmailDraft,
  listDrafts,
  updateDraft,
} from './services/apiClient';
import {
  loadProfileFromStorage,
  resetDemoDraftsInStorage,
  saveProfileToStorage,
} from './services/draftStorage';
import {
  createFirestoreDraft,
  deleteFirestoreDraft,
  fetchFirestoreDrafts,
  fetchFirestoreProfile,
  saveFirestoreProfile,
  seedSampleDraftsToFirestore,
  updateFirestoreDraft,
} from './services/firestoreService';
import {
  ActivityNotification,
  AuthSession,
  ComposeFormInput,
  EmailDraft,
  EmailLength,
  PageId,
  RecipientRole,
  StudentProfile,
  ToastMessage,
  WritingTone,
} from './types/email';
import { copyTextToClipboard, formatEmailForClipboard } from './utils/clipboard';

const EMPTY_COMPOSE_FORM: ComposeFormInput = {
  recipient_role: '',
  purpose: '',
  tone: '',
  key_points: '',
  length: 'Medium',
};

const GUEST_MODE_STORAGE_KEY = 'smart_email_assistant_guest_mode_v1';

function extractFriendlyErrorMessage(error: unknown, fallback: string): string {
  if (!(error instanceof Error)) return fallback;
  const raw = error.message;
  if (raw.includes('auth/unauthorized-domain')) {
    const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
    return `Google Sign-In is not yet authorized for "${host}". Add "${host}" in Firebase Console → Authentication → Settings → Authorized domains, or continue in Guest Demo Mode.`;
  }
  if (raw.includes('auth/popup-closed-by-user')) {
    return 'Google sign-in window was closed before finishing. Please try again.';
  }
  if (raw.includes('auth/cancelled-popup-request')) {
    return 'A previous sign-in request was cancelled. Please click Continue with Google once more.';
  }
  if (raw.includes('auth/popup-blocked')) {
    return 'Your browser blocked the sign-in popup. Please allow popups for this site and try again.';
  }
  if (raw.includes('auth/network-request-failed')) {
    return 'Network error while signing in. Please check your internet connection.';
  }
  if (raw.toLowerCase().includes('quota')) {
    return 'Database daily quota was exceeded. Quota resets at midnight Pacific time.';
  }
  try {
    const parsed = JSON.parse(raw) as { error?: string };
    if (parsed?.error) {
      if (parsed.error.toLowerCase().includes('permission')) {
        return 'Permission denied while accessing your cloud drafts. Please sign in again.';
      }
      if (parsed.error.toLowerCase().includes('quota')) {
        return 'Database daily quota was exceeded. Quota resets at midnight Pacific time.';
      }
    }
  } catch {
    // Plain error message
  }
  return fallback;
}

export default function App() {
  // Auth readiness & session state
  const [authReady, setAuthReady] = useState(false);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Navigation & layout state
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // User profile & drafts state
  const [profile, setProfile] = useState<StudentProfile>(() => loadProfileFromStorage());
  const [drafts, setDrafts] = useState<EmailDraft[]>([]);
  const [globalSearch, setGlobalSearch] = useState('');
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Compose & Active Editor state
  const [composeForm, setComposeForm] = useState<ComposeFormInput>({
    ...EMPTY_COMPOSE_FORM,
    length: loadProfileFromStorage().defaultLength,
  });
  const [composeKey, setComposeKey] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [regenerationCount, setRegenerationCount] = useState(0);
  const [draftVersion, setDraftVersion] = useState(1);

  const [activeDraft, setActiveDraft] = useState<EmailDraft | null>(null);
  const [activeDraftIsPersisted, setActiveDraftIsPersisted] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [hasManualEdits, setHasManualEdits] = useState(false);

  // Unsaved navigation guard
  const [pendingNavPage, setPendingNavPage] = useState<PageId | null>(null);

  // Toasts & Activity log
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [notifications, setNotifications] = useState<ActivityNotification[]>([
    {
      id: 'notif-welcome',
      title: 'Welcome to Smart Email Assistant',
      description: 'Draft tailored Moderate, Medium, or Large emails with full control.',
      timestamp: new Date().toISOString(),
      read: false,
    },
  ]);

  const addToast = useCallback(
    (type: ToastMessage['type'], title: string, description?: string) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, type, title, description }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 4200);
    },
    []
  );

  const addActivity = useCallback((title: string, description: string) => {
    setNotifications((prev) => [
      {
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title,
        description,
        timestamp: new Date().toISOString(),
        read: false,
      },
      ...prev.slice(0, 9),
    ]);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Firebase Auth Readiness Gate
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        try {
          window.sessionStorage.removeItem(GUEST_MODE_STORAGE_KEY);
        } catch {
          // Ignore storage errors
        }
        setSession({
          mode: 'firebase',
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName || 'Student User',
          photoURL: firebaseUser.photoURL,
          emailVerified: firebaseUser.emailVerified,
        });
      } else {
        let guestEnabled = false;
        try {
          guestEnabled = window.sessionStorage.getItem(GUEST_MODE_STORAGE_KEY) === 'true';
        } catch {
          guestEnabled = false;
        }
        if (guestEnabled) {
          const localProfile = loadProfileFromStorage();
          setSession({
            mode: 'guest',
            uid: 'demo-student',
            email: null,
            displayName: localProfile.name,
            photoURL: null,
            emailVerified: false,
          });
        } else {
          setSession(null);
        }
      }
      setAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  // Load drafts & profile strictly after auth is ready and session is established
  useEffect(() => {
    if (!authReady || !session) return;

    let cancelled = false;

    const loadWorkspaceData = async () => {
      if (session.mode === 'firebase') {
        try {
          const [cloudProfile, cloudDrafts] = await Promise.all([
            fetchFirestoreProfile(session.uid, session.displayName),
            fetchFirestoreDrafts(session.uid),
          ]);
          if (cancelled) return;
          setProfile(cloudProfile);
          setDrafts(cloudDrafts);
          setComposeForm((prev) => ({
            ...prev,
            length: prev.purpose ? prev.length : cloudProfile.defaultLength,
          }));
        } catch (error) {
          if (cancelled) return;
          addToast(
            'error',
            'Could not load cloud workspace',
            extractFriendlyErrorMessage(
              error,
              'Please refresh or try signing in again.'
            )
          );
        }
      } else {
        const localProfile = loadProfileFromStorage();
        const { drafts: localDrafts, warning } = listDrafts();
        if (cancelled) return;
        setProfile(localProfile);
        setDrafts(localDrafts);
        setComposeForm((prev) => ({
          ...prev,
          length: prev.purpose ? prev.length : localProfile.defaultLength,
        }));
        if (warning) {
          addToast('info', 'Local storage notice', warning);
        }
      }
    };

    void loadWorkspaceData();
    return () => {
      cancelled = true;
    };
  }, [authReady, session, addToast]);

  const handleGoogleSignIn = async () => {
    if (isSigningIn) return;
    setIsSigningIn(true);
    setAuthError(null);
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      const userName = credential.user.displayName || 'Student';
      addToast(
        'success',
        `Welcome, ${userName}`,
        'Signed in with Google. Your drafts sync privately.'
      );
      addActivity('Signed in with Google', credential.user.email || userName);
    } catch (error) {
      const friendly = extractFriendlyErrorMessage(
        error,
        'Unable to sign in with Google right now. Please try again.'
      );
      setAuthError(friendly);
      addToast('error', 'Sign-in notice', friendly);
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleContinueAsGuest = () => {
    setAuthError(null);
    try {
      window.sessionStorage.setItem(GUEST_MODE_STORAGE_KEY, 'true');
    } catch {
      // Ignore storage errors
    }
    const localProfile = loadProfileFromStorage();
    setSession({
      mode: 'guest',
      uid: 'demo-student',
      email: null,
      displayName: localProfile.name,
      photoURL: null,
      emailVerified: false,
    });
    addToast(
      'info',
      'Guest Demo Mode active',
      'Drafts are saved in your browser. Sign in with Google anytime to sync.'
    );
  };

  const handleSignOut = async () => {
    try {
      if (session?.mode === 'firebase') {
        await signOut(auth);
      }
      try {
        window.sessionStorage.removeItem(GUEST_MODE_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
      setSession(null);
      setActiveDraft(null);
      setActiveDraftIsPersisted(false);
      setHasUnsavedChanges(false);
      setHasManualEdits(false);
      setActivePage('dashboard');
      addToast('info', 'Signed out', 'You have been signed out safely.');
    } catch {
      addToast('error', 'Sign out failed', 'Please try signing out again.');
    }
  };

  const handleNavigate = useCallback(
    (page: PageId) => {
      if (page === activePage) return;
      if (activePage === 'editor' && hasUnsavedChanges) {
        setPendingNavPage(page);
        return;
      }
      setActivePage(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activePage, hasUnsavedChanges]
  );

  const handleSelectQuickTemplate = (template: ComposeFormInput) => {
    setComposeForm(template);
    setComposeKey((k) => k + 1);
    setActivePage('compose');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const confirmPendingNavigation = () => {
    if (!pendingNavPage) return;
    const next = pendingNavPage;
    setPendingNavPage(null);
    setHasUnsavedChanges(false);
    setHasManualEdits(false);
    setActivePage(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Generate draft from Compose form
  const handleGenerateDraft = async (values: ComposeFormInput) => {
    if (isGenerating || !session) return;
    if (!values.recipient_role || !values.tone || !values.purpose.trim()) {
      addToast('error', 'Missing required fields', 'Please fill in all required fields.');
      return;
    }

    setIsGenerating(true);
    setComposeForm(values);

    try {
      const initialVariation = Math.floor(Math.random() * 5);
      const result = await generateEmailDraft({
        recipient_role: values.recipient_role as RecipientRole,
        purpose: values.purpose.trim(),
        tone: values.tone as WritingTone,
        key_points: values.key_points.trim(),
        length: values.length,
        signatureName: profile.signatureName,
        department: profile.department,
        variation: initialVariation,
      });

      const nowIso = new Date().toISOString();
      const freshDraft: EmailDraft = {
        id: `unsaved_${Date.now()}`,
        owner_id: session.uid,
        recipient_role: values.recipient_role as RecipientRole,
        purpose: values.purpose.trim(),
        tone: values.tone as WritingTone,
        key_points: values.key_points.trim(),
        length: values.length,
        subject: result.subject,
        body: result.body,
        created_at: nowIso,
        updated_at: nowIso,
      };

      setRegenerationCount(result.variationUsed);
      setDraftVersion(1);
      setActiveDraft(freshDraft);
      setActiveDraftIsPersisted(false);
      setHasUnsavedChanges(true);
      setHasManualEdits(false);
      setActivePage('editor');
      window.scrollTo({ top: 0, behavior: 'smooth' });

      addToast(
        'success',
        `${values.length} draft generated`,
        'Review, resize, regenerate, or personalize your email before saving or copying.'
      );
      addActivity(
        'Generated new draft',
        `${values.length} draft for ${values.recipient_role} (${values.tone} tone)`
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Could not generate a draft right now. Please try again.';
      addToast('error', 'Draft generation failed', message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleResetComposeForm = () => {
    setComposeForm({
      ...EMPTY_COMPOSE_FORM,
      length: profile.defaultLength,
    });
    addToast('info', 'Form cleared', 'All compose inputs have been reset.');
  };

  const handleOpenSavedDraft = (draft: EmailDraft) => {
    setActiveDraft({ ...draft });
    setActiveDraftIsPersisted(true);
    setHasUnsavedChanges(false);
    setHasManualEdits(false);
    setRegenerationCount(0);
    setDraftVersion(1);
    setComposeForm({
      recipient_role: draft.recipient_role,
      purpose: draft.purpose,
      tone: draft.tone,
      key_points: draft.key_points,
      length: draft.length,
    });
    setComposeKey((k) => k + 1);
    setActivePage('editor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Save draft to Firestore (when signed in) or localStorage (Guest Mode)
  const handleSaveActiveDraft = async () => {
    if (!activeDraft || !session || isSavingDraft) return;
    if (!activeDraft.subject.trim() && !activeDraft.body.trim()) {
      addToast(
        'error',
        'Cannot save empty draft',
        'Add a subject or message body before saving.'
      );
      return;
    }

    setIsSavingDraft(true);
    const cleanSubject = activeDraft.subject.trim() || 'Untitled Draft';

    try {
      if (session.mode === 'firebase') {
        if (activeDraftIsPersisted) {
          const updated = await updateFirestoreDraft(
            session.uid,
            activeDraft.id,
            {
              recipient_role: activeDraft.recipient_role,
              purpose: activeDraft.purpose,
              tone: activeDraft.tone,
              key_points: activeDraft.key_points,
              length: activeDraft.length,
              subject: cleanSubject,
              body: activeDraft.body,
            },
            activeDraft.created_at
          );
          setActiveDraft(updated);
          setDrafts((prev) =>
            [updated, ...prev.filter((d) => d.id !== updated.id)].sort(
              (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
            )
          );
          setHasUnsavedChanges(false);
          setHasManualEdits(false);
          addToast('success', 'Draft updated', 'Saved securely to your Google account.');
          addActivity('Updated cloud draft', updated.subject);
        } else {
          const created = await createFirestoreDraft(session.uid, {
            recipient_role: activeDraft.recipient_role,
            purpose: activeDraft.purpose,
            tone: activeDraft.tone,
            key_points: activeDraft.key_points,
            length: activeDraft.length,
            subject: cleanSubject,
            body: activeDraft.body,
          });
          setActiveDraft(created);
          setActiveDraftIsPersisted(true);
          setDrafts((prev) => [created, ...prev]);
          setHasUnsavedChanges(false);
          setHasManualEdits(false);
          addToast('success', 'Draft saved to cloud', 'Available across your sessions.');
          addActivity('Saved cloud draft', created.subject);
        }
      } else {
        if (activeDraftIsPersisted) {
          const updated = updateDraft(activeDraft.id, {
            subject: cleanSubject,
            body: activeDraft.body,
            recipient_role: activeDraft.recipient_role,
            purpose: activeDraft.purpose,
            tone: activeDraft.tone,
            key_points: activeDraft.key_points,
            length: activeDraft.length,
          });
          setActiveDraft(updated);
          setDrafts(listDrafts().drafts);
          setHasUnsavedChanges(false);
          setHasManualEdits(false);
          addToast('success', 'Draft updated', 'Your changes have been saved locally.');
          addActivity('Updated saved draft', updated.subject);
        } else {
          const saved = createDraft({
            owner_id: session.uid,
            recipient_role: activeDraft.recipient_role,
            purpose: activeDraft.purpose,
            tone: activeDraft.tone,
            key_points: activeDraft.key_points,
            length: activeDraft.length,
            subject: cleanSubject,
            body: activeDraft.body,
          });
          setActiveDraft(saved);
          setActiveDraftIsPersisted(true);
          setDrafts(listDrafts().drafts);
          setHasUnsavedChanges(false);
          setHasManualEdits(false);
          addToast(
            'success',
            'Draft saved locally',
            'Sign in with Google anytime to sync drafts in the cloud.'
          );
          addActivity('Saved new draft', saved.subject);
        }
      }
    } catch (error) {
      addToast(
        'error',
        'Save failed',
        extractFriendlyErrorMessage(error, 'Unable to save draft right now.')
      );
    } finally {
      setIsSavingDraft(false);
    }
  };

  // Fresh regeneration on every click (and optional inline size change!)
  const handleRegenerateActiveDraft = async (targetLength?: EmailLength) => {
    if (!activeDraft || isRegenerating) return;
    setIsRegenerating(true);

    const effectiveLength = targetLength ?? activeDraft.length;
    const nextVariation = regenerationCount + 1;

    try {
      const result = await generateEmailDraft({
        recipient_role: activeDraft.recipient_role,
        purpose: activeDraft.purpose,
        tone: activeDraft.tone,
        key_points: activeDraft.key_points,
        length: effectiveLength,
        signatureName: profile.signatureName,
        department: profile.department,
        variation: nextVariation,
        previousBody: activeDraft.body,
      });

      setRegenerationCount(result.variationUsed);
      setDraftVersion((v) => v + 1);
      setActiveDraft((prev) =>
        prev
          ? {
              ...prev,
              length: effectiveLength,
              subject: result.subject,
              body: result.body,
            }
          : prev
      );
      setComposeForm((prev) => ({ ...prev, length: effectiveLength }));
      setHasUnsavedChanges(true);
      setHasManualEdits(false);

      addToast(
        'info',
        targetLength ? `Switched to ${effectiveLength} draft` : 'Fresh draft generated',
        `Created a brand-new ${effectiveLength.toLowerCase()} email variation.`
      );
    } catch {
      addToast('error', 'Regeneration failed', 'Please try regenerating again.');
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleCopyActiveEmail = async (): Promise<boolean> => {
    if (!activeDraft) return false;
    const formatted = formatEmailForClipboard(activeDraft.subject, activeDraft.body);
    const result = await copyTextToClipboard(formatted);
    if (result.ok) {
      addToast(
        'success',
        'Email copied to clipboard',
        'Paste it into your college email client when you are ready to send.'
      );
      return true;
    }
    addToast('error', 'Copy unavailable', result.errorMessage);
    return false;
  };

  const handleCopySavedDraft = async (draft: EmailDraft) => {
    const formatted = formatEmailForClipboard(draft.subject, draft.body);
    const result = await copyTextToClipboard(formatted);
    if (result.ok) {
      addToast('success', 'Draft copied', `"${draft.subject}" copied to your clipboard.`);
    } else {
      addToast('error', 'Copy unavailable', result.errorMessage);
    }
  };

  const handleClearActiveDraft = () => {
    setActiveDraft((prev) =>
      prev
        ? {
            ...prev,
            subject: '',
            body: '',
          }
        : null
    );
    setHasUnsavedChanges(true);
    setHasManualEdits(true);
    addToast('info', 'Draft cleared', 'Subject and email body have been emptied.');
  };

  const handleBackToCompose = () => {
    setHasUnsavedChanges(false);
    setHasManualEdits(false);
    setComposeKey((k) => k + 1);
    setActivePage('compose');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteSavedDraft = async (id: string) => {
    if (!session) return;
    const target = drafts.find((d) => d.id === id);

    try {
      if (session.mode === 'firebase') {
        await deleteFirestoreDraft(id);
        setDrafts((prev) => prev.filter((d) => d.id !== id));
      } else {
        const next = deleteDraft(id);
        setDrafts(next);
      }

      if (activeDraft?.id === id) {
        setActiveDraftIsPersisted(false);
      }

      addToast(
        'success',
        'Draft deleted',
        target ? `"${target.subject}" was removed.` : 'Draft removed.'
      );
      if (target) {
        addActivity('Deleted draft', target.subject);
      }
    } catch (error) {
      addToast(
        'error',
        'Delete failed',
        extractFriendlyErrorMessage(error, 'Unable to delete draft right now.')
      );
    }
  };

  const handleSaveProfile = async (nextProfile: StudentProfile) => {
    if (!session) return;
    setIsSavingProfile(true);
    try {
      if (session.mode === 'firebase') {
        const saved = await saveFirestoreProfile(session.uid, nextProfile);
        setProfile(saved);
        setComposeForm((prev) => ({
          ...prev,
          length: prev.purpose ? prev.length : saved.defaultLength,
        }));
        addToast('success', 'Preferences saved', 'Synced to your Google account profile.');
      } else {
        saveProfileToStorage(nextProfile);
        setProfile(nextProfile);
        setComposeForm((prev) => ({
          ...prev,
          length: prev.purpose ? prev.length : nextProfile.defaultLength,
        }));
        addToast('success', 'Preferences saved', 'Your profile and signature were updated.');
      }
    } catch (error) {
      addToast(
        'error',
        'Save failed',
        extractFriendlyErrorMessage(error, 'Could not save preferences right now.')
      );
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleResetDemoData = async () => {
    if (!session) return;
    try {
      if (session.mode === 'firebase') {
        const created = await seedSampleDraftsToFirestore(
          session.uid,
          profile.signatureName || session.displayName
        );
        setDrafts((prev) => [...created, ...prev]);
        addToast(
          'success',
          'Sample drafts added',
          `Added ${created.length} campus example drafts to your account.`
        );
        addActivity('Added sample drafts', `${created.length} templates saved to cloud`);
      } else {
        const seeded = resetDemoDraftsInStorage();
        setDrafts(seeded);
        addToast('info', 'Sample drafts restored', 'Loaded the default demonstration drafts.');
        addActivity('Restored demo drafts', `${seeded.length} sample drafts loaded`);
      }
    } catch (error) {
      addToast(
        'error',
        'Could not load samples',
        extractFriendlyErrorMessage(error, 'Unable to add sample drafts right now.')
      );
    }
  };

  const handleMarkAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
  };

  if (!authReady) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-700 text-white">
          <Mail className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="mt-4 flex items-center gap-2 text-sm font-medium text-slate-600">
          <Loader2 className="h-4 w-4 animate-spin text-indigo-700" aria-hidden="true" />
          <span>Loading Smart Email Writing Assistant...</span>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <>
        <AuthScreen
          isSigningIn={isSigningIn}
          authError={authError}
          onGoogleSignIn={handleGoogleSignIn}
          onContinueAsGuest={handleContinueAsGuest}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  const isCloudSignedIn = session.mode === 'firebase';

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 overflow-x-clip">
      <Sidebar
        activePage={activePage}
        draftCount={drafts.length}
        profile={profile}
        session={session}
        collapsed={sidebarCollapsed}
        mobileOpen={mobileMenuOpen}
        onNavigate={handleNavigate}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onOpenSettings={() => setSettingsOpen(true)}
        onSignOut={() => void handleSignOut()}
        onGoogleSignIn={() => void handleGoogleSignIn()}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          activePage={activePage}
          profile={profile}
          session={session}
          globalSearch={globalSearch}
          notifications={notifications}
          onGlobalSearchChange={setGlobalSearch}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigate={handleNavigate}
          onOpenSettings={() => setSettingsOpen(true)}
          onMarkAllRead={handleMarkAllNotificationsRead}
          onGoogleSignIn={() => void handleGoogleSignIn()}
          onSignOut={() => void handleSignOut()}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <motion.div
            key={activePage}
            initial={{ opacity: 0.55, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
          >
            {activePage === 'dashboard' && (
              <DashboardPage
                drafts={drafts}
                isCloudSignedIn={isCloudSignedIn}
                onNavigate={handleNavigate}
                onOpenDraft={handleOpenSavedDraft}
                onCopyDraft={handleCopySavedDraft}
                onLoadSampleDrafts={handleResetDemoData}
                onSelectQuickTemplate={handleSelectQuickTemplate}
              />
            )}

            {activePage === 'compose' && (
              <ComposePage
                key={composeKey}
                initialValues={composeForm}
                isGenerating={isGenerating}
                isCloudSignedIn={isCloudSignedIn}
                onGenerate={handleGenerateDraft}
                onResetForm={handleResetComposeForm}
              />
            )}

            {activePage === 'editor' && (
              <DraftEditorPage
                draft={activeDraft}
                hasUnsavedChanges={hasUnsavedChanges}
                hasManualEdits={hasManualEdits}
                draftVersion={draftVersion}
                isRegenerating={isRegenerating}
                isSaving={isSavingDraft}
                isCloudSignedIn={isCloudSignedIn}
                onChangeSubject={(subject) => {
                  setActiveDraft((prev) => (prev ? { ...prev, subject } : prev));
                  setHasUnsavedChanges(true);
                  setHasManualEdits(true);
                }}
                onChangeBody={(body) => {
                  setActiveDraft((prev) => (prev ? { ...prev, body } : prev));
                  setHasUnsavedChanges(true);
                  setHasManualEdits(true);
                }}
                onSaveDraft={handleSaveActiveDraft}
                onCopyEmail={handleCopyActiveEmail}
                onRegenerateDraft={handleRegenerateActiveDraft}
                onBackToCompose={handleBackToCompose}
                onClearDraft={handleClearActiveDraft}
                onNavigate={handleNavigate}
              />
            )}

            {activePage === 'saved' && (
              <SavedDraftsPage
                drafts={drafts}
                searchQuery={globalSearch}
                onSearchChange={setGlobalSearch}
                onOpenDraft={handleOpenSavedDraft}
                onCopyDraft={handleCopySavedDraft}
                onDeleteDraft={(id) => void handleDeleteSavedDraft(id)}
                onNavigate={handleNavigate}
              />
            )}

            {activePage === 'tips' && <WritingTipsPage onNavigate={handleNavigate} />}

            {activePage === 'about' && <AboutPage onNavigate={handleNavigate} />}
          </motion.div>
        </main>
      </div>

      {/* Settings Modal */}
      <SettingsModal
        open={settingsOpen}
        profile={profile}
        session={session}
        drafts={drafts}
        isSavingProfile={isSavingProfile}
        onSaveProfile={handleSaveProfile}
        onResetDemoData={handleResetDemoData}
        onGoogleSignIn={() => void handleGoogleSignIn()}
        onSignOut={() => void handleSignOut()}
        onClose={() => setSettingsOpen(false)}
      />

      {/* Unsaved Changes Navigation Guard */}
      <ConfirmDialog
        open={Boolean(pendingNavPage)}
        title="Unsaved changes in your draft"
        description="You have unsaved edits in the Draft Editor. Leave this page without saving, or cancel to stay and save your draft first."
        confirmLabel="Leave Without Saving"
        onConfirm={confirmPendingNavigation}
        onCancel={() => setPendingNavPage(null)}
      />

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
