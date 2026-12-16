import { useCallback, useEffect, useMemo, useState } from 'react';
import ChatPanel from './components/ChatPanel';
import RoomModal from './components/RoomModal';
import SpacesPanel from './components/SpacesPanel';
import TimerWidget from './components/TimerWidget';
import Toast from './components/Toast';
import ToolRail from './components/ToolRail';
import TopBar from './components/TopBar';
import UtilityPanel from './components/UtilityPanel';
import { getApiData, getSpaceArt, getSpacePhoto } from './constants/studySpaces';
import { usePomodoroTimer } from './hooks/usePomodoroTimer';
import { useStudyData, useToolItems } from './hooks/useStudyData';
import { roomApi } from './api/roomApi';

export default function UserApp({ session, onOpenAuth, onOpenAdmin, onLogout, authDialog }) {
  const [activeTool, setActiveTool] = useState('spaces');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [panelTab, setPanelTab] = useState('Videos');
  const [chatOpen, setChatOpen] = useState(false);
  const [modal, setModal] = useState('');
  const [notice, setNotice] = useState('');
  const [fullscreen, setFullscreen] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [sceneMotion, setSceneMotion] = useState(true);
  const [roomName, setRoomName] = useState('');
  const [roomType, setRoomType] = useState('PUBLIC');
  const [roomSpaceId, setRoomSpaceId] = useState('');
  const [maxMembers, setMaxMembers] = useState(8);
  const [createdRoom, setCreatedRoom] = useState(null);
  const [inviteCode, setInviteCode] = useState('');
  const [busy, setBusy] = useState(false);

  const notify = useCallback((message) => {
    setNotice(message);
    window.clearTimeout(notify.timeoutId);
    notify.timeoutId = window.setTimeout(() => setNotice(''), 3200);
  }, []);

  const {
    activeSpace,
    categories,
    favoriteIds,
    favorites,
    loading,
    rooms,
    setActiveSpace,
    spaces,
    toggleFavorite,
    loadData,
  } = useStudyData(notify);

  useEffect(() => {
    if (session) loadData();
  }, [loadData, session]);

  useEffect(() => {
    const onKeyDown = (event) => { if (event.key === 'Escape') setFocusMode(false); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const toolItems = useToolItems(activeTool, Boolean(session));
  const handleTimerComplete = useCallback(
    () => notify('Phiên tập trung hoàn tất. Nghỉ một chút nhé!'),
    [notify],
  );
  const timer = usePomodoroTimer(handleTimerComplete, Boolean(session));

  const visibleSpaces = useMemo(() => {
    const source = panelTab === 'Favorites' ? favorites : spaces;
    const searchTerm = search.trim().toLocaleLowerCase('vi');

    return source.filter((space) => {
      const matchesCategory = category === 'All' || space.category === category;
      const text = `${space.name} ${space.category} ${space.description ?? ''}`
        .toLocaleLowerCase('vi');

      return matchesCategory && text.includes(searchTerm);
    });
  }, [category, favorites, panelTab, search, spaces]);

  const visibleRooms = useMemo(() => {
    const searchTerm = search.trim().toLocaleLowerCase('vi');

    return rooms.filter((room) => {
      const text = `${room.name} ${room.space?.name ?? ''}`.toLocaleLowerCase('vi');
      return text.includes(searchTerm);
    });
  }, [rooms, search]);

  const selectTool = (tool) => {
    setActiveTool(tool);

    if (tool === 'rooms') openJoinModal();

    if (tool === 'timer') {
      document.querySelector('.timer-widget')?.classList.add('widget-pulse');
    }

  };

  const openJoinModal = (room) => {
    setCreatedRoom(null);
    setInviteCode(room?.inviteCode ?? '');
    setModal('join');
  };

  const openCreateModal = () => {
    setCreatedRoom(null);
    setModal('create');
  };

  const createRoom = async (event) => {
    event.preventDefault();
    if (!session) {
      notify('Đăng nhập để tạo phòng học.');
      onOpenAuth('login');
      return;
    }
    setBusy(true);

    try {
      const response = await roomApi.create({
        name: roomName,
        type: roomType,
        spaceId: roomSpaceId ? Number(roomSpaceId) : activeSpace?.id ?? null,
        maxMembers: Number(maxMembers),
      });

      setCreatedRoom(getApiData(response));
      setRoomName('');
      await loadData();
      notify('Đã tạo phòng học. Hãy sao chép mã mời để chia sẻ.');
    } catch (error) {
      const message = error.response?.status === 401
        ? 'Đăng nhập để tạo phòng học.'
        : 'Không tạo được phòng học. Kiểm tra API.';
      notify(message);
    } finally {
      setBusy(false);
    }
  };

  const joinRoom = async (event) => {
    event.preventDefault();
    if (!session) {
      notify('Đăng nhập để tham gia phòng học.');
      onOpenAuth('login');
      return;
    }
    setBusy(true);

    try {
      await roomApi.join(inviteCode);
      setModal('');
      setInviteCode('');
      await loadData();
      notify('Đã tham gia phòng học.');
    } catch (error) {
      const message = error.response?.status === 401
        ? 'Đăng nhập để tham gia phòng học.'
        : 'Mã phòng chưa đúng hoặc phòng đã đóng.';
      notify(message);
    } finally {
      setBusy(false);
    }
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setFullscreen(true);
      } else {
        await document.exitFullscreen();
        setFullscreen(false);
      }
    } catch {
      notify('Trình duyệt không hỗ trợ toàn màn hình.');
    }
  };

  const selectedCategoryLabel = getSpaceArt(activeSpace).label;
  const handleFavorite = (space) => {
    if (!session) {
      notify('Đăng nhập để lưu không gian yêu thích.');
      onOpenAuth('login');
      return;
    }
    toggleFavorite(space);
  };

  return (
    <main
      className={`lifeat-shell scene-category-${activeSpace?.category ?? 'default'} ${focusMode ? 'focus-mode' : ''} ${sceneMotion ? 'scene-motion-enabled' : ''}`}
      style={{ '--scene-image': `url("${getSpacePhoto(activeSpace, 1800)}")` }}
    >
      <div className="scene-visual" key={activeSpace?.id ?? 'default'} aria-hidden="true">
        {sceneMotion && activeSpace?.videoUrl && <video autoPlay muted loop playsInline poster={getSpacePhoto(activeSpace, 1800)} src={activeSpace.videoUrl} />}
      </div>
      <div className="scene-overlay" />

      <TopBar
        fullscreen={fullscreen}
        focusMode={focusMode}
        onToggleFocusMode={() => setFocusMode((value) => !value)}
        onOpenInvite={() => openJoinModal()}
        onSelectTool={selectTool}
        onToggleFullscreen={toggleFullscreen}
        session={session}
        onOpenAuth={onOpenAuth}
        onOpenAdmin={onOpenAdmin}
        onLogout={onLogout}
      />

      <ToolRail activeTool={activeTool} onSelectTool={selectTool} />

      {activeTool === 'spaces' && (
        <SpacesPanel
          activeSpace={activeSpace}
          categories={categories}
          favoriteIds={favoriteIds}
          loading={loading}
          panelTab={panelTab}
          search={search}
          spaces={visibleSpaces}
          selectedCategory={category}
          onClose={() => setActiveTool('')}
          onSelectCategory={setCategory}
          onSelectSpace={setActiveSpace}
          onSetPanelTab={(tab) => { setPanelTab(tab); if (tab === 'Videos') setSceneMotion(true); if (tab === 'Images') setSceneMotion(false); }}
          onSearch={setSearch}
          onToggleFavorite={handleFavorite}
          onToast={notify}
        />
      )}

      {activeTool && activeTool !== 'spaces' && (
        <UtilityPanel
          activeTool={activeTool}
          rooms={visibleRooms}
          toolItems={toolItems}
          session={session}
          onOpenAuth={onOpenAuth}
          onClose={() => setActiveTool('spaces')}
          onCreateRoom={openCreateModal}
          onJoinRoom={openJoinModal}
          onSelectTool={selectTool}
          onToggleFullscreen={toggleFullscreen}
          fullscreen={fullscreen}
        />
      )}

      <TimerWidget
        mode={timer.mode}
        seconds={timer.seconds}
        isRunning={timer.isRunning}
        onReset={timer.reset}
        onSelectMode={timer.selectMode}
        onStartOrPause={timer.startOrPause}
        lengths={timer.lengths}
        onSaveSettings={timer.saveSettings}
        authenticated={Boolean(session)}
      />

      <div className="scene-status">
        <span className="scene-live-dot" />
        {activeSpace?.name ?? 'Choose a space'}
        <span>·</span>
        {selectedCategoryLabel ?? 'Focus mode'}
      </div>

      <button
        className="chat-fab"
        onClick={() => setChatOpen((open) => !open)}
        aria-label="Open chat"
      >
        {chatOpen ? '×' : '▢'}
        <span className="chat-online">{rooms.length || ''}</span>
      </button>

      {chatOpen && (
        <ChatPanel
          rooms={rooms}
          onClose={() => setChatOpen(false)}
          onCreateRoom={openCreateModal}
          onJoinRoom={openJoinModal}
        />
      )}

      {modal && (
        <RoomModal
          modal={modal}
          busy={busy}
          inviteCode={inviteCode}
          roomName={roomName}
          roomType={roomType}
          roomSpaceId={roomSpaceId}
          maxMembers={maxMembers}
          createdRoom={createdRoom}
          spaces={spaces}
          onClose={() => setModal('')}
          onCreateRoom={createRoom}
          onJoinRoom={joinRoom}
          onInviteCodeChange={setInviteCode}
          onRoomNameChange={setRoomName}
          onRoomTypeChange={setRoomType}
          onRoomSpaceChange={setRoomSpaceId}
          onMaxMembersChange={(value) => setMaxMembers(Number(value))}
        />
      )}

      <Toast message={notice} />
      {authDialog}
    </main>
  );
}
