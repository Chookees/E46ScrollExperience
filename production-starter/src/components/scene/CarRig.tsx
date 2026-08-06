import { Component, Suspense, useState, type ReactNode } from 'react';
import { PlaceholderSemanticRig } from './PlaceholderSemanticRig';
import { GLBSemanticRig } from './GLBSemanticRig';
import { MultiVariantRig } from './MultiVariantRig';
import { MODEL_RIG_MODE, MODEL_VARIANT_SLOTS } from '../../config';
import type { QualityTier, SampledScene } from '../../types';

class ErrorBoundary extends Component<
  { children: ReactNode; onError: () => void },
  { err: boolean }
> {
  state = { err: false };
  static getDerivedStateFromError() {
    return { err: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    if (this.state.err) return null;
    return this.props.children;
  }
}

export function CarRig({
  modelUrl,
  sample,
  paintHex,
  quality,
  onLoadError,
}: {
  modelUrl: string | null;
  sample: SampledScene;
  paintHex: string;
  quality: QualityTier;
  onLoadError?: () => void;
}) {
  const [failed, setFailed] = useState(false);
  const hasVariants = MODEL_RIG_MODE === 'raw' && MODEL_VARIANT_SLOTS.length > 0;
  const useGlb = (hasVariants || Boolean(modelUrl)) && !failed;

  if (!useGlb) {
    return <PlaceholderSemanticRig sample={sample} paintHex={paintHex} quality={quality} />;
  }

  return (
    <Suspense fallback={<PlaceholderSemanticRig sample={sample} paintHex={paintHex} quality={quality} />}>
      <ErrorBoundary
        onError={() => {
          setFailed(true);
          onLoadError?.();
        }}
      >
        {hasVariants ? (
          <MultiVariantRig sample={sample} quality={quality} />
        ) : (
          <GLBSemanticRig url={modelUrl!} sample={sample} quality={quality} />
        )}
      </ErrorBoundary>
    </Suspense>
  );
}
