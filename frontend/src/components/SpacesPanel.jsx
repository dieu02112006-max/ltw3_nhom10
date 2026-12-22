import { useState } from 'react';
import { categoryArt, getSpacePhoto } from '../constants/studySpaces';
import { getSoundscapeState, setSoundscapeVolume } from './soundscape';

export default function SpacesPanel({
  activeSpace,
  categories,
  favoriteIds,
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

      <div className="category-strip">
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
        {panelTab !== 'Favorites' && (
          <FeaturedSpaces
            spaces={spaces.slice(0, 4)}
            activeSpace={activeSpace}
            onSelectSpace={onSelectSpace}
            onShowAll={() => onSetPanelTab('Images')}
          />
        )}

        <RecommendedSpaces
          spaces={spaces}
          activeSpace={activeSpace}
          favoriteIds={favoriteIds}
          loading={loading}
          panelTab={panelTab}
          onSelectSpace={onSelectSpace}
          onToggleFavorite={onToggleFavorite}
        />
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

        <button
          className={favoriteIds.has(activeSpace?.id) ? 'player-heart is-favorite' : 'player-heart'}
          onClick={() => activeSpace && onToggleFavorite(activeSpace)}
          aria-label="Favorite selected space"
        >
          ♡
        </button>

        <div className="player-volume">
          <span>◖</span>
          <input aria-label="Âm lượng âm thanh nền" type="range" min="0" max="100" value={masterVolume} onChange={(event) => setMasterVolume(setSoundscapeVolume(event.target.value))} />
        </div>
      </div>
    </section>
  );
}

function FeaturedSpaces({ spaces, activeSpace, onSelectSpace, onShowAll }) {
  return (
    <div className="result-section">
      <div className="result-heading">
        Featured Spaces
        <button onClick={onShowAll}>
          See all <span>›</span>
        </button>
      </div>

      <div className="featured-row">
        {spaces.map((space) => (
          <button
            key={space.id}
            className={`featured-space ${activeSpace?.id === space.id ? 'chosen' : ''}`}
            onClick={() => onSelectSpace(space)}
            style={{ '--thumb': `url("${getSpacePhoto(space, 420)}")` }}
          >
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
                <span
                  className="row-cover"
                  style={{ backgroundImage: `url("${getSpacePhoto(space, 240)}")` }}
                />
                <span className="row-copy">
                  <strong>{space.name}</strong>
                  <small>
                    {categoryArt[space.category]?.label ??
                      space.category?.replaceAll('_', ' ') ??
                      'Study space'}
                  </small>
                </span>
              </button>

              <button
                className={favoriteIds.has(space.id) ? 'row-favorite is-favorite' : 'row-favorite'}
                onClick={() => onToggleFavorite(space)}
                aria-label={`Favorite ${space.name}`}
              >
                ♡
              </button>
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
