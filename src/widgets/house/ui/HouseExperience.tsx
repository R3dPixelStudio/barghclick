'use client';

import dynamic from 'next/dynamic';
import {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { useExperience, useExperienceApi } from '@/entities/experience/model/provider';
import {
  roomCopy,
  roomFromHash,
  roomIds,
  roomNames,
  roomContentIndex,
  type RoomId,
} from '@/shared/config/house';
import { arrivalPlaceholder } from '@/shared/config/arrival-placeholder';
import { site } from '@/shared/config/site';
import { LocaleSwitch } from '@/features/locale/ui/LocaleSwitch';
import type { Locale } from '@/shared/config/locale';
import {
  journalAnchor,
  projectPenAnchor,
  photoPointToPixels,
  scenePlates,
} from '@/shared/config/scene-plates';
import { claimIntroPlayback, type IntroVisit } from '@/shared/config/intro';

const HouseCanvas = dynamic(() => import('./HybridCanvas'), {
  ssr: false,
  loading: () => (
    <div className="scene-starting" aria-hidden="true">
      <span />
    </div>
  ),
});
type Panel = 'brief' | 'about' | 'journal' | null;
class SceneBoundary extends Component<
  { children: ReactNode; onFailure: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFailure();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
function SceneCue({
  label,
  onOpen,
  room,
}: {
  label: string;
  onOpen: () => void;
  room: 'journal' | 'project';
}) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const button = ref.current;
    const host = button?.parentElement;
    if (!button || !host) return;
    const place = () => {
      const { width, height } = host.getBoundingClientRect();
      const point = photoPointToPixels(
        room === 'journal'
          ? [journalAnchor[0], journalAnchor[1] - 0.105]
          : [projectPenAnchor[0], projectPenAnchor[1] - 0.02],
        room,
        width,
        height,
      );
      button.style.left = `${point.x}px`;
      button.style.top = `${point.y}px`;
      button.style.visibility = 'visible';
    };
    const observer = new ResizeObserver(place);
    observer.observe(host);
    place();
    return () => observer.disconnect();
  }, [room]);
  return (
    <button ref={ref} className="journal-scene-cue" type="button" onClick={onOpen}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        aria-hidden="true"
      >
        {room === 'journal' ? (
          <path d="M12 5v15M3 4c4-1 7 0 9 2 2-2 5-3 9-2v14c-4-1-7 0-9 2-2-2-5-3-9-2Z" />
        ) : (
          <path d="M5 3h14v18H5zM9 8h6M9 12h6M9 16h3" />
        )}
      </svg>
      <span>{label}</span>
      <span aria-hidden="true">↓</span>
    </button>
  );
}

export function HouseExperience({
  locale,
  gallery,
  brief,
  about,
  journal,
}: {
  locale: Locale;
  gallery: ReactNode;
  brief: ReactNode;
  about: ReactNode;
  journal: ReactNode;
}) {
  const fa = locale === 'fa';
  const store = useExperienceApi();
  const room = useExperience((s) => s.room);
  const lights = useExperience((s) => s.roomLights);
  const tv = useExperience((s) => s.televisionOn);
  const arrived = useExperience((s) => s.arrivalComplete);
  const zones = useExperience((s) => s.roomLightZones[s.room]);
  const reduced = useExperience((s) => s.reducedMotion);
  const [photoRoom, setPhotoRoom] = useState<RoomId | null>(null);
  const [visiblePanel, setVisiblePanel] = useState<Panel>(null);
  const filmClaimed = useRef<boolean | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const [film, setFilm] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const navigated = useRef(false);
  const filmVideo = useRef<HTMLVideoElement>(null);
  const televisionSurface = useRef<HTMLDivElement>(null);
  const index = roomIds.indexOf(room);
  const copy = roomCopy[locale][roomContentIndex[room]];
  const t = (a: string, b: string) => (fa ? a : b);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.add('house-mode');
    const sync = () => {
      setPanel(null);
      store.getState().setRoom(roomFromHash(location.hash));
    };
    sync();
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      html.classList.remove('house-mode');
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, [store]);
  const navigate = useCallback(
    (next: RoomId) => {
      if (next === store.getState().room) return;
      navigated.current = true;
      history.pushState({ ...history.state, houseRoom: next }, '', `#${next}`);
      store.getState().setRoom(next);
    },
    [store],
  );
  useEffect(() => {
    if (room && navigated.current) heading.current?.focus({ preventScroll: true });
  }, [room]);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    let active = true;
    let animation: Animation | null = null;
    if (panel) {
      setVisiblePanel(panel);
      if (!el.open) {
        lastFocus.current =
          document.activeElement instanceof HTMLElement ? document.activeElement : null;
        el.showModal();
      }
      if (!reduced)
        animation = el.animate(
          [
            { opacity: 0, transform: 'translateY(24px) scale(.97)', filter: 'blur(6px)' },
            { opacity: 1, transform: 'translateY(0) scale(1)', filter: 'blur(0)' },
          ],
          { duration: 520, easing: 'cubic-bezier(.16,1,.3,1)' },
        );
    } else if (el.open) {
      const close = () => {
        if (!active) return;
        el.close();
        setVisiblePanel(null);
        lastFocus.current?.focus({ preventScroll: true });
      };
      if (reduced) close();
      else {
        animation = el.animate(
          [
            { opacity: 1, transform: 'translateY(0) scale(1)' },
            { opacity: 0, transform: 'translateY(12px) scale(.985)' },
          ],
          { duration: 180, easing: 'ease-in', fill: 'forwards' },
        );
        animation.finished.then(close).catch(() => {});
      }
    }
    return () => {
      active = false;
      animation?.cancel();
    };
  }, [panel, reduced]);
  // Optional owner-supplied silent film; there is no dependency on a missing remote asset.
  const filmSrc = process.env.NEXT_PUBLIC_ENTRANCE_FILM_URL || '';
  useEffect(() => {
    if (!filmSrc || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (filmClaimed.current === null)
      filmClaimed.current = claimIntroPlayback(window as Window & IntroVisit, {
        reloaded:
          (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)
            ?.type === 'reload',
        storage: () => window.sessionStorage,
      });
    if (!filmClaimed.current) return;
    setFilm(true);
    const timeout = window.setTimeout(() => setFilm(false), 12000);
    return () => window.clearTimeout(timeout);
  }, [filmSrc]);
  useEffect(() => {
    const video = filmVideo.current;
    if (!film || !video) return;
    let disposed = false;
    video.play().catch(() => {
      if (!disposed) setFilm(false);
    });
    return () => {
      disposed = true;
      video.pause();
    };
  }, [film]);
  const openBrief = useCallback(() => setPanel('brief'), []);
  const openJournal = useCallback(() => setPanel('journal'), []);
  const fail = useCallback(() => setFailed(true), []);
  const sceneReady = useCallback((loaded: RoomId) => {
    setReady(true);
    setPhotoRoom(loaded);
  }, []);
  const activePanel = visiblePanel ?? panel;
  const fallbackFile =
    room === 'entrance' && !(failed && arrived) ? 'villa-arrival-off-v1' : scenePlates[room].file;

  return (
    <div
      className="house-tour"
      data-room={room}
      data-arrived={arrived}
      data-lit={lights[room]}
      data-ready={ready}
      data-fallback={failed}
      data-photo-room={photoRoom}
      data-motion={reduced ? 'reduced' : 'full'}
      style={
        {
          '--fallback-level':
            0.08 + (0.67 * (Number(lights[room]) + zones.filter(Boolean).length)) / 4,
        } as CSSProperties
      }
    >
      <div className="house-scene" aria-hidden="true">
        <picture
          className="photographic-fallback"
          style={
            room === 'entrance' ? { backgroundImage: `url(${arrivalPlaceholder})` } : undefined
          }
        >
          <source media="(max-width: 600px)" srcSet={`/scenes/${fallbackFile}-small.webp`} />
          <img
            src={`/scenes/${fallbackFile}.webp`}
            alt=""
            fetchPriority="high"
            loading="eager"
            decoding="sync"
          />
        </picture>
      </div>
      {!failed && (
        <div className="house-webgl">
          <SceneBoundary onFailure={fail}>
            <HouseCanvas
              screenRef={televisionSurface}
              onReady={sceneReady}
              onFailure={fail}
              onBrief={openBrief}
              onJournal={openJournal}
            />
          </SceneBoundary>
        </div>
      )}
      {!failed && room === 'work' && (
        <div ref={televisionSurface} className="television-projection" data-screen-on={tv}>
          <div className="television-screen" data-powered={tv} hidden={!tv} inert={!tv}>
            {gallery}
          </div>
          <button
            className="tv-scene-toggle"
            type="button"
            role="switch"
            aria-label={t('روشن کردن تلویزیون', 'Screen power')}
            aria-checked={tv}
            onClick={() => store.getState().toggleTelevision()}
          >
            {!tv && (
              <>
                <span className="screen-standby" aria-hidden="true" />
                <span>{t('تماشای پروژه‌ها', 'Discover our work')}</span>
              </>
            )}
            {tv && <span className="sr-only">{t('خاموش کردن صفحه', 'Turn off the screen')}</span>}
          </button>
        </div>
      )}
      {room === 'journal' && !panel && (
        <SceneCue room="journal" label={t('باز کردن مجله', 'Open journal')} onOpen={openJournal} />
      )}
      {room === 'project' && !panel && (
        <SceneCue room="project" label={t('شروع پروژه', 'Start your project')} onOpen={openBrief} />
      )}
      <header className="house-header">
        <a href={`/${locale}/`} className="house-brand">
          <img src="/logo-mark.svg" width="34" height="34" alt="" aria-hidden="true" />
          <span>{fa ? 'برق کلیک' : 'BARGHCLICK'}</span>
        </a>
        <nav className="house-direct-nav" aria-label={t('اتاق‌ها', 'Rooms')}>
          {roomIds.map((id, i) => (
            <a
              href={`#${id}`}
              key={id}
              aria-current={room === id ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                navigate(id);
              }}
            >
              {roomNames[locale][i]}
            </a>
          ))}
        </nav>
        <LocaleSwitch locale={locale} />
      </header>
      <main id="main" className="house-interface">
        <div className="room-copy" key={room}>
          <span className="room-number">
            {new Intl.NumberFormat(locale, { minimumIntegerDigits: 2 }).format(index + 1)} <i />{' '}
            {roomNames[locale][index]}
          </span>
          <h1 ref={heading} tabIndex={-1}>
            {copy[0]}
          </h1>
          <p>{copy[1]}</p>
          {room === 'entrance' && (
            <button className="house-text-action" type="button" onClick={() => setPanel('about')}>
              {t('دربارهٔ ما', 'About us')} <span aria-hidden="true">↗</span>
            </button>
          )}
          {room === 'project' && (
            <div className="study-actions">
              <button className="house-text-action" type="button" onClick={openBrief}>
                {t('دربارهٔ پروژه‌تان بگویید', 'Let’s plan your project')}{' '}
                <span aria-hidden="true">↗</span>
              </button>
              <a href={`/client/?lang=${locale}`}>{t('پیگیری پروژه', 'My project access')} ↗</a>
            </div>
          )}
          {room === 'journal' && (
            <button className="house-text-action" type="button" onClick={openJournal}>
              {t('مجله را باز کنید', 'Open the journal')} ↗
            </button>
          )}
        </div>
        <span className="scene-hint">
          {room === 'entrance'
            ? t('نمای ساختمان یا باغ را لمس کنید.', 'Touch the façade or the garden.')
            : room === 'work'
              ? t(
                  'برای دیدن پروژه‌ها، تلویزیون را لمس کنید.',
                  'Touch the television to see our work.',
                )
              : room === 'project'
                ? t(
                    'از ایده تا اجرا، دربارهٔ پروژه‌تان صحبت کنیم.',
                    'The tablet on the desk is your starting point.',
                  )
                : room === 'journal'
                  ? t('یادداشت‌هایی از طراحی و اجرا.', 'Notes on design and installation.')
                  : t(
                      'نور زیر آب، گرمای سونا، فضای تمرین.',
                      'Underwater light. Sauna warmth. Room to train.',
                    )}
          <small className="concept-space">{t('فضای مفهومی', 'Concept space')}</small>
        </span>
      </main>
      {room === 'entrance' && !arrived && (
        <button
          className="arrival-invitation"
          type="button"
          onClick={() => store.getState().illuminateArrival()}
        >
          <span className="arrival-orbit" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              aria-hidden="true"
            >
              <path d="M12 3v8M7 5a8 8 0 1 0 10 0" />
            </svg>
          </span>
          <span>{t('برای روشن کردن چراغ‌ها کلیک کنید', 'Click to turn on the lights')}</span>
        </button>
      )}
      <a
        className="contact-shortcut"
        href={site.phoneHref}
        aria-label={t(`تماس با برق کلیک ${site.phone}`, `Call BarghClick ${site.phone}`)}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          aria-hidden="true"
        >
          <path d="m7 3 3 5-2 2c1 3 3 5 6 6l2-2 5 3c-1 4-3 5-6 4C9 19 5 15 3 9 2 6 3 4 7 3Z" />
        </svg>
        <span>
          {t('تماس با ما', 'Call us')}
          <small dir="ltr">{site.phone}</small>
        </span>
      </a>
      <footer className="house-navigation">
        <button
          type="button"
          disabled={index === 0}
          onClick={() => navigate(roomIds[index - 1])}
          aria-label={t('اتاق قبلی', 'Previous room')}
        >
          <span aria-hidden="true">{fa ? '→' : '←'}</span>
          {t('فضای قبلی', 'Previous')}
        </button>
        <div className="house-position" aria-live="polite">
          <strong>{roomNames[locale][index]}</strong>
          <span>
            {index + 1} / {roomIds.length}
          </span>
        </div>
        <button
          type="button"
          disabled={index === roomIds.length - 1}
          onClick={() => navigate(roomIds[index + 1])}
          aria-label={t('اتاق بعدی', 'Next room')}
        >
          {t('فضای بعدی', 'Next')}
          <span aria-hidden="true">{fa ? '←' : '→'}</span>
        </button>
      </footer>
      <dialog
        className="house-dialog"
        data-panel={activePanel}
        ref={dialog}
        onCancel={(event) => {
          event.preventDefault();
          setPanel(null);
        }}
        onClose={() => setPanel(null)}
        aria-label={
          activePanel === 'brief'
            ? t('گفت‌وگو دربارهٔ پروژه', 'Plan a project')
            : activePanel === 'journal'
              ? t('مجله', 'Journal')
              : t('دربارهٔ برق کلیک', 'About BarghClick')
        }
      >
        <button
          className="dialog-close"
          type="button"
          onClick={() => setPanel(null)}
          aria-label={t('بازگشت به اتاق', 'Back to the room')}
        >
          ×
        </button>
        <div className="panel-heading">
          <span>{t('برق کلیک', 'BARGHCLICK')}</span>
          <h2>
            {activePanel === 'brief'
              ? t('دربارهٔ پروژه‌تان بگویید', 'Tell us about your project')
              : activePanel === 'about'
                ? t('برق، در خدمت معماری.', 'Electrical engineering. Architectural intent.')
                : t('از تجربهٔ اجرا', 'From practice')}
          </h2>
          <p>
            {activePanel === 'brief'
              ? t(
                  'چند نکته از پروژه‌تان بگویید تا مسیر همکاری را مشخص کنیم.',
                  'Tell us a little about your project so we can define the next step.',
                )
              : t(
                  'طراحی و اجرای سیستم‌های برق، روشنایی و هوشمندسازی ساختمان.',
                  'Design and installation of electrical, lighting and building control systems.',
                )}
          </p>
        </div>
        {activePanel === 'brief' && (
          <a className="dialog-phone" href={site.phoneHref}>
            <span>{t('ترجیح می‌دهید تلفنی صحبت کنیم؟', 'Prefer to speak by phone?')}</span>
            <strong dir="ltr">{site.phone}</strong>
          </a>
        )}
        <div className="panel-body" hidden={activePanel !== 'brief'}>
          {brief}
        </div>
        <div className="panel-body" hidden={activePanel !== 'journal'}>
          {journal}
        </div>
        <div className="panel-body" hidden={activePanel !== 'about'}>
          {failed && room === 'work' ? gallery : about}
        </div>
      </dialog>
      {film && filmSrc && (
        <div className="house-film">
          <video
            ref={filmVideo}
            src={filmSrc}
            muted
            playsInline
            tabIndex={-1}
            onEnded={() => setFilm(false)}
            onError={() => setFilm(false)}
          />
          <button type="button" onClick={() => setFilm(false)}>
            {t('ورود به خانه', 'Enter the house')} ↗
          </button>
        </div>
      )}
    </div>
  );
}
