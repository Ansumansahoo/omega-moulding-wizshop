import { Component, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { HostData } from '../../utils/host_data';
import MobileLayout from './components/MobileLayout';
import WebLayout from './components/WebLayout';
import { LOAD_ERROR_MESSAGE } from './constants';
import { OmegaContext } from './context';
import './index.css';
import { useOmegaModifiers } from './useOmegaModifiers';

class ErrorBoundary extends Component<{ children: ReactNode }, { has_error: boolean }> {
  state = { has_error: false };
  static getDerivedStateFromError() {
    return { has_error: true };
  }
  render() {
    return this.state.has_error ? <p className="omega-note is-stop" role="alert">{LOAD_ERROR_MESSAGE}</p> : this.props.children;
  }
}

const DESKTOP = '(min-width: 750px)';
const SHORT_HEIGHT = 460; // a phone with its keyboard open

/** Height left above the on-screen keyboard, so the footer stays in view. */
const useViewport = () => {
  const [view, set_view] = useState({ is_desktop: window.matchMedia(DESKTOP).matches, height: 0 });
  useEffect(() => {
    const visual = window.visualViewport;
    const update = () => set_view({ is_desktop: window.matchMedia(DESKTOP).matches, height: Math.round(visual?.height ?? window.innerHeight) });
    update();
    window.addEventListener('resize', update);
    visual?.addEventListener('resize', update);
    return () => {
      window.removeEventListener('resize', update);
      visual?.removeEventListener('resize', update);
    };
  }, []);
  return view;
};

const Screen = ({ initial_data }: { initial_data: HostData }) => {
  const { is_desktop, height } = useViewport();
  const is_mobile_view = !(initial_data.is_web && is_desktop);
  const is_short = is_mobile_view && height > 0 && height < SHORT_HEIGHT;
  const value = useOmegaModifiers(initial_data, is_mobile_view);
  useEffect(() => {
    if (is_short) document.activeElement?.scrollIntoView({ block: 'center' });
  }, [is_short, height]);
  return (
    <OmegaContext.Provider value={value}>
      <div className={`omega ${is_mobile_view ? 'is-mobile' : 'is-web'} ${is_short ? 'is-short' : ''}`} style={height ? { height } : undefined}>
        {is_mobile_view ? <MobileLayout /> : <WebLayout />}
      </div>
    </OmegaContext.Provider>
  );
};

const OmegaModifiers = ({ initial_data }: { initial_data: HostData }) => (
  <ErrorBoundary>
    <Screen initial_data={initial_data} />
  </ErrorBoundary>
);

export default OmegaModifiers;
