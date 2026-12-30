import { useEffect, useRef, useState } from 'react';
import { categoryArt, getSpacePhoto } from '../constants/studySpaces';
import { getSoundscapeState, setSoundscapeVolume } from './soundscape';
import FavoriteButton from './FavoriteButton';

export default function SpacesPanel({
  activeSpace,
  categories,
  favoriteIds,
  pendingFavoriteIds,
  loading,
  panelTab,
  search,
  spaces,
  selectedCategory,
  onClose,
  onSelectCategory,
  onSelectSpace,
  onSetPanelTab,
  onSearch,
  onToggleFavorite,
  onToast,
}) {
  const [masterVolume, setMasterVolume] = useState(() => getSoundscapeState().masterVolume);
  const [showAll, setShowAll] = useState(false);
  const categoryDrag = useRef(null);
  const suppressCategoryClick = useRef(false);
  const [categoryDragging, setCategoryDragging] = useState(false);

  function startCategoryDrag(event) {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    const strip = event.currentTarget;
    if (strip.scrollWidth <= strip.clientWidth) return;
    categoryDrag.current = { pointerId: event.pointerId, x: event.clientX, scrollLeft: strip.scrollLeft, dragging: false };
  }

  function moveCategoryDrag(event) {
    const drag = categoryDrag.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const distance = event.clientX - drag.x;
    if (!drag.dragging && Math.abs(distance) < 5) return;
    if (!drag.dragging) {
      drag.dragging = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setCategoryDragging(true);
    }
    event.currentTarget.scrollLeft = drag.scrollLeft - distance;
    event.preventDefault();
  }

  function finishCategoryDrag(event) {
    const drag = categoryDrag.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    categoryDrag.current = null;
    if (!drag.dragging) return;
    setCategoryDragging(false);
    suppressCategoryClick.current = true;
    window.setTimeout(() => { suppressCategoryClick.current = false; }, 0);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }
  useEffect(() => { setShowAll(false); }, [panelTab, search, selectedCategory]);
  const featured = panelTab !== 'Favorites' && spaces.length > 4;
  return (
    <section className="floating-panel spaces-panel">
      <div className="panel-tabs">
        {[['Videos', 'Ảnh động'], ['Images', 'Ảnh tĩnh'], ['Favorites', 'Yêu thích']].map(([tab, label]) => (
          <button
            className={panelTab === tab ? 'panel-tab active' : 'panel-tab'}
            key={tab}
            onClick={() => onSetPanelTab(tab)}
          >
            {label}
          </button>
        ))}
        <button
          className="collapse-panel"
          aria-label="Thu gọn"
          onClick={onClose}
        >
          −
        </button>
      </div>

      <label className="space-search">
        <span>⌕</span>
        <input
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          placeholder="Search space"
        />
        <kbd>⌘ K</kbd>
      </label>

      <div
        className={`category-strip${categoryDragging ? ' is-dragging' : ''}`}
        aria-label="Lọc theo loại không gian"
        onPointerDown={startCategoryDrag}
        onPointerMove={moveCategoryDrag}
        onPointerUp={finishCategoryDrag}
        onPointerCancel={finishCategoryDrag}
        onLostPointerCapture={finishCategoryDrag}
        onPointerLeave={event => {
          if (!categoryDrag.current?.dragging) finishCategoryDrag(event);
        }}
        onClickCapture={event => {
          if (suppressCategoryClick.current) {
            event.preventDefault();
            event.stopPropagation();
            suppressCategoryClick.current = false;
          }
        }}
      >
        <button
          className={selectedCategory === 'All' ? 'category-chip selected' : 'category-chip'}
          onClick={() => onSelectCategory('All')}
        >
          All
        </button>

        {categories.map((item) => (
          <button
            key={item}
            className={selectedCategory === item ? 'category-chip selected' : 'category-chip'}
            onClick={() => onSelectCategory(item)}
            title={item}
          >
            {categoryArt[item]?.icon ?? '✦'}{' '}
            <span>{categoryArt[item]?.label ?? item.replaceAll('_', ' ')}</span>
          </button>
        ))}
      </div>

      <div className="space-results">
        {featured && (
          <FeaturedSpaces
            spaces={showAll ? spaces : spaces.slice(0, 4)}
            activeSpace={activeSpace}
            onSelectSpace={onSelectSpace}
            showAll={showAll}
            onShowAll={() => setShowAll(value => !value)}
          />
        )}

        {(!featured || !showAll) && <RecommendedSpaces
          spaces={featured ? spaces.slice(4) : spaces}
          activeSpace={activeSpace}
          favoriteIds={favoriteIds}
          pendingFavoriteIds={pendingFavoriteIds}
          loading={loading}
          panelTab={panelTab}
          onSelectSpace={onSelectSpace}
          onToggleFavorite={onToggleFavorite}
        />}
      </div>

      <div className="panel-player">
        <div className="player-space">
          <span
            className="mini-cover"
            style={{
              backgroundImage: activeSpace
                ? `url("${getSpacePhoto(activeSpace, 140)}")`
                : 'none',
            }}
          />
          <span>
            <strong>{activeSpace?.name ?? 'Choose a space'}</strong>
            <small>{activeSpace ? 'Ready to focus' : 'Select a scene'}</small>
          </span>
        </div>

        <button
          className="player-action"
          title="Set as focus scene"
          onClick={() => onToast(activeSpace ? 'Focus scene selected.' : 'Choose a space first.')}
        >
          ↗
        </button>

        <FavoriteButton
          className="player-heart"
          active={favoriteIds.has(activeSpace?.id)}
          pending={pendingFavoriteIds.has(activeSpace?.id)}
          disabled={!activeSpace}
          label={activeSpace?.name}
          onClick={() => activeSpace && onToggleFavorite(activeSpace)}
        />

        <div className="player-volume">
          <span>◖</span>
          <input aria-label="Âm lượng âm thanh nền" type="range" min="0" max="100" value={masterVolume} onChange={(event) => setMasterVolume(setSoundscapeVolume(event.target.value))} />
        </div>
      </div>
    </section>
  );
}

function SpacePreview({ space }) {
  if (space.imageUrl) return <img className="space-preview-image" src={getSpacePhoto(space)} alt="" loading="lazy" />;
  return space.videoUrl ? <video className="space-preview-image" src={space.videoUrl} muted playsInline preload="metadata"
    onLoadedMetadata={event => { event.currentTarget.currentTime = 0.1; }} /> : null;
}

function FeaturedSpaces({ spaces, activeSpace, onSelectSpace, onShowAll, showAll }) {
  return (
    <div className="result-section">
      <div className="result-heading">
        Featured Spaces
        <button onClick={onShowAll}>
          {showAll ? 'Thu gọn' : 'See all'} <span>{showAll ? '‹' : '›'}</span>
        </button>
      </div>

      <div className="featured-row">
        {spaces.map((space) => (
          <button
            key={space.id}
            className={`featured-space ${activeSpace?.id === space.id ? 'chosen' : ''}`}
            onClick={() => onSelectSpace(space)}
            style={{ '--thumb': space.imageUrl ? `url("${getSpacePhoto(space, 420)}")` : 'none' }}
          >
            {!space.imageUrl && <SpacePreview space={space} />}
            <span className="featured-name">{space.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function RecommendedSpaces({
  spaces,
  activeSpace,
  favoriteIds,
  pendingFavoriteIds,
  loading,
  panelTab,
  onSelectSpace,
  onToggleFavorite,
}) {
  const heading = panelTab === 'Favorites' ? 'Your Favorites' : 'Recommended Spaces';

  return (
    <div className="result-section recommended">
      <div className="result-heading">
        {heading}
        <span className="result-total">{spaces.length}</span>
      </div>

      {loading ? (
        <div className="panel-loading">Loading...</div>
      ) : spaces.length > 0 ? (
        <div className="space-list">
          {spaces.map((space) => (
            <article
              className={`space-row ${activeSpace?.id === space.id ? 'row-selected' : ''}`}
              key={space.id}
            >
              <button className="space-row-main" onClick={() => onSelectSpace(space)}>
                <span className="row-cover"><SpacePreview space={space} /></span>
                <span className="row-copy">
                  <strong>{space.name}</strong>
                  <small>
                    {categoryArt[space.category]?.label ??
                      space.category?.replaceAll('_', ' ') ??
                      'Study space'}
                  </small>
                </span>
              </button>

              <FavoriteButton
                className="row-favorite"
                active={favoriteIds.has(space.id)}
                pending={pendingFavoriteIds.has(space.id)}
                label={space.name}
                onClick={() => onToggleFavorite(space)}
              />
            </article>
          ))}
        </div>
      ) : (
        <div className="panel-empty">
          {panelTab === 'Favorites'
            ? 'Save a space with ♡ to see it here.'
            : 'No spaces found.'}
        </div>
      )}
    </div>
  );
}
