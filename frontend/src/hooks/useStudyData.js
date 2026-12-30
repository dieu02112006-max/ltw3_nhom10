import { useCallback, useEffect, useMemo, useState } from 'react';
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
      setActiveSpace((current) => current ?? nextSpaces[0] ?? null);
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
    try {
      if (favoriteIds.has(space.id)) {
        await spaceApi.removeFavorite(space.id);
      } else {
        await spaceApi.addFavorite(space.id);
      }

      const response = await spaceApi.favorites();
      setFavorites(getApiData(response));
    } catch (error) {
      const message = error.response?.status === 401
        ? 'Đăng nhập để lưu không gian yêu thích.'
        : 'Chưa cập nhật được yêu thích.';

      notify(message);
    }
  }, [favoriteIds, notify]);

  return {
    activeSpace,
    categories,
    favoriteIds,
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
      setResult({ items: [], loading: false, error: error.response?.status === 401 ? 'Đăng nhập để lưu và xem dữ liệu của bạn.' : 'Không kết nối được productivity-service.' });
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
