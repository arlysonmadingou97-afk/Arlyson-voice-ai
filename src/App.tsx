/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { AboutView } from './components/AboutView';
import { DownloadView } from './components/DownloadView';
import { Header, type AppRoute } from './components/Header';
import { HistoryView } from './components/HistoryView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SplashScreen } from './components/SplashScreen';
import { StudioView } from './components/StudioView';
import { UpdateNotifier } from './components/UpdateNotifier';
import { VoicesCatalogView } from './components/VoicesCatalogView';
import {
  clearHistory,
  deleteHistoryItem,
  listHistoryItems,
  loadStudioPreferences,
  saveHistoryItem,
  saveStudioPreferences,
  type HistoryItem,
} from './lib/audioStorage';
import {
  generateVoiceAudio,
  type GeneratedAudioResult,
} from './lib/ttsClient';
import {
  SUPPORTED_LANGUAGES,
  type LanguageCode,
  type VoiceId,
  type VoiceStyleId,
} from './lib/voiceConfig';

export default function App() {
  const initialPrefs = useRef(loadStudioPreferences());
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const [activeRoute, setActiveRoute] = useState<AppRoute>('studio');
  const [text, setText] = useState(SUPPORTED_LANGUAGES[0].sampleText);
  const [voiceId, setVoiceId] = useState<VoiceId>(initialPrefs.current.voiceId);
  const [languageCode, setLanguageCode] = useState<LanguageCode>(
    initialPrefs.current.languageCode,
  );
  const [styleId, setStyleId] = useState<VoiceStyleId>(initialPrefs.current.styleId);

  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<GeneratedAudioResult | null>(null);
  const [historyItems, setHistoryItems] = useState<HistoryItem[]>([]);

  // Persist user preferences locally for returning convenience
  useEffect(() => {
    saveStudioPreferences({ voiceId, languageCode, styleId });
  }, [voiceId, languageCode, styleId]);

  // Load local audio history on mount
  useEffect(() => {
    let active = true;
    listHistoryItems().then((items) => {
      if (active) setHistoryItems(items);
    });
    return () => {
      active = false;
    };
  }, []);

  // Revoke previous object URL when replaced or unmounted
  const replaceResult = useCallback((next: GeneratedAudioResult | null) => {
    setResult((prev) => {
      if (prev?.audioUrl) {
        URL.revokeObjectURL(prev.audioUrl);
      }
      return next;
    });
  }, []);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const handleGenerate = async () => {
    const trimmed = text.trim();
    if (!trimmed) {
      setErrorMessage('Veuillez saisir ou coller un texte avant de générer la voix.');
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsGenerating(true);
    setErrorMessage(null);

    try {
      const generated = await generateVoiceAudio(
        {
          text: trimmed,
          voiceId,
          languageCode,
          styleId,
        },
        controller.signal,
      );

      replaceResult(generated);

      const historyEntry: HistoryItem = {
        id: generated.id,
        createdAt: generated.createdAt,
        text: generated.text,
        voiceId: generated.voiceId,
        voiceName: generated.voiceName,
        languageCode: generated.languageCode,
        languageLabel: generated.languageLabel,
        styleId: generated.styleId,
        styleLabel: generated.styleLabel,
        durationSeconds: generated.durationSeconds,
        sizeBytes: generated.sizeBytes,
        filename: generated.filename,
        waveformPeaks: generated.waveformPeaks,
        audioBlob: generated.audioBlob,
      };

      setHistoryItems((prev) => [historyEntry, ...prev]);
      saveHistoryItem(historyEntry).catch(() => {
        // Ignore IndexedDB quota errors without interrupting playback
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return;
      }
      const message =
        error instanceof Error
          ? error.message
          : 'Une erreur inattendue est survenue. Veuillez réessayer.';
      setErrorMessage(message);
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      setIsGenerating(false);
    }
  };

  const handleCancelGenerate = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsGenerating(false);
  };

  const handleRestart = () => {
    replaceResult(null);
    setErrorMessage(null);
    setActiveRoute('studio');
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      textareaRef.current?.focus();
    }, 60);
  };

  const handleStartNew = () => {
    replaceResult(null);
    setText('');
    setErrorMessage(null);
    setActiveRoute('studio');
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      textareaRef.current?.focus();
    }, 60);
  };

  const handleSelectFromCatalog = (
    nextVoiceId: VoiceId,
    nextStyleId?: VoiceStyleId,
  ) => {
    setVoiceId(nextVoiceId);
    if (nextStyleId) {
      setStyleId(nextStyleId);
    }
    setActiveRoute('studio');
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 40);
  };

  const handleReuseFromHistory = (item: HistoryItem) => {
    setText(item.text);
    setVoiceId(item.voiceId);
    setLanguageCode(item.languageCode);
    setStyleId(item.styleId);
    setErrorMessage(null);

    const url = URL.createObjectURL(item.audioBlob);
    replaceResult({
      id: item.id,
      createdAt: item.createdAt,
      text: item.text,
      audioBlob: item.audioBlob,
      audioUrl: url,
      mimeType: 'audio/mpeg',
      durationSeconds: item.durationSeconds,
      sizeBytes: item.sizeBytes,
      sampleRate: 24000,
      waveformPeaks: item.waveformPeaks,
      voiceId: item.voiceId,
      voiceName: item.voiceName,
      languageCode: item.languageCode,
      languageLabel: item.languageLabel,
      styleId: item.styleId,
      styleLabel: item.styleLabel,
      filename: item.filename,
    });

    setActiveRoute('studio');
  };

  const handleDeleteHistoryItem = async (id: string) => {
    setHistoryItems((prev) => prev.filter((item) => item.id !== id));
    try {
      await deleteHistoryItem(id);
    } catch {
      // Keep UI responsive
    }
  };

  const handleClearHistory = async () => {
    setHistoryItems([]);
    try {
      await clearHistory();
    } catch {
      // Keep UI responsive
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#06060b] text-[#f5f5f9] studio-glow-bg">
      <SplashScreen />
      <Header
        activeRoute={activeRoute}
        onNavigate={(route) => {
          setActiveRoute(route);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        historyCount={historyItems.length}
        onStartNew={handleStartNew}
      />

      <main className="flex-1">
        {activeRoute === 'studio' ? (
          <StudioView
            text={text}
            onTextChange={setText}
            voiceId={voiceId}
            onVoiceChange={setVoiceId}
            languageCode={languageCode}
            onLanguageChange={setLanguageCode}
            styleId={styleId}
            onStyleChange={setStyleId}
            isGenerating={isGenerating}
            errorMessage={errorMessage}
            onClearError={() => setErrorMessage(null)}
            onGenerate={handleGenerate}
            onCancelGenerate={handleCancelGenerate}
            result={result}
            onRestart={handleRestart}
            textareaRef={textareaRef}
          />
        ) : activeRoute === 'voix' ? (
          <VoicesCatalogView
            activeVoiceId={voiceId}
            activeStyleId={styleId}
            onSelectVoice={handleSelectFromCatalog}
          />
        ) : activeRoute === 'historique' ? (
          <HistoryView
            items={historyItems}
            onReuseInStudio={handleReuseFromHistory}
            onDeleteItem={handleDeleteHistoryItem}
            onClearAll={handleClearHistory}
            onGoToStudio={() => setActiveRoute('studio')}
          />
        ) : activeRoute === 'telecharger' ? (
          <DownloadView onGoToStudio={() => setActiveRoute('studio')} />
        ) : (
          <AboutView onGoToStudio={() => setActiveRoute('studio')} />
        )}
      </main>

      <footer className="border-t border-white/[0.06] py-7">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 text-xs text-[#8f8fa8]">
          <p className="font-display font-medium text-[#c5c5d8]">
            ARLYSON VOICE AI
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <span>Synthèse vocale gratuite</span>
            <span aria-hidden="true">·</span>
            <span>Export MP3</span>
            <span aria-hidden="true">·</span>
            <PWAInstallButton variant="footer" />
            <span aria-hidden="true">·</span>
            <span>© {new Date().getFullYear()} ARLYSON VOICE AI</span>
          </div>
        </div>
      </footer>

      <UpdateNotifier onOpenDownloads={() => setActiveRoute('telecharger')} />
      <OfflineIndicator />
    </div>
  );
}
