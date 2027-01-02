import { useCallback, useEffect, useMemo, useState } from 'react';
import ChatPanel from './components/ChatPanel';
import RoomModal from './components/RoomModal';
import RoomWorkspace from './components/RoomWorkspace';
import ProfileDialog from './components/ProfileDialog';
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

export default function UserApp({ session, onOpenAuth, onOpenAdmin, onLogout, onUpdateUser, authDialog }) {
  const [activeTool, setActiveTool] = useState('spaces');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [panelTab, setPanelTab] = useState('Images');
  const [chatOpen, setChatOpen] = useState(false);
  const [modal, setModal] = useState('');
  const [notice, setNotice] = useState('');
  const [fullscreen, setFullscreen] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [sceneMotion, setSceneMotion] = useState(false);
  const [roomName, setRoomName] = useState('');
  const [roomType, setRoomType] = useState('PUBLIC');
  const [roomSpaceId, setRoomSpaceId] = useState('');
  const [maxMembers, setMaxMembers] = useState(8);
  const [createdRoom, setCreatedRoom] = useState(null);
  const [inviteCode, setInviteCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [currentRoom, setCurrentRoom] = useState(null);
  const [roomMinimized, setRoomMinimized] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [focusTask, setFocusTask] = useState(null);

  useEffect(() => {
    if (!session) {
      setCurrentRoom(null);
      setProfileOpen(false);
    }
  }, [session]);

  const notify = useCallback((message) => {
    setNotice(message);
    window.clearTimeout(notify.timeoutId);
    notify.timeoutId = window.setTimeout(() => setNotice(''), 3200);
  }, []);

  const {
    activeSpace,
    categories,
    favoriteIds,
    pendingFavoriteIds,
    favorites,
    loading,
    rooms,
    myRooms,
    setActiveSpace,
    spaces,
    toggleFavorite,
    loadData,
  } = useStudyData(notify, Boolean(session));

  useEffect(() => {
    const onKeyDown = (event) => { if (event.key === 'Escape') setFocusMode(false); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const toolItems = useToolItems(activeTool, Boolean(session));
  const handleTimerComplete = useCallback(
    (mode) => notify(mode === 'Pomodoro'
      ? 'Phiên tập trung hoàn tất. Nghỉ một chút nhé!'
      : 'Thời gian nghỉ đã hết. Sẵn sàng quay lại tập trung chưa?'),
    [notify],
  );
  const timer = usePomodoroTimer(handleTimerComplete, Boolean(session));

  const focusOnTask = (task) => {
    setFocusTask({ id: task.id, title: task.title });
    if (timer.mode !== 'Pomodoro') timer.selectMode('Pomodoro');
    setActiveTool('timer');
  };

  const visibleSpaces = useMemo(() => {
    const source = panelTab === 'Favorites' ? favorites : spaces;
    const searchTerm = search.trim().toLocaleLowerCase('vi');
    const seen = new Set();

    return source.filter((space) => {
      const media = panelTab === 'Videos' ? space.videoUrl : panelTab === 'Images' ? space.imageUrl : space.imageUrl || space.videoUrl;
      if (!media || media.startsWith('/assets/scenes/')) return false;
      const key = `${space.name.trim().toLocaleLowerCase('vi')}|${media}`;
      if (seen.has(key)) return false;
      seen.add(key);
      const matchesCategory = category === 'All' || space.category === category;
      const text = `${space.name} ${space.category} ${space.description ?? ''}`
        .toLocaleLowerCase('vi');

      return matchesCategory && text.includes(searchTerm);
    });
  }, [category, favorites, panelTab, search, spaces]);

  const selectSpace = (space) => {
    setActiveSpace(space);
    setSceneMotion(panelTab !== 'Images' && Boolean(space.videoUrl));
  };

  const changeSpaceTab = (tab) => {
    setPanelTab(tab);
    setCategory('All');
    setSearch('');
    const candidates = tab === 'Favorites' ? favorites : spaces;
    const available = space => tab === 'Videos' ? space.videoUrl : tab === 'Images' ? space.imageUrl : space.imageUrl || space.videoUrl;
    const next = candidates.find(space => space.id === activeSpace?.id && available(space) && !available(space).startsWith('/assets/scenes/'))
      ?? candidates.find(space => available(space) && !available(space).startsWith('/assets/scenes/'));
    if (next) {
      setActiveSpace(next);
    }
    setSceneMotion(tab !== 'Images' && Boolean(next?.videoUrl));
  };

  const selectTool = (tool) => {
    setActiveTool(tool);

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
    if (!session) { onOpenAuth('login'); return; }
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
      const response = await roomApi.join(inviteCode);
      setModal('');
      setInviteCode('');
      const room = getApiData(response);
      setCurrentRoom(room);
      setRoomMinimized(false);
      if (room.space) setActiveSpace(room.space);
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

  const enterRoom = async (room) => {
    if (!session) { onOpenAuth('login'); return; }
    setBusy(true);
    try {
      const response = room.joined ? await roomApi.get(room.id) : await roomApi.joinPublic(room.id);
      const joined = getApiData(response);
      setCurrentRoom(joined);
      setRoomMinimized(false);
      if (joined.space) setActiveSpace(joined.space);
      setModal('');
      setChatOpen(false);
      await loadData();
    } catch (error) {
      notify(error.response?.data?.message || 'Không vào được phòng học.');
    } finally { setBusy(false); }
  };

  const exitRoom = async (action) => {
    setBusy(true);
    try {
      await (action === 'close' ? roomApi.close(currentRoom.id) : roomApi.leave(currentRoom.id));
      setCurrentRoom(null);
      await loadData();
      notify(action === 'close' ? 'Đã đóng phòng.' : 'Đã rời phòng.');
    } catch (error) { notify(error.response?.data?.message || 'Không thực hiện được thao tác.'); }
    finally { setBusy(false); }
  };

  const updateRoom = async (action, data) => {
    setBusy(true);
    try {
      const response = action === 'invite' ? await roomApi.rotateInvite(currentRoom.id) : await roomApi.update(currentRoom.id, data);
      const updated = getApiData(response);
      setCurrentRoom(updated);
      if (updated.space) setActiveSpace(updated.space);
      await loadData();
      return true;
    } catch (error) { notify(error.response?.data?.message || 'Không cập nhật được phòng.'); return false; }
    finally { setBusy(false); }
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
      style={{ '--scene-image': getSpacePhoto(activeSpace, 1800) ? `url("${getSpacePhoto(activeSpace, 1800)}")` : 'none' }}
    >
      <div className="scene-visual" key={activeSpace?.id ?? 'default'} aria-hidden="true">
        {sceneMotion && activeSpace?.videoUrl && <video autoPlay muted loop playsInline poster={getSpacePhoto(activeSpace, 1800)} src={activeSpace.videoUrl} />}
      </div>
      <div className="scene-overlay" />

      <TopBar
        fullscreen={fullscreen}
        focusMode={focusMode}
        onToggleFocusMode={() => setFocusMode((value) => !value)}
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
          pendingFavoriteIds={pendingFavoriteIds}
          loading={loading}
          panelTab={panelTab}
          search={search}
          spaces={visibleSpaces}
          selectedCategory={category}
          onClose={() => setActiveTool('')}
          onSelectCategory={setCategory}
          onSelectSpace={selectSpace}
          onSetPanelTab={changeSpaceTab}
          onSearch={setSearch}
          onToggleFavorite={handleFavorite}
          onToast={notify}
        />
      )}

      {activeTool && activeTool !== 'spaces' && (
        <UtilityPanel
          activeTool={activeTool}
          rooms={rooms}
          myRooms={myRooms}
          toolItems={toolItems}
          session={session}
          onOpenAuth={onOpenAuth}
          onClose={() => setActiveTool('spaces')}
          onCreateRoom={openCreateModal}
          onJoinRoom={enterRoom}
          onJoinCode={() => openJoinModal()}
          onOpenInvite={() => openJoinModal()}
          onOpenProfile={() => session ? setProfileOpen(true) : onOpenAuth('login')}
          onSelectTool={selectTool}
          onFocusTask={focusOnTask}
          onToggleFullscreen={toggleFullscreen}
          fullscreen={fullscreen}
        />
      )}

      <TimerWidget
        mode={timer.mode}
        seconds={timer.seconds}
        isRunning={timer.isRunning}
        isStarting={timer.isStarting}
        syncError={timer.syncError}
        onRetrySync={timer.retrySync}
        autoCycle={timer.autoCycle}
        focusRounds={timer.focusRounds}
        onToggleAutoCycle={timer.toggleAutoCycle}
        focusTask={focusTask}
        onClearFocusTask={() => setFocusTask(null)}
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
          onJoinRoom={enterRoom}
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
          onEnterRoom={enterRoom}
          onCreateRoom={createRoom}
          onJoinRoom={joinRoom}
          onInviteCodeChange={setInviteCode}
          onRoomNameChange={setRoomName}
          onRoomTypeChange={setRoomType}
          onRoomSpaceChange={setRoomSpaceId}
          onMaxMembersChange={(value) => setMaxMembers(Number(value))}
        />
      )}

      {currentRoom && session && <>
        <RoomWorkspace key={currentRoom.id} room={currentRoom} spaces={spaces} userId={session.user?.id}
          minimized={roomMinimized} busy={busy} onClose={() => setRoomMinimized(true)} onExit={exitRoom} onUpdate={updateRoom} />
        {roomMinimized && <button className="room-dock" onClick={() => setRoomMinimized(false)}>▣ {currentRoom.name} · Mở phòng</button>}
      </>}
      {profileOpen && session && <ProfileDialog user={session.user} onClose={() => setProfileOpen(false)}
        onUpdate={onUpdateUser} onLogout={onLogout} onNotify={notify} />}

      <Toast message={notice} />
      {authDialog}
    </main>
  );
}
