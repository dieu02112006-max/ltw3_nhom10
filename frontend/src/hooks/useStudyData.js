import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { noteApi } from '../api/noteApi';
import { roomApi } from '../api/roomApi';
import { spaceApi } from '../api/spaceApi';
import { taskApi } from '../api/taskApi';
import { getApiData } from '../constants/studySpaces';

export function useStudyData(notify, authenticated) {
  const [spaces, setSpaces] = useState([]);
  const [categories, setCategories] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [myRooms, setMyRooms] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const pendingFavorites = useRef(new Set());
  const [pendingFavoriteIds, setPendingFavoriteIds] = useState(() => new Set());
  const [activeSpace, setActiveSpace] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);

    const [spaceResult, categoryResult, roomResult, favoriteResult, mineResult] =
      await Promise.allSettled([
        spaceApi.list(),
        spaceApi.categories(),
        authenticated ? roomApi.list() : Promise.resolve(null),
        authenticated ? spaceApi.favorites() : Promise.resolve(null),
        authenticated ? roomApi.mine() : Promise.resolve(null),
      ]);

    if (spaceResult.status === 'fulfilled') {
      const nextSpaces = getApiData(spaceResult.value);
      setSpaces(nextSpaces);
      setActiveSpace((current) => current ?? nextSpaces.find(space => space.videoUrl && !space.videoUrl.startsWith('/assets/scenes/')) ?? nextSpaces.find(space => space.imageUrl) ?? null);
    } else {
      notify('Không kết nối được room-service. Kiểm tra máy chủ và database.');
    }

    if (categoryResult.status === 'fulfilled') {
      setCategories(getApiData(categoryResult.value));
    }

    if (authenticated && roomResult.status === 'fulfilled') {
      setRooms(getApiData(roomResult.value));
    } else setRooms([]);

    if (authenticated && favoriteResult.status === 'fulfilled') {
      setFavorites(getApiData(favoriteResult.value));
    } else setFavorites([]);
    setMyRooms(authenticated && mineResult.status === 'fulfilled' ? getApiData(mineResult.value) : []);

    setLoading(false);
  }, [notify, authenticated]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const favoriteIds = useMemo(
    () => new Set(favorites.map((space) => space.id)),
    [favorites],
  );

  const toggleFavorite = useCallback(async (space) => {
    if (pendingFavorites.current.has(space.id)) return;
    const wasFavorite = favoriteIds.has(space.id);
    pendingFavorites.current.add(space.id);
    setPendingFavoriteIds(new Set(pendingFavorites.current));
    setFavorites(current => wasFavorite
      ? current.filter(item => item.id !== space.id)
      : [space, ...current.filter(item => item.id !== space.id)]);
    try {
      if (wasFavorite) {
        await spaceApi.removeFavorite(space.id);
      } else {
        await spaceApi.addFavorite(space.id);
      }
    } catch (error) {
      setFavorites(current => wasFavorite
        ? [space, ...current.filter(item => item.id !== space.id)]
        : current.filter(item => item.id !== space.id));
      const message = error.response?.status === 401
        ? 'Phiên đăng nhập không còn hợp lệ. Vui lòng đăng nhập lại.'
        : !error.response || error.response.status >= 500
          ? 'Không kết nối được máy chủ yêu thích. Vui lòng thử lại.'
          : 'Chưa cập nhật được yêu thích.';

      notify(message);
    } finally {
      pendingFavorites.current.delete(space.id);
      setPendingFavoriteIds(new Set(pendingFavorites.current));
    }
  }, [favoriteIds, notify]);

  return {
    activeSpace,
    categories,
    favoriteIds,
    pendingFavoriteIds,
    favorites,
    loading,
    rooms,
    myRooms,
    setActiveSpace,
    setFavorites,
    spaces,
    toggleFavorite,
    loadData,
  };
}

export function useToolItems(activeTool, authenticated = false) {
  const [result, setResult] = useState({ items: [], loading: false, error: '' });

  const refresh = useCallback(async () => {
    const api = authenticated ? (activeTool === 'tasks' ? taskApi : activeTool === 'notes' ? noteApi : null) : null;
    if (!api) return;
    setResult((current) => ({ ...current, loading: true, error: '' }));
    try {
      const response = await api.list();
      setResult({ items: getApiData(response), loading: false, error: '' });
    } catch (error) {
      const message = error.response?.status === 401
        ? 'Phiên đăng nhập không còn hợp lệ. Vui lòng đăng nhập lại.'
        : error.response?.status === 429
          ? 'Máy chủ đang bận. Vui lòng thử lại sau.'
          : 'Không tải được dữ liệu công việc. Vui lòng thử lại.';
      setResult({ items: [], loading: false, error: message });
    }
  }, [activeTool, authenticated]);

  useEffect(() => {
    if (activeTool !== 'tasks' && activeTool !== 'notes') {
      setResult({ items: [], loading: false, error: '' });
      return;
    }
    refresh();
  }, [activeTool, refresh]);

  return { ...result, refresh };
}
