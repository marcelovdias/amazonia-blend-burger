import React, { useMemo, useRef, useState } from 'react';
import type { SuggestedBlend } from '../types';
import type { BlendGroup } from './data/blendLibrary';
import { getBlendImage } from './data/blendImages';
import { BLEND_ORIGIN_LABELS } from './data/blends';
import { hapticTick } from './native';

const MAX_SHELF_ITEMS = 9;

export function BlendShelf3D({
  groups,
  onApply,
}: {
  groups: BlendGroup[];
  onApply(blend: SuggestedBlend): void;
}) {
  const items = useMemo(() => groups.filter(g => g.variants.length > 0).slice(0, MAX_SHELF_ITEMS), [groups]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [collapsed, setCollapsed] = useState(false);
  const dragStartX = useRef<number | null>(null);
  const dragStartY = useRef<number | null>(null);
  const didSwipeRef = useRef(false);

  if (items.length < 3) return null;

  const safeIndex = Math.min(activeIndex, items.length - 1);
  const current = items[safeIndex].variants[0];
  const currentImg = getBlendImage(current);
  const currentOrigin = BLEND_ORIGIN_LABELS[current.origin ?? 'house'];

  const step = (delta: number) => {
    hapticTick('light');
    setActiveIndex(prev => {
      const len = items.length;
      return ((prev + delta) % len + len) % len;
    });
  };

  const getRelativeOffset = (index: number) => {
    const len = items.length;
    let diff = index - safeIndex;
    if (diff > len / 2) diff -= len;
    if (diff < -len / 2) diff += len;
    return diff;
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    dragStartX.current = event.clientX;
    dragStartY.current = event.clientY;
    didSwipeRef.current = false;
  };

  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null || dragStartY.current === null) return;
    const dx = event.clientX - dragStartX.current;
    const dy = event.clientY - dragStartY.current;
    dragStartX.current = null;
    dragStartY.current = null;
    if (Math.abs(dx) > 32 && Math.abs(dx) > Math.abs(dy)) {
      didSwipeRef.current = true;
      step(dx < 0 ? 1 : -1);
    }
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      step(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      step(-1);
    }
  };

  return (
    <section
      className="wb-shelf-section"
      aria-label="Vitrine em destaque dos blends"
      onKeyDown={onKeyDown}
    >
      <div className="wb-shelf-head">
        <div>
          <span className="wb-shelf-eyebrow">VITRINE 3D</span>
          <h2>Destaques da seleção</h2>
        </div>
        <button
          type="button"
          className="wb-text"
          aria-expanded={!collapsed}
          onClick={() => setCollapsed(prev => !prev)}
        >
          <i className={`fas ${collapsed ? 'fa-chevron-down' : 'fa-chevron-up'}`} aria-hidden="true" />
          {collapsed ? 'Mostrar vitrine' : 'Recolher'}
        </button>
      </div>

      {!collapsed && (
        <>
          <div
            className="wb-shelf-viewport"
            role="region"
            aria-roledescription="carrossel"
            aria-label="Carrossel curvo de blends"
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onPointerCancel={() => {
              dragStartX.current = null;
              dragStartY.current = null;
            }}
          >
            <div className="wb-shelf-floor" aria-hidden="true" />
            <div className="wb-shelf-stage">
              {items.map((group, index) => {
                const offset = getRelativeOffset(index);
                const absOffset = Math.abs(offset);
                if (absOffset > 1) return null;

                const isActive = offset === 0;
                const lead = group.variants[0];
                const img = getBlendImage(lead);
                const translateZ = isActive ? 40 : -90;
                const rotateY = offset * -18;
                const scale = isActive ? 1 : 0.82;
                const shade = isActive ? 0 : 0.28;

                return (
                  <button
                    key={group.key}
                    type="button"
                    className={`wb-shelf-card ${isActive ? 'is-active' : ''}`}
                    style={{
                      transform: `translate3d(calc(${offset} * var(--wb-shelf-step, 285px)), ${absOffset * 4}px, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                      zIndex: 10 - absOffset,
                      ['--wb-shade' as string]: String(shade),
                    }}
                    aria-label={isActive ? `${group.name} (em destaque)` : `Centralizar ${group.name}`}
                    aria-current={isActive ? 'true' : undefined}
                    onClick={() => {
                      if (didSwipeRef.current) {
                        didSwipeRef.current = false;
                        return;
                      }
                      if (isActive) {
                        onApply(lead);
                      } else {
                        hapticTick('light');
                        setActiveIndex(index);
                      }
                    }}
                  >
                    <img src={img.src} alt={img.alt} loading="eager" decoding="async" draggable={false} />
                    {!isActive && (
                      <span className="wb-shelf-card-label">
                        <strong>{group.name}</strong>
                        <small>{Math.round(lead.fatRatio * 100)}% gordura</small>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="wb-shelf-caption">
            <button
              type="button"
              className="wb-shelf-arrow"
              onClick={() => step(-1)}
              aria-label="Blend anterior na vitrine"
            >
              <i className="fas fa-arrow-left" aria-hidden="true" />
            </button>

            <div className="wb-shelf-meta" aria-live="polite">
              <span className="wb-origin">{currentOrigin}</span>
              <h3>{current.name}</h3>
              <p>
                {current.meats.map(m => `${Math.round(m.ratio * 100)}% ${m.name}`).join(' · ')}
                {' · '}
                {Math.round(current.fatRatio * 100)}% gordura adicionada
              </p>
              <div className="wb-shelf-cta">
                <button
                  type="button"
                  className="wb-primary"
                  onClick={() => onApply(current)}
                >
                  <i className="fas fa-check" aria-hidden="true" /> Aplicar ao lote
                </button>
              </div>
              <span className="wb-shelf-counter">
                {safeIndex + 1} / {items.length} · arraste para o lado
              </span>
            </div>

            <button
              type="button"
              className="wb-shelf-arrow"
              onClick={() => step(1)}
              aria-label="Próximo blend na vitrine"
            >
              <i className="fas fa-arrow-right" aria-hidden="true" />
            </button>
          </div>
          <span className="sr-only">{currentImg.alt}</span>
        </>
      )}
    </section>
  );
}
